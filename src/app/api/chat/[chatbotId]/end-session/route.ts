import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotById } from '@/lib/database/chatbots';
import { endChatSession } from '@/lib/services/session-service';

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const chatbotId = pathParts[pathParts.length - 2]; // Get chatbotId from path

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

    // Parse request body
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // End the session
    await endChatSession(chatbotId, sessionId);

    return NextResponse.json({
      success: true,
      message: 'Session ended successfully'
    });

  } catch (error) {
    console.error('End session API error:', error);
    return NextResponse.json(
      { error: 'Failed to end session' },
      { status: 500 }
    );
  }
}