import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotById } from '@/lib/database/chatbots';
import { createMessage, getRecentMessages } from '@/lib/database/messages';
import { generateChatResponseWithSuggestions } from '@/lib/services/ai-service';
import { shouldSuggestSessionEnd, getSessionStats } from '@/lib/services/session-service';
import { v4 as uuidv4 } from 'uuid';
import { ratelimit } from '@/lib/rate-limiter';

// Simple in-memory rate limiting - REMOVED

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const chatbotId = url.pathname.split('/').pop();
  try {
    // Check authentication
    const { userId } = await auth();
    const isPublicAccess = request.headers.get('x-public-access') === 'true';
    
    // For public chatbots, we allow unauthenticated access
    if (!userId && !isPublicAccess) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get chatbot
    if (!chatbotId) {
      return NextResponse.json({ error: 'Chatbot ID is required' }, { status: 400 });
    }
    const chatbot = await getChatbotById(chatbotId);
    if (!chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }

    // For private chatbots, verify ownership
    if (!chatbot.is_public && userId) {
      const dbUser = await getUserByClerkId(userId);
      if (!dbUser || chatbot.user_id !== dbUser.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } else if (!chatbot.is_public && !userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Apply rate limiting for public access
    const clientIP = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'anonymous';
    const limitKey = userId || clientIP;

    const { success } = await ratelimit.limit(limitKey);
    if (!success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { message, sessionId = uuidv4() } = body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Store user message
    await createMessage({
      chatbot_id: chatbot.id,
      session_id: sessionId,
      role: 'user',
      content: message.trim(),
    });

    // Get recent conversation history
    const recentMessages = await getRecentMessages(chatbot.id, sessionId, 10);

    // Generate AI response with suggestions using RAG
    const aiResult = await generateChatResponseWithSuggestions(
      chatbot.id,
      message.trim(),
      sessionId
    );
    
    // Get session stats to determine if we should suggest ending
    const sessionStats = await getSessionStats(chatbot.id, sessionId);
    const shouldEnd = aiResult.shouldEndSession || shouldSuggestSessionEnd(sessionStats.messageCount, message.trim());
    
    // Store the AI response
    const aiResponse = await createMessage({
      chatbot_id: chatbot.id,
      session_id: sessionId,
      role: 'assistant',
      content: aiResult.response,
      metadata: {
        suggestions: aiResult.suggestions,
        shouldEndSession: shouldEnd
      }
    });

    return NextResponse.json({
      success: true,
      message: aiResponse,
      sessionId,
      history: [...recentMessages, aiResponse],
      suggestions: aiResult.suggestions,
      shouldEndSession: shouldEnd,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const chatbotId = url.pathname.split('/').pop();
  try {
    // Check authentication
    const { userId } = await auth();
    const isPublicAccess = request.headers.get('x-public-access') === 'true';
    
    // For public chatbots, we allow unauthenticated access
    if (!userId && !isPublicAccess) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get chatbot
    if (!chatbotId) {
      return NextResponse.json({ error: 'Chatbot ID is required' }, { status: 400 });
    }
    const chatbot = await getChatbotById(chatbotId);
    if (!chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }

    // For private chatbots, verify ownership
    if (!chatbot.is_public && userId) {
      const dbUser = await getUserByClerkId(userId);
      if (!dbUser || chatbot.user_id !== dbUser.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } else if (!chatbot.is_public && !userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get session ID from query params
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Get conversation history
    const messages = await getRecentMessages(chatbot.id, sessionId, 50);

    return NextResponse.json({
      success: true,
      messages,
      sessionId,
    });
  } catch (error) {
    console.error('Chat history API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}