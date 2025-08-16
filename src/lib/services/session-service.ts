// Session management service for chat sessions

import { supabaseAdmin } from '@/lib/clients/supabase';

export interface SessionInfo {
  sessionId: string;
  messageCount: number;
  lastActivity: string;
  isActive: boolean;
}

/**
 * End a chat session and mark it as completed
 */
export async function endChatSession(chatbotId: string, sessionId: string): Promise<void> {
  try {
    // Add a session end marker message
    const { error } = await supabaseAdmin
      .from('messages')
      .insert({
        chatbot_id: chatbotId,
        session_id: sessionId,
        role: 'assistant',
        content: '--- Session Ended ---',
        metadata: { 
          type: 'session_end',
          ended_at: new Date().toISOString()
        }
      });

    if (error) {
      console.error('Error ending chat session:', error);
      throw error;
    }

    console.log(`Chat session ${sessionId} ended successfully`);
  } catch (error) {
    console.error('Error in endChatSession:', error);
    throw error;
  }
}

/**
 * Get session statistics
 */
export async function getSessionStats(chatbotId: string, sessionId: string): Promise<SessionInfo> {
  try {
    const { data: messages, error } = await supabaseAdmin
      .from('messages')
      .select('id, created_at, metadata')
      .eq('chatbot_id', chatbotId)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    const messageCount = messages?.length || 0;
    const lastActivity = messages?.[0]?.created_at || new Date().toISOString();
    const isActive = !messages?.some(msg => msg.metadata?.type === 'session_end');

    return {
      sessionId,
      messageCount,
      lastActivity,
      isActive
    };
  } catch (error) {
    console.error('Error getting session stats:', error);
    throw error;
  }
}

/**
 * Check if session should suggest ending based on conversation patterns
 */
export function shouldSuggestSessionEnd(messageCount: number, lastUserMessage: string): boolean {
  // Suggest ending after 10+ messages
  if (messageCount >= 10) {
    return true;
  }

  // Suggest ending if user seems to be concluding
  const endingPhrases = [
    'thank you',
    'thanks',
    'that\'s all',
    'goodbye',
    'bye',
    'that helps',
    'perfect',
    'great',
    'got it',
    'understood'
  ];

  const lowerMessage = lastUserMessage.toLowerCase();
  return endingPhrases.some(phrase => lowerMessage.includes(phrase));
}

/**
 * Generate a new session ID
 */
export function generateNewSessionId(): string {
  return crypto.randomUUID();
}