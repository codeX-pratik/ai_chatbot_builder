import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { supabaseAdmin } from '@/lib/clients/supabase';

export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get total chatbots
    const { data: chatbots, error: chatbotsError } = await supabaseAdmin
      .from('chatbots')
      .select('id')
      .eq('user_id', dbUser.id);

    if (chatbotsError) {
      console.error('Error fetching chatbots:', chatbotsError);
    }

    const totalChatbots = chatbots?.length || 0;
    const chatbotIds = chatbots?.map(c => c.id) || [];

    // Get total documents
    const { data: documents, error: documentsError } = await supabaseAdmin
      .from('documents')
      .select('id')
      .eq('user_id', dbUser.id);

    if (documentsError) {
      console.error('Error fetching documents:', documentsError);
    }

    const totalDocuments = documents?.length || 0;

    // Get total messages from user's chatbots
    let totalMessages = 0;
    if (chatbotIds.length > 0) {
      const { data: messages, error: messagesError } = await supabaseAdmin
        .from('messages')
        .select('id')
        .in('chatbot_id', chatbotIds);

      if (messagesError) {
        console.error('Error fetching messages:', messagesError);
      } else {
        totalMessages = messages?.length || 0;
      }
    }

    // Get active chats (sessions with messages in last 24 hours)
    let activeChats = 0;
    if (chatbotIds.length > 0) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const { data: activeSessions, error: activeError } = await supabaseAdmin
        .from('messages')
        .select('session_id')
        .in('chatbot_id', chatbotIds)
        .gte('created_at', yesterday.toISOString());

      if (activeError) {
        console.error('Error fetching active sessions:', activeError);
      } else {
        // Count unique sessions
        const uniqueSessions = new Set(activeSessions?.map(m => m.session_id) || []);
        activeChats = uniqueSessions.size;
      }
    }

    return NextResponse.json({
      totalChatbots,
      totalMessages,
      totalDocuments,
      activeChats,
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}