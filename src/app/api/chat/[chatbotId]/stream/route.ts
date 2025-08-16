import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotById } from '@/lib/database/chatbots';
import { createMessage } from '@/lib/database/messages';
import { generateStreamingChatResponse } from '@/lib/services/ai-service';
import { v4 as uuidv4 } from 'uuid';
import { ratelimit } from '@/lib/rate-limiter';

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const chatbotId = pathParts[pathParts.indexOf('chat') + 1];

  try {
    // Check authentication
    const { userId } = await auth();
    const isPublicAccess = request.headers.get('x-public-access') === 'true';
    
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

    // Apply rate limiting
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

    // Generate streaming response
    const stream = await generateStreamingChatResponse(
      chatbot.id,
      message.trim(),
      sessionId
    );

    // Return streaming response
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Streaming chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}