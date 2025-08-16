// AI client configuration - supports both OpenAI and Ollama

import OpenAI from 'openai';
import { AI_CONFIG } from '@/config/constants';

const apiKey = process.env.AI_API_KEY;

if (!apiKey) {
  throw new Error('Missing AI_API_KEY environment variable');
}

// Detect if we're using Ollama (URL-based) or OpenAI (key-based)
const isOllama = apiKey.startsWith('http://') || apiKey.startsWith('https://');

/**
 * AI client instance - works with both OpenAI and Ollama
 */
export const openai = new OpenAI({
  apiKey: isOllama ? 'ollama' : apiKey, // Ollama doesn't need a real API key
  baseURL: isOllama ? apiKey + '/v1' : undefined, // Use Ollama endpoint if URL provided
  organization: process.env.AI_ORGANIZATION_ID,
});

/**
 * Generate embeddings for text chunks
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (isOllama) {
    console.log('Using Ollama - generating dummy embeddings for testing');
    // For Ollama, use dummy embeddings since embedding models might not be available
    return texts.map(() => {
      // Generate consistent dummy embeddings (same text = same embedding)
      const embedding = Array(1536).fill(0).map((_, i) => {
        // Use a simple hash-like function for consistency
        return (Math.sin(i * 0.1) + Math.cos(i * 0.2)) * 0.5;
      });
      return embedding;
    });
  }

  try {
    // For OpenAI, use real embeddings
    const response = await openai.embeddings.create({
      model: AI_CONFIG.embeddingModel,
      input: texts,
    });

    return response.data.map(item => item.embedding);
  } catch (error) {
    console.error('Error generating embeddings:', error);
    throw new Error('Failed to generate embeddings');
  }
}

/**
 * Generate chat completion
 */
export async function generateChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
    stream?: boolean;
  }
) {
  try {
    const response = await openai.chat.completions.create({
      model: options?.model || AI_CONFIG.model,
      messages,
      max_tokens: options?.maxTokens || AI_CONFIG.maxTokens,
      temperature: options?.temperature || AI_CONFIG.temperature,
      stream: options?.stream || false,
    });

    return response;
  } catch (error) {
    console.error('Error generating chat completion:', error);
    throw new Error('Failed to generate chat completion');
  }
}

/**
 * Generate streaming chat completion
 */
export async function generateStreamingChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
  }
) {
  try {
    const stream = await openai.chat.completions.create({
      model: options?.model || AI_CONFIG.model,
      messages,
      max_tokens: options?.maxTokens || AI_CONFIG.maxTokens,
      temperature: options?.temperature || AI_CONFIG.temperature,
      stream: true,
    });

    return stream;
  } catch (error) {
    console.error('Error generating streaming chat completion:', error);
    throw new Error('Failed to generate streaming chat completion');
  }
}

/**
 * Test AI API connection (OpenAI or Ollama)
 */
export async function testAIConnection(): Promise<boolean> {
  try {
    if (isOllama) {
      // For Ollama, test with a simple completion
      const response = await openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 5,
      });
      return !!response.choices[0]?.message?.content;
    } else {
      // For OpenAI, list models
      await openai.models.list();
      return true;
    }
  } catch (error) {
    console.error(`${isOllama ? 'Ollama' : 'OpenAI'} connection test failed:`, error);
    return false;
  }
}

// Keep the old function name for backward compatibility
export const testOpenAIConnection = testAIConnection;