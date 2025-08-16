import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/clients/supabase';
import { getUserByClerkId } from '@/lib/database/users';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const documentId = pathParts[pathParts.indexOf('documents') + 1];

  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    const dbUser = await getUserByClerkId(userId);
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get document with chatbot info
    const { data: document, error } = await supabaseAdmin
      .from('documents')
      .select(`
        id,
        filename,
        processing_status,
        created_at,
        chatbots!inner(
          id,
          user_id,
          name
        )
      `)
      .eq('id', documentId)
      .eq('chatbots.user_id', dbUser.id)
      .single();

    if (error || !document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get embedding count for this document
    const { count: embeddingCount } = await supabaseAdmin
      .from('embeddings')
      .select('*', { count: 'exact', head: true })
      .eq('document_id', documentId);

    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        filename: document.filename,
        status: document.processing_status,
        createdAt: document.created_at,
        embeddingCount: embeddingCount || 0,
        chatbot: {
          id: document.chatbots[0]?.id,
          name: document.chatbots[0]?.name
        }
      }
    });

  } catch (error) {
    console.error('Document status API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}