// Vector search and embedding storage service

import { supabaseAdmin } from '@/lib/clients/supabase';
import { generateGeminiEmbeddings } from '@/lib/clients/gemini';
import { DATABASE_CONFIG } from '@/config/constants';

export interface SearchResult {
  id: string;
  chunk_text: string;
  similarity: number;
  chunk_index: number;
  metadata: Record<string, unknown>;
  document_id: string;
}

/**
 * Search for similar document chunks using vector similarity
 */
export async function searchSimilarChunks(
  chatbotId: string,
  query: string,
  limit: number = DATABASE_CONFIG.maxVectorSearchResults,
  threshold: number = 0.3 // Lower threshold for better recall (was 0.7)
): Promise<SearchResult[]> {
  try {
    // Generate embedding for the query using Gemini
    const queryEmbedding = await generateGeminiEmbeddings([query]);
    
    if (!queryEmbedding || queryEmbedding.length === 0) {
      throw new Error('Failed to generate query embedding');
    }

    // Convert embedding to PostgreSQL vector format
    const queryVector = `[${queryEmbedding[0].join(',')}]`;

    // Search for similar chunks using vector similarity
    const { data, error } = await supabaseAdmin.rpc('match_documents_vector', {
      query_embedding: queryVector,
      chatbot_id: chatbotId,
      match_count: limit,
      match_threshold: threshold
    });

    if (error) {
      console.error('Vector search error:', error);
      // Fallback to text-based search if vector search fails
      return await fallbackTextSearch(chatbotId, query, limit);
    }

    console.log(`Vector search found ${data?.length || 0} chunks for query: "${query}"`);
    
    if (data && data.length > 0) {
      console.log('Top result similarity:', data[0].similarity);
    }

    return data || [];
  } catch (error) {
    console.error('Error in vector search:', error);
    // Fallback to text-based search
    return await fallbackTextSearch(chatbotId, query, limit);
  }
}

/**
 * Fallback text-based search when vector search is not available
 */
async function fallbackTextSearch(
  chatbotId: string,
  query: string,
  limit: number
): Promise<SearchResult[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('embeddings')
      .select(`
        id,
        chunk_text,
        chunk_index,
        metadata,
        document_id
      `)
      .eq('chatbot_id', chatbotId)
      .textSearch('chunk_text', query)
      .limit(limit);

    if (error) {
      console.error('Fallback text search error:', error);
      return [];
    }

    // Add similarity score (placeholder for text search)
    return (data || []).map(item => ({
      ...item,
      similarity: 0.5 // Placeholder similarity score
    }));
  } catch (error) {
    console.error('Error in fallback text search:', error);
    return [];
  }
}

/**
 * Store embeddings for document chunks
 */
export async function storeEmbeddings(
  documentId: string,
  chatbotId: string,
  chunks: Array<{
    text: string;
    index: number;
    metadata?: Record<string, unknown>;
  }>
): Promise<void> {
  try {
    if (!chunks || chunks.length === 0) {
      console.warn('No chunks provided for embedding storage');
      return;
    }

    console.log(`Generating embeddings for ${chunks.length} chunks...`);

    // Generate embeddings for all chunks using Gemini
    const texts = chunks.map(chunk => chunk.text);
    const embeddingResults = await generateGeminiEmbeddings(texts);

    // Prepare data for insertion
    const embeddingData = chunks.map((chunk, index) => ({
      document_id: documentId,
      chatbot_id: chatbotId,
      chunk_text: chunk.text,
      chunk_index: chunk.index,
      embedding_vector: `[${embeddingResults[index].join(',')}]`,
      metadata: chunk.metadata || {}
    }));

    // Insert embeddings in batches to avoid query size limits
    const batchSize = 50;
    for (let i = 0; i < embeddingData.length; i += batchSize) {
      const batch = embeddingData.slice(i, i + batchSize);
      
      const { error } = await supabaseAdmin
        .from('embeddings')
        .insert(batch);

      if (error) {
        console.error(`Error inserting embedding batch ${i / batchSize + 1}:`, error);
        throw error;
      }
    }

    console.log(`Successfully stored ${embeddingData.length} embeddings`);
  } catch (error) {
    console.error('Error storing embeddings:', error);
    throw new Error(`Failed to store embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Delete embeddings for a document
 */
export async function deleteEmbeddings(documentId: string): Promise<void> {
  try {
    const { error } = await supabaseAdmin
      .from('embeddings')
      .delete()
      .eq('document_id', documentId);

    if (error) {
      console.error('Error deleting embeddings:', error);
      throw error;
    }

    console.log(`Successfully deleted embeddings for document ${documentId}`);
  } catch (error) {
    console.error('Error deleting embeddings:', error);
    throw new Error(`Failed to delete embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}