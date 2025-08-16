import { supabaseAdmin } from '@/lib/clients/supabase';
import { createActivity } from './activities';

export interface Document {
  id: string;
  user_id: string;
  chatbot_id: string;
  filename: string;
  file_url: string;
  file_size: number;
  content_type: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface CreateDocumentData {
  user_id: string;
  chatbot_id: string;
  filename: string;
  file_url: string;
  file_size: number;
  content_type: string;
  processing_status?: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface UpdateDocumentData {
  processing_status?: 'pending' | 'processing' | 'completed' | 'failed';
  file_url?: string;
}

/**
 * Create a new document record
 */
export async function createDocument(documentData: CreateDocumentData): Promise<Document> {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .insert({
      ...documentData,
      processing_status: documentData.processing_status ?? 'pending'
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create document: ${error.message}`);
  }

  // Create activity record
  try {
    // Get chatbot name for the activity
    const { data: chatbot } = await supabaseAdmin
      .from('chatbots')
      .select('name')
      .eq('id', documentData.chatbot_id)
      .single();

    await createActivity({
      userId: documentData.user_id,
      chatbotId: documentData.chatbot_id,
      activityType: 'document_uploaded',
      title: `Document "${data.filename}" uploaded`,
      description: `Uploaded ${data.filename} to ${chatbot?.name || 'chatbot'}`,
      metadata: {
        filename: data.filename,
        fileSize: data.file_size,
        contentType: data.content_type,
        chatbotName: chatbot?.name
      }
    });
  } catch (activityError) {
    console.error('Failed to create activity for new document:', activityError);
    // Don't throw error - activity creation is non-critical
  }

  return data;
}

/**
 * Get document by ID
 */
export async function getDocumentById(documentId: string): Promise<Document | null> {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw new Error(`Failed to get document: ${error.message}`);
  }

  return data;
}

/**
 * Get all documents for a chatbot
 */
export async function getDocumentsByChatbotId(chatbotId: string): Promise<Document[]> {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('chatbot_id', chatbotId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to get documents: ${error.message}`);
  }

  return data || [];
}

/**
 * Get all documents for a user
 */
export async function getDocumentsByUserId(userId: string): Promise<Document[]> {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to get documents: ${error.message}`);
  }

  return data || [];
}

/**
 * Update document
 */
export async function updateDocument(documentId: string, updates: UpdateDocumentData): Promise<Document> {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .update(updates)
    .eq('id', documentId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update document: ${error.message}`);
  }

  return data;
}

/**
 * Delete document
 */
export async function deleteDocument(documentId: string): Promise<void> {
  // Get document details before deletion for activity
  let documentDetails: { user_id: string; chatbot_id: string; filename: string } | null = null;
  let chatbotName: string | null = null;
  try {
    const { data: doc } = await supabaseAdmin
      .from('documents')
      .select('user_id, chatbot_id, filename, chatbots!inner(name)')
      .eq('id', documentId)
      .single();
    if (doc) {
      documentDetails = {
        user_id: doc.user_id,
        chatbot_id: doc.chatbot_id,
        filename: doc.filename
      };
      chatbotName = doc.chatbots?.[0]?.name || null;
    }
  } catch (error) {
    console.error('Failed to get document details for activity:', error);
  }

  const { error } = await supabaseAdmin
    .from('documents')
    .delete()
    .eq('id', documentId);

  if (error) {
    throw new Error(`Failed to delete document: ${error.message}`);
  }

  // Create activity after successful deletion
  if (documentDetails) {
    try {
      await createActivity({
        userId: documentDetails.user_id,
        chatbotId: documentDetails.chatbot_id,
        activityType: 'document_deleted',
        title: `Document "${documentDetails.filename}" deleted`,
        description: `Deleted ${documentDetails.filename} from ${chatbotName || 'chatbot'}`,
        metadata: {
          filename: documentDetails.filename,
          chatbotName: chatbotName
        }
      });
    } catch (activityError) {
      console.error('Failed to create activity for document deletion:', activityError);
      // Don't throw error - activity creation is non-critical
    }
  }
}

/**
 * Update document processing status
 */
export async function updateDocumentStatus(
  documentId: string, 
  status: 'pending' | 'processing' | 'completed' | 'failed'
): Promise<Document> {
  const document = await updateDocument(documentId, { processing_status: status });
  
  // Create activity for completed processing
  if (status === 'completed') {
    try {
      // Get document and chatbot details
      const { data: docWithChatbot } = await supabaseAdmin
        .from('documents')
        .select('user_id, chatbot_id, filename, chatbots!inner(name)')
        .eq('id', documentId)
        .single();

      if (docWithChatbot) {
        const chatbotName = docWithChatbot.chatbots?.[0]?.name || null;
        await createActivity({
          userId: docWithChatbot.user_id,
          chatbotId: docWithChatbot.chatbot_id,
          activityType: 'document_processed',
          title: `Document "${docWithChatbot.filename}" processed`,
          description: `Successfully processed ${docWithChatbot.filename}`,
          metadata: {
            filename: docWithChatbot.filename,
            chatbotName: chatbotName
          }
        });
      }
    } catch (activityError) {
      console.error('Failed to create activity for document processing:', activityError);
      // Don't throw error - activity creation is non-critical
    }
  }

  return document;
}