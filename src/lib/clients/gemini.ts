// Google Gemini AI client configuration

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('Missing GEMINI_API_KEY environment variable');
}

// Initialize the Gemini client
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Generate chat completion using Gemini
 */
export async function generateGeminiChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
  }
) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: options?.model || process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 500,
        temperature: options?.temperature || 0.7,
      }
    });

    // Convert messages to Gemini format
    // Gemini doesn't have a system role, so we'll prepend system messages to the first user message
    let systemMessage = '';
    const geminiMessages = messages
      .filter(msg => {
        if (msg.role === 'system') {
          systemMessage += msg.content + '\n\n';
          return false;
        }
        return true;
      })
      .map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

    // Add system message to the first user message if it exists
    if (systemMessage && geminiMessages.length > 0 && geminiMessages[0].role === 'user') {
      geminiMessages[0].parts[0].text = systemMessage + geminiMessages[0].parts[0].text;
    }

    // Handle different scenarios for chat history
    if (geminiMessages.length === 1) {
      // Single message - use generateContent instead of chat
      const result = await model.generateContent(geminiMessages[0].parts[0].text);
      const response = await result.response;
      
      return {
        choices: [{
          message: {
            content: response.text()
          }
        }]
      };
    } else {
      // Multiple messages - use chat with history
      const history = geminiMessages.slice(0, -1);
      
      // Ensure history starts with user message
      if (history.length > 0 && history[0].role !== 'user') {
        // If first message is not user, we need to restructure
        const firstUserIndex = history.findIndex(msg => msg.role === 'user');
        if (firstUserIndex > 0) {
          // Move the first user message to the beginning
          const firstUser = history.splice(firstUserIndex, 1)[0];
          history.unshift(firstUser);
        }
      }
      
      const chat = model.startChat({
        history: history
      });

      // Send the last message
      const lastMessage = geminiMessages[geminiMessages.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      const response = await result.response;
      
      return {
        choices: [{
          message: {
            content: response.text()
          }
        }]
      };
    }



  } catch (error) {
    console.error('Error generating Gemini chat completion:', error);
    throw new Error('Failed to generate Gemini chat completion');
  }
}

/**
 * Generate streaming chat completion using Gemini
 */
export async function generateGeminiStreamingChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
  }
) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: options?.model || process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 500,
        temperature: options?.temperature || 0.7,
      }
    });

    // Convert messages to Gemini format
    let systemMessage = '';
    const geminiMessages = messages
      .filter(msg => {
        if (msg.role === 'system') {
          systemMessage += msg.content + '\n\n';
          return false;
        }
        return true;
      })
      .map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

    // Add system message to the first user message if it exists
    if (systemMessage && geminiMessages.length > 0 && geminiMessages[0].role === 'user') {
      geminiMessages[0].parts[0].text = systemMessage + geminiMessages[0].parts[0].text;
    }

    // Handle different scenarios for streaming
    const result = geminiMessages.length === 1
      ? await model.generateContentStream(geminiMessages[0].parts[0].text)
      : await (async () => {
          // Multiple messages - use chat with history
          const history = geminiMessages.slice(0, -1);
          
          // Ensure history starts with user message
          if (history.length > 0 && history[0].role !== 'user') {
            const firstUserIndex = history.findIndex(msg => msg.role === 'user');
            if (firstUserIndex > 0) {
              const firstUser = history.splice(firstUserIndex, 1)[0];
              history.unshift(firstUser);
            }
          }
          
          const chat = model.startChat({
            history: history
          });

          // Send the last message with streaming
          const lastMessage = geminiMessages[geminiMessages.length - 1];
          return await chat.sendMessageStream(lastMessage.parts[0].text);
        })();

    // Create an async generator that yields chunks in OpenAI format
    async function* streamGenerator() {
      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          yield {
            choices: [{
              delta: {
                content: chunkText
              }
            }]
          };
        }
      }
    }

    return streamGenerator();

  } catch (error) {
    console.error('Error generating Gemini streaming chat completion:', error);
    throw new Error('Failed to generate Gemini streaming chat completion');
  }
}

/**
 * Generate embeddings using Google's text-embedding-004 model
 */
export async function generateGeminiEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'text-embedding-004'
    });

    const embeddings: number[][] = [];
    
    // Process texts in batches to avoid rate limits
    for (const text of texts) {
      const result = await model.embedContent(text);
      embeddings.push(result.embedding.values);
    }

    return embeddings;
  } catch (error) {
    console.error('Error generating Gemini embeddings:', error);
    throw new Error('Failed to generate Gemini embeddings');
  }
}

/**
 * Test Gemini API connection
 */
export async function testGeminiConnection(): Promise<boolean> {
  try {
    const model = genAI.getGenerativeModel({ 
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' 
    });

    const result = await model.generateContent('Hello');
    const response = await result.response;
    return !!response.text();
  } catch (error) {
    console.error('Gemini connection test failed:', error);
    return false;
  }
}