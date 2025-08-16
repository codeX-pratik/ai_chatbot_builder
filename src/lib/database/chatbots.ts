import { supabaseAdmin } from '@/lib/clients/supabase';
import { createActivity } from './activities';

export interface Chatbot {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  is_public: boolean;
  embed_settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CreateChatbotData {
  user_id: string;
  name: string;
  description?: string;
  is_public?: boolean;
  embed_settings?: Record<string, unknown>;
}

export interface UpdateChatbotData {
  name?: string;
  description?: string;
  is_public?: boolean;
  embed_settings?: Record<string, unknown>;
}

/**
 * Create a new chatbot
 */
export async function createChatbot(chatbotData: CreateChatbotData): Promise<Chatbot> {
  const { data, error } = await supabaseAdmin
    .from('chatbots')
    .insert({
      ...chatbotData,
      is_public: chatbotData.is_public ?? true,
      embed_settings: chatbotData.embed_settings ?? {}
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create chatbot: ${error.message}`);
  }

  // Create activity record
  try {
    await createActivity({
      userId: chatbotData.user_id,
      chatbotId: data.id,
      activityType: 'chatbot_created',
      title: `Chatbot "${data.name}" created`,
      description: `Created new chatbot: ${data.name}`,
      metadata: {
        chatbotName: data.name,
        chatbotDescription: data.description
      }
    });
  } catch (activityError) {
    console.error('Failed to create activity for new chatbot:', activityError);
    // Don't throw error - activity creation is non-critical
  }

  return data;
}

/**
 * Get chatbot by ID
 */
export async function getChatbotById(chatbotId: string): Promise<Chatbot | null> {
  const { data, error } = await supabaseAdmin
    .from('chatbots')
    .select('*')
    .eq('id', chatbotId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw new Error(`Failed to get chatbot: ${error.message}`);
  }

  return data;
}

/**
 * Get all chatbots for a user
 */
export async function getChatbotsByUserId(userId: string): Promise<Chatbot[]> {
  const { data, error } = await supabaseAdmin
    .from('chatbots')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to get chatbots: ${error.message}`);
  }

  return data || [];
}

/**
 * Update chatbot
 */
export async function updateChatbot(chatbotId: string, updates: UpdateChatbotData): Promise<Chatbot> {
  // Get current chatbot details for activity
  let currentChatbot: Chatbot | null = null;
  try {
    currentChatbot = await getChatbotById(chatbotId);
  } catch (error) {
    console.error('Failed to get current chatbot for activity:', error);
  }

  const { data, error } = await supabaseAdmin
    .from('chatbots')
    .update(updates)
    .eq('id', chatbotId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update chatbot: ${error.message}`);
  }

  // Create activity record
  if (currentChatbot) {
    try {
      const changedFields = Object.keys(updates).filter(key => 
        updates[key as keyof UpdateChatbotData] !== currentChatbot![key as keyof Chatbot]
      );
      
      const activityTitle = updates.name 
        ? `Chatbot renamed to "${updates.name}"`
        : `Chatbot "${data.name}" updated`;

      await createActivity({
        userId: data.user_id,
        chatbotId: data.id,
        activityType: 'chatbot_updated',
        title: activityTitle,
        description: `Updated ${changedFields.join(', ')} for ${data.name}`,
        metadata: {
          chatbotName: data.name,
          chatbotDescription: data.description,
          changedFields
        }
      });
    } catch (activityError) {
      console.error('Failed to create activity for chatbot update:', activityError);
      // Don't throw error - activity creation is non-critical
    }
  }

  return data;
}

/**
 * Delete chatbot and all associated data
 */
export async function deleteChatbot(chatbotId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('chatbots')
    .delete()
    .eq('id', chatbotId);

  if (error) {
    throw new Error(`Failed to delete chatbot: ${error.message}`);
  }
}

/**
 * Get public chatbot for embedding (no auth required)
 */
export async function getPublicChatbot(chatbotId: string): Promise<Chatbot | null> {
  const { data, error } = await supabaseAdmin
    .from('chatbots')
    .select('*')
    .eq('id', chatbotId)
    .eq('is_public', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw new Error(`Failed to get public chatbot: ${error.message}`);
  }

  return data;
}