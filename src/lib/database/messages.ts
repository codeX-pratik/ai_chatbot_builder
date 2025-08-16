import { supabaseAdmin } from '@/lib/clients/supabase';

export interface Message {
  id: string;
  chatbot_id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface CreateMessageParams {
  chatbot_id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: Record<string, unknown>;
}

export async function createMessage(params: CreateMessageParams): Promise<Message> {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .insert(params)
    .select('*')
    .single();

  if (error) {
    console.error('Error creating message:', error);
    throw new Error(`Failed to create message: ${error.message}`);
  }

  return data as Message;
}

export async function getMessagesBySession(
  chatbotId: string,
  sessionId: string
): Promise<Message[]> {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('chatbot_id', chatbotId)
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching messages:', error);
    throw new Error(`Failed to fetch messages: ${error.message}`);
  }

  return data as Message[];
}

export async function getRecentMessages(
  chatbotId: string,
  sessionId: string,
  limit = 50
): Promise<Message[]> {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('chatbot_id', chatbotId)
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent messages:', error);
    throw new Error(`Failed to fetch recent messages: ${error.message}`);
  }

  // Return in chronological order
  return (data as Message[]).reverse();
}