import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotById, updateChatbot, deleteChatbot } from '@/lib/database/chatbots';

export async function PATCH(request: NextRequest) {
  const url = new URL(request.url);
  const id = url.pathname.split('/').pop();
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!id) {
      return NextResponse.json({ error: 'Chatbot ID is required' }, { status: 400 });
    }
    const chatbot = await getChatbotById(id);
    if (!chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }
    if (chatbot.user_id !== dbUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const allowed: Record<string, unknown> = {};
    if (typeof body.name === 'string') allowed.name = body.name;
    if (typeof body.description === 'string' || body.description === null) allowed.description = body.description ?? undefined;
    if (typeof body.is_public === 'boolean') allowed.is_public = body.is_public;
    if (body.embed_settings && typeof body.embed_settings === 'object') allowed.embed_settings = body.embed_settings;

    const updated = await updateChatbot(chatbot.id, allowed);
    return NextResponse.json({ success: true, chatbot: updated });
  } catch (error) {
    console.error('Update chatbot error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest) {
  const url = new URL(_request.url);
  const id = url.pathname.split('/').pop();
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!id) {
      return NextResponse.json({ error: 'Chatbot ID is required' }, { status: 400 });
    }
    const chatbot = await getChatbotById(id);
    if (!chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }
    if (chatbot.user_id !== dbUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await deleteChatbot(chatbot.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete chatbot error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}



