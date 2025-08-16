import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotById } from '@/lib/database/chatbots';
import { createMessage, getRecentMessages } from '@/lib/database/messages';
import { getCachedChatbotGreeting } from '@/lib/services/greeting-service';
import { v4 as uuidv4 } from 'uuid';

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
    const { sessionId = uuidv4() } = body;

    // Check if session already has messages
    const existingMessages = await getRecentMessages(chatbot.id, sessionId, 1);
    
    if (existingMessages && existingMessages.length > 0) {
      // Session already initialized, return existing messages
      const allMessages = await getRecentMessages(chatbot.id, sessionId, 50);
      return NextResponse.json({
        success: true,
        sessionId,
        messages: allMessages,
        alreadyInitialized: true
      });
    }

    // Generate and save greeting message for new session
    const greetingData = await getCachedChatbotGreeting(chatbotId);
    
    // Create greeting message with suggestions
    let greetingContent = greetingData.greeting;
    if (greetingData.suggestions && greetingData.suggestions.length > 0) {
      greetingContent += '\n\nHere are some questions you can ask:\n';
      greetingData.suggestions.forEach((suggestion, index) => {
        greetingContent += `${index + 1}. ${suggestion}\n`;
      });
    }

    // Save greeting as first message
    const greetingMessage = await createMessage({
      chatbot_id: chatbot.id,
      session_id: sessionId,
      role: 'assistant',
      content: greetingContent,
    });

    return NextResponse.json({
      success: true,
      sessionId,
      messages: [greetingMessage],
      greeting: greetingData,
      chatbot: {
        name: chatbot.name,
        description: chatbot.description
      }
    });

  } catch (error) {
    console.error('Chat init API error:', error);
    return NextResponse.json(
      { error: 'Failed to initialize chat' },
      { status: 500 }
    );
  }
}