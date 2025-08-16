import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/clients/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: chatbotId } = await params;

    // Verify chatbot ownership
    const { data: chatbot, error: chatbotError } = await supabaseAdmin
      .from('chatbots')
      .select('id, user_id')
      .eq('id', chatbotId)
      .single();

    if (chatbotError || !chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }

    // Get user from database
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_user_id', userId)
      .single();

    if (!user || chatbot.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get analytics data
    const [messagesResult, sessionsResult, popularQuestionsResult, dailyStatsResult] = await Promise.all([
      // Total messages
      supabaseAdmin
        .from('messages')
        .select('id')
        .eq('chatbot_id', chatbotId),

      // Unique sessions
      supabaseAdmin
        .from('messages')
        .select('session_id')
        .eq('chatbot_id', chatbotId)
        .not('session_id', 'is', null),

      // Popular questions (user messages)
      supabaseAdmin
        .from('messages')
        .select('content')
        .eq('chatbot_id', chatbotId)
        .eq('role', 'user')
        .order('created_at', { ascending: false })
        .limit(100),

      // Daily stats for last 30 days
      supabaseAdmin
        .from('messages')
        .select('created_at, session_id')
        .eq('chatbot_id', chatbotId)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
    ]);

    // Process results
    const totalMessages = messagesResult.data?.length || 0;
    
    // Count unique sessions
    const uniqueSessions = new Set(
      sessionsResult.data?.map(m => m.session_id).filter(Boolean) || []
    );
    const totalSessions = uniqueSessions.size;

    const avgMessagesPerSession = totalSessions > 0 ? totalMessages / totalSessions : 0;

    // Process popular questions
    const questionCounts = new Map<string, number>();
    popularQuestionsResult.data?.forEach(message => {
      if (message.content && message.content.length > 10) {
        const question = message.content.slice(0, 100); // Truncate long questions
        questionCounts.set(question, (questionCounts.get(question) || 0) + 1);
      }
    });

    const popularQuestions = Array.from(questionCounts.entries())
      .map(([question, count]) => ({ question, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Process daily stats
    const dailyStatsMap = new Map<string, { messages: number; sessions: Set<string> }>();
    
    dailyStatsResult.data?.forEach(message => {
      const date = new Date(message.created_at).toISOString().split('T')[0];
      if (!dailyStatsMap.has(date)) {
        dailyStatsMap.set(date, { messages: 0, sessions: new Set() });
      }
      const dayStats = dailyStatsMap.get(date)!;
      dayStats.messages++;
      if (message.session_id) {
        dayStats.sessions.add(message.session_id);
      }
    });

    const dailyStats = Array.from(dailyStatsMap.entries())
      .map(([date, stats]) => ({
        date,
        messages: stats.messages,
        sessions: stats.sessions.size
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 30);

    return NextResponse.json({
      totalMessages,
      totalSessions,
      avgMessagesPerSession,
      popularQuestions,
      dailyStats
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}