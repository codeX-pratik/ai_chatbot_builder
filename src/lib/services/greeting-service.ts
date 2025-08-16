// Greeting generation service for chatbots based on their documents

import { generateGeminiChatCompletion } from '@/lib/clients/gemini';
import { supabaseAdmin } from '@/lib/clients/supabase';

export interface ChatbotGreeting {
  greeting: string;
  suggestions: string[];
}

/**
 * Generate a personalized greeting based on the chatbot's documents
 */
export async function generateChatbotGreeting(chatbotId: string): Promise<ChatbotGreeting> {
  try {
    // Get chatbot info
    const { data: chatbot, error: chatbotError } = await supabaseAdmin
      .from('chatbots')
      .select('name, description')
      .eq('id', chatbotId)
      .single();

    if (chatbotError || !chatbot) {
      console.error('Error fetching chatbot:', chatbotError);
      return getDefaultGreeting();
    }

    // Get document information
    const { data: documents, error: docsError } = await supabaseAdmin
      .from('documents')
      .select('filename, content_type')
      .eq('chatbot_id', chatbotId)
      .eq('processing_status', 'completed')
      .limit(10);

    if (docsError) {
      console.error('Error fetching documents:', docsError);
      return getDefaultGreeting();
    }

    // Get sample content from embeddings to understand the document topics
    const { data: sampleChunks, error: chunksError } = await supabaseAdmin
      .from('embeddings')
      .select('chunk_text')
      .eq('chatbot_id', chatbotId)
      .limit(5);

    if (chunksError) {
      console.error('Error fetching sample chunks:', chunksError);
      return getDefaultGreeting();
    }

    // If no documents or content, return default greeting
    if (!documents || documents.length === 0 || !sampleChunks || sampleChunks.length === 0) {
      return getDefaultGreeting();
    }

    // Prepare context for AI greeting generation
    const documentList = documents.map(doc => doc.filename).join(', ');
    const sampleContent = sampleChunks.map(chunk => chunk.chunk_text.substring(0, 200)).join('\n\n');

    const systemPrompt = `You are a helpful AI assistant that creates personalized greeting messages for chatbots.

Based on the information provided, create a warm, welcoming greeting message and suggest 3 relevant questions users might ask.

Chatbot Information:
- Name: ${chatbot.name}
- Description: ${chatbot.description || 'No description provided'}
- Documents: ${documentList}

Sample content from documents:
${sampleContent}

Guidelines:
1. Create a friendly, professional greeting (2-3 sentences max)
2. Mention what topics you can help with based on the documents
3. Suggest 3 specific, relevant questions users might ask
4. Keep it conversational and welcoming
5. Don't mention technical details like "embeddings" or "AI model"

IMPORTANT: Respond with ONLY valid JSON, no markdown formatting or code blocks:
{
  "greeting": "Your greeting message here",
  "suggestions": ["Question 1", "Question 2", "Question 3"]
}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: 'Generate a personalized greeting for this chatbot.' }
    ];

    const response = await generateGeminiChatCompletion(messages, {
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      maxTokens: 500,
      temperature: 0.7,
    });

    const responseContent = response.choices[0]?.message?.content;
    
    if (!responseContent) {
      return getDefaultGreeting();
    }

    // Parse the JSON response (handle various formats)
    try {
      let jsonContent = responseContent.trim();
      
      // Remove markdown code blocks if present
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
      
      // Validate the response structure
      if (parsed.greeting && Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) {
        return {
          greeting: parsed.greeting,
          suggestions: parsed.suggestions.slice(0, 3) // Ensure max 3 suggestions
        };
      }
    } catch (parseError) {
      console.error('Error parsing AI greeting response:', parseError);
      console.error('Raw response:', responseContent);
      
      // Try to create a greeting from the raw response as fallback
      if (responseContent && responseContent.length > 10) {
        return {
          greeting: responseContent.substring(0, 200) + (responseContent.length > 200 ? '...' : ''),
          suggestions: [
            "What information is available in the documents?",
            "Can you help me find specific details?",
            "What topics can you assist with?"
          ]
        };
      }
    }

    // Fallback to default if parsing fails
    return getDefaultGreeting();

  } catch (error) {
    console.error('Error generating chatbot greeting:', error);
    return getDefaultGreeting();
  }
}

/**
 * Get a default greeting when AI generation fails
 */
function getDefaultGreeting(): ChatbotGreeting {
  return {
    greeting: "Hello! I'm here to help you find information from the uploaded documents. Feel free to ask me any questions!",
    suggestions: [
      "What topics are covered in the documents?",
      "Can you summarize the main points?",
      "What specific information can you help me find?"
    ]
  };
}

/**
 * Cache greeting for a chatbot to avoid regenerating frequently
 */
const greetingCache = new Map<string, { greeting: ChatbotGreeting; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function getCachedChatbotGreeting(chatbotId: string): Promise<ChatbotGreeting> {
  const cached = greetingCache.get(chatbotId);
  const now = Date.now();

  // Return cached greeting if it's still fresh
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.greeting;
  }

  // Generate new greeting
  const greeting = await generateChatbotGreeting(chatbotId);
  
  // Cache the result
  greetingCache.set(chatbotId, {
    greeting,
    timestamp: now
  });

  return greeting;
}