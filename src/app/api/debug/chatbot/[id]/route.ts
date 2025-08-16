import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserByClerkId } from '@/lib/database/users';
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

    // Get user from database
    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get chatbot info
    const { data: chatbot, error: chatbotError } = await supabaseAdmin
      .from('chatbots')
      .select('*')
      .eq('id', chatbotId)
      .eq('user_id', dbUser.id)
      .single();

    if (chatbotError || !chatbot) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 });
    }

    // Get documents for this chatbot
    const { data: documents, error: docsError } = await supabaseAdmin
      .from('documents')
      .select('*')
      .eq('chatbot_id', chatbotId);

    // Get embeddings count
    const { data: embeddings, error: embeddingsError } = await supabaseAdmin
      .from('embeddings')
      .select('id, chunk_text')
      .eq('chatbot_id', chatbotId)
      .limit(5);

    // Get sample embeddings text
    const sampleEmbeddings = embeddings?.map(e => ({
      id: e.id,
      preview: e.chunk_text.substring(0, 100) + '...'
    })) || [];

    return NextResponse.json({
      chatbot: {
        id: chatbot.id,
        name: chatbot.name,
        description: chatbot.description,
        created_at: chatbot.created_at
      },
      documents: documents?.map(doc => ({
        id: doc.id,
        filename: doc.filename,
        processing_status: doc.processing_status,
        file_size: doc.file_size,
        created_at: doc.created_at
      })) || [],
      embeddings: {
        total_count: embeddings?.length || 0,
        sample_chunks: sampleEmbeddings
      },
      errors: {
        chatbot: chatbotError ? String(chatbotError) : null,
        documents: docsError ? String(docsError) : null,
        embeddings: embeddingsError ? String(embeddingsError) : null
      }
    });

  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch debug info' },
      { status: 500 }
    );
  }
}