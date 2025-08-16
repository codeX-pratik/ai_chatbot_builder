import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
import { getChatbotsByUserId, createChatbot } from '@/lib/database/chatbots';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const chatbots = await getChatbotsByUserId(dbUser.id);
    return NextResponse.json({ success: true, chatbots });
  } catch (error) {
    console.error('List chatbots error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const name = (body?.name as string) || 'New Chatbot';
    const description = (body?.description as string | undefined) || undefined;
    const is_public = typeof body?.is_public === 'boolean' ? body.is_public : true;
    const embed_settings = (body?.embed_settings as Record<string, unknown> | undefined) || {};

    const chatbot = await createChatbot({
      user_id: dbUser.id,
      name,
      description,
      is_public,
      embed_settings,
    });
    return NextResponse.json({ success: true, chatbot });
  } catch (error) {
    console.error('Create chatbot error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}



