// AI service for chat completions and embeddings

import { generateGeminiChatCompletion, generateGeminiStreamingChatCompletion } from '@/lib/clients/gemini';
import { searchSimilarChunks, SearchResult } from '@/lib/services/vector-service';
import { getRecentMessages } from '@/lib/database/messages';
import { AI_CONFIG } from '@/config/constants';

export interface ChatContext {
  relevantChunks: SearchResult[];
  conversationHistory: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ChatResponseWithSuggestions {
  response: string;
  suggestions: string[];
  shouldEndSession?: boolean;
}

/**
 * Generates a response with contextual suggestions for a chat message using RAG
 */
export async function generateChatResponseWithSuggestions(
  chatbotId: string,
  message: string,
  sessionId?: string
): Promise<ChatResponseWithSuggestions> {
  try {
    // Check if Gemini API key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return {
        response: 'The AI service is not properly configured. Please set a valid Gemini API key in your environment variables.',
        suggestions: []
      };
    }

    // Step 1: Retrieve relevant document chunks using vector search
    console.log(`Searching for relevant chunks for query: "${message}"`);
    const relevantChunks = await searchSimilarChunks(chatbotId, message, 5, 0.3);

    // Step 2: Get recent conversation history for context
    let conversationHistory: ChatMessage[] = [];
    if (sessionId) {
      try {
        conversationHistory = await getRecentMessages(chatbotId, sessionId, 8); // More history for better suggestions
      } catch (error) {
        console.warn('Could not retrieve conversation history:', error);
      }
    }

    // Step 3: Prepare context for the AI model
    const context = relevantChunks && relevantChunks.length > 0
      ? relevantChunks.map((chunk, index) => `[Document Context ${index + 1}]:\n${chunk.chunk_text}`).join('\n\n')
      : null;

    // Step 4: Prepare conversation history
    const historyMessages = conversationHistory
      .slice(-8) // Last 8 messages for better context
      .map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));

    // Step 5: Enhanced system prompt for response + suggestions
    let systemPrompt;
    
    if (context) {
      // We have document context - use it
      systemPrompt = `CRITICAL INSTRUCTIONS: You are a document-only AI assistant. You can ONLY use information from the provided documents.

ABSOLUTE RULES - NO EXCEPTIONS:
1. ONLY answer using information explicitly stated in the document context below
2. DO NOT use any general knowledge, external information, or assumptions
3. If the exact answer is not in the documents, respond: "I don't have that information in the uploaded documents"
4. Quote or reference specific parts of the documents when answering
5. Generate questions based ONLY on topics actually mentioned in the documents

DOCUMENT CONTENT:
${context}

USER QUESTION: "${message}"

RESPOND WITH ONLY THIS JSON (no extra text, no explanations):
{
  "response": "Direct answer from the documents above, or 'I don't have that information in the uploaded documents' if not found",
  "suggestions": ["Question about actual document topic 1", "Question about actual document topic 2", "Question about actual document topic 3"],
  "shouldEndSession": false
}`;
    } else {
      // No document context - encourage document upload
      systemPrompt = `You are an AI assistant for a chatbot that needs document context to answer questions. The user is asking a question but no relevant documents have been uploaded or found.

Your job is to:
1. Politely explain that you need documents to answer their question
2. Encourage them to upload relevant documents
3. Suggest what types of documents might help

CRITICAL: You MUST respond with ONLY valid JSON in this exact format (no extra text, no markdown, no explanations):
{
  "response": "I don't have any documents uploaded yet to answer your question about [topic]. To help you better, please upload relevant documents like PDFs, Word files, or text files that contain the information you're looking for. Once you upload documents, I'll be able to provide specific answers based on that content.",
  "suggestions": ["What types of documents can I upload?", "How do I upload documents to this chatbot?", "What file formats are supported?"],
  "shouldEndSession": false
}`;
    }

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...historyMessages,
      { role: 'user' as const, content: message }
    ];

    // For Gemini, we need to be more direct and include the system prompt in the user message
    const userPrompt = context 
      ? `${systemPrompt}\n\nUser question: ${message}`
      : `${systemPrompt}\n\nUser question: ${message}`;

    const directMessages = [
      ...historyMessages,
      { role: 'user' as const, content: userPrompt }
    ];

    const completion = await generateGeminiChatCompletion(directMessages, {
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      maxTokens: 800, // More tokens for response + suggestions
      temperature: 0.3, // Lower temperature for more consistent JSON
    });

    const responseContent = (completion as { choices: Array<{ message: { content: string } }> }).choices[0]?.message?.content;

    if (!responseContent) {
      throw new Error('No response generated from AI model');
    }

    // Parse the JSON response
    try {
      let jsonContent = responseContent.trim();

      // Handle markdown code blocks
      if (jsonContent.includes('```json')) {
        const match = jsonContent.match(/```json\s*([\s\S]*?)\s*```/);
        if (match) {
          jsonContent = match[1];
        }
      } else if (jsonContent.includes('```')) {
        const match = jsonContent.match(/```\s*([\s\S]*?)\s*```/);
        if (match) {
          jsonContent = match[1];
        }
      }

      // Try to find JSON object if it's embedded in text
      const jsonMatch = jsonContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonContent = jsonMatch[0];
      }

      const parsed = JSON.parse(jsonContent);

      if (parsed.response && Array.isArray(parsed.suggestions)) {
        return {
          response: parsed.response,
          suggestions: parsed.suggestions.slice(0, 3), // Ensure max 3 suggestions
          shouldEndSession: parsed.shouldEndSession || false
        };
      }
    } catch (parseError) {
      console.error('Error parsing AI response with suggestions:', parseError);
      console.error('Raw response:', responseContent);
      
      // If AI gave a non-JSON response but we have document context, 
      // create a response that uses the document content
      if (context && responseContent.length > 10) {
        // Extract key information from the document context for suggestions
        const contextWordsForSuggestions = context.toLowerCase();
        const suggestions = [];
        
        if (contextWordsForSuggestions.includes('price') || contextWordsForSuggestions.includes('cost') || contextWordsForSuggestions.includes('plan')) {
          suggestions.push("What are the pricing details?");
        }
        if (contextWordsForSuggestions.includes('feature') || contextWordsForSuggestions.includes('service')) {
          suggestions.push("What features are available?");
        }
        if (contextWordsForSuggestions.includes('support') || contextWordsForSuggestions.includes('help')) {
          suggestions.push("What support options are provided?");
        }
        
        // Fill remaining suggestions with generic document-based questions
        const genericSuggestions = [
          "Can you tell me more about this?",
          "What other details are available?",
          "Are there any additional requirements?"
        ];
        
        while (suggestions.length < 3) {
          const remaining: string | undefined = genericSuggestions[suggestions.length];
          if (remaining) {
            suggestions.push(remaining);
          } else {
            break;
          }
        }

        // Check if the response seems to be using document content
        const lowerResponse = responseContent.toLowerCase();
        const lowerContext = context.toLowerCase();
        
        // If response contains words from the document context, it's probably document-based
        const contextWords = lowerContext.split(/\s+/).filter(word => word.length > 4);
        const responseWords = lowerResponse.split(/\s+/);
        const matchingWords = contextWords.filter(word => responseWords.includes(word));
        
        if (matchingWords.length > 2) {
          // Response seems document-based
          return {
            response: responseContent.substring(0, 400) + (responseContent.length > 400 ? '...' : ''),
            suggestions: suggestions.slice(0, 3),
            shouldEndSession: false
          };
        } else {
          // Response seems to be general knowledge, reject it
          return {
            response: "I can only answer questions based on the uploaded documents. Please ask about topics covered in your documents.",
            suggestions: suggestions.slice(0, 3),
            shouldEndSession: false
          };
        }
      }
    }

    // Fallback: Check if response is document-based before using it
    console.log('Using fallback - AI did not return proper JSON format');
    
    if (context && responseContent) {
      // Check if response seems to use document content
      const lowerResponse = responseContent.toLowerCase();
      const lowerContext = context.toLowerCase();
      
      // Simple check: does response contain key words from documents?
      const contextWords = lowerContext.split(/\s+/).filter(word => word.length > 4).slice(0, 20);
      const responseWords = lowerResponse.split(/\s+/);
      const matchingWords = contextWords.filter(word => responseWords.includes(word));
      
      if (matchingWords.length > 1) {
        // Response seems document-based, use it
        return {
          response: responseContent.substring(0, 400) + (responseContent.length > 400 ? '...' : ''),
          suggestions: [
            "What other details are mentioned in the documents?",
            "Can you tell me more about this topic?",
            "What else is covered in the uploaded content?"
          ],
          shouldEndSession: false
        };
      }
    }
    
    // Response doesn't seem document-based, provide document-only message
    return {
      response: "I can only provide information based on your uploaded documents. Please ask questions about the content in your documents.",
      suggestions: [
        "What topics are covered in the documents?",
        "Can you summarize the main points?",
        "What specific information is available?"
      ],
      shouldEndSession: false
    };

  } catch (error) {
    console.error('Error generating chat response with suggestions:', error);

    let errorMessage = 'I encountered an error while generating a response. Please try again later.';

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'The AI service is not properly configured. Please check your API key configuration.';
      } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
        errorMessage = 'The AI service is currently at capacity. Please try again in a moment.';
      } else if (error.message.includes('model')) {
        errorMessage = 'There was an issue with the AI model configuration. Please try again later.';
      }
    }

    return {
      response: errorMessage,
      suggestions: []
    };
  }
}

/**
 * Legacy function for backward compatibility
 */
export async function generateChatResponse(
  chatbotId: string,
  message: string,
  sessionId?: string
): Promise<string> {
  try {
    // Check if Gemini API key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return 'The AI service is not properly configured. Please set a valid Gemini API key in your environment variables.';
    }

    // Step 1: Retrieve relevant document chunks using vector search
    console.log(`Searching for relevant chunks for query: "${message}"`);
    const relevantChunks = await searchSimilarChunks(chatbotId, message, 5, 0.3);

    if (!relevantChunks || relevantChunks.length === 0) {
      console.log('No relevant chunks found - encouraging document upload');

      // Check if it's a greeting
      if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi') || message.toLowerCase().includes('hey')) {
        return "Hello! I'm your AI assistant. I'm ready to help you with questions about your documents. To get started, please upload some documents (PDF, Word, or text files) and I'll be able to provide specific answers based on their content.";
      }

      // For other questions, encourage document upload
      return `I don't have any documents uploaded yet to answer your question about "${message}". To help you better, please upload relevant documents like PDFs, Word files, or text files that contain the information you're looking for. Once you upload documents, I'll be able to provide specific answers based on that content.`;
    }

    // Step 2: Get recent conversation history for context
    let conversationHistory: ChatMessage[] = [];
    if (sessionId) {
      try {
        conversationHistory = await getRecentMessages(chatbotId, sessionId, 6); // Last 3 exchanges
      } catch (error) {
        console.warn('Could not retrieve conversation history:', error);
      }
    }

    // Step 3: Prepare context for the AI model
    const context = relevantChunks
      .map((chunk, index) => `[Context ${index + 1}]:\n${chunk.chunk_text}`)
      .join('\n\n');

    // Step 4: Prepare conversation history
    const historyMessages = conversationHistory
      .slice(-6) // Last 6 messages (3 exchanges)
      .map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));

    // Step 5: Generate response using AI with document context
    const systemPrompt = `You are a document-only AI assistant. You can ONLY answer using information from the provided documents.

STRICT RULES - NO EXCEPTIONS:
- ONLY use information explicitly stated in the document context below
- DO NOT use general knowledge or external information
- If the answer is not in the documents, say "I don't have that information in the uploaded documents"
- Quote or reference specific parts of the documents
- Be helpful but stay strictly within document boundaries

DOCUMENT CONTENT:
${context}

USER QUESTION: ${message}

Answer based ONLY on the document content above:`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...historyMessages,
      { role: 'user' as const, content: message }
    ];

    const completion = await generateGeminiChatCompletion(messages, {
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      maxTokens: AI_CONFIG.maxTokens,
      temperature: AI_CONFIG.temperature,
    });

    const response = (completion as { choices: Array<{ message: { content: string } }> }).choices[0]?.message?.content;

    if (!response) {
      throw new Error('No response generated from AI model');
    }

    console.log(`Generated response using ${relevantChunks.length} relevant chunks`);
    return response;

  } catch (error) {
    console.error('Error generating chat response:', error);

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return 'The AI service is not properly configured. Please check your API key configuration.';
      } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
        return 'The AI service is currently at capacity. Please try again in a moment.';
      } else if (error.message.includes('model')) {
        return 'There was an issue with the AI model configuration. Please try again later.';
      }
    }

    return 'I encountered an error while generating a response. Please try again later.';
  }
}

/**
 * Generate a streaming response for real-time chat
 */
export async function generateStreamingChatResponse(
  chatbotId: string,
  message: string,
  sessionId?: string
): Promise<ReadableStream<Uint8Array>> {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        // Check if Gemini API key is configured
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
          controller.enqueue(encoder.encode('The AI service is not properly configured.'));
          controller.close();
          return;
        }

        // Retrieve relevant chunks
        const relevantChunks = await searchSimilarChunks(chatbotId, message, 5, 0.7);

        if (!relevantChunks || relevantChunks.length === 0) {
          controller.enqueue(encoder.encode("I don't have enough information in the uploaded documents to answer that question."));
          controller.close();
          return;
        }

        // Get conversation history
        let conversationHistory: ChatMessage[] = [];
        if (sessionId) {
          try {
            conversationHistory = await getRecentMessages(chatbotId, sessionId, 6);
          } catch (error) {
            console.warn('Could not retrieve conversation history:', error);
          }
        }

        // Prepare context and messages
        const context = relevantChunks
          .map((chunk, index) => `[Context ${index + 1}]:\n${chunk.chunk_text}`)
          .join('\n\n');

        const historyMessages = conversationHistory
          .slice(-6)
          .map(msg => ({
            role: msg.role as 'user' | 'assistant',
            content: msg.content
          }));

        const systemPrompt = `You are a helpful AI assistant that answers questions based on the provided document context. Use ONLY the information provided in the context sections below.

Context from documents:
${context}`;

        const messages = [
          { role: 'system' as const, content: systemPrompt },
          ...historyMessages,
          { role: 'user' as const, content: message }
        ];

        // Create streaming completion
        const stream = await generateGeminiStreamingChatCompletion(messages, {
          model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
          maxTokens: AI_CONFIG.maxTokens,
          temperature: AI_CONFIG.temperature,
        });

        // Stream the response
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            controller.enqueue(encoder.encode(content));
          }
        }

        controller.close();

      } catch (error) {
        console.error('Error in streaming response:', error);
        controller.enqueue(encoder.encode('I encountered an error while generating a response. Please try again later.'));
        controller.close();
      }
    }
  });
}