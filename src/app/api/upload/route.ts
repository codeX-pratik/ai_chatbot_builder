import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/clients/supabase';
import { getOrCreateUser } from '@/lib/database/users';
import { createChatbot } from '@/lib/database/chatbots';
import { createDocument } from '@/lib/database/documents';
import { processDocument } from '@/lib/services/document-service';
import { storeEmbeddings } from '@/lib/services/vector-service';
import { createActivity } from '@/lib/database/activities';

// File validation constants
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '20971520'); // 20MB default
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
  'application/msword', // DOC
  'text/plain' // TXT
];

export async function POST(request: NextRequest) {
  try {
    // Require authentication (also enforced by middleware)
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { 
          error: 'Invalid file type. Only PDF, DOCX, DOC, and TXT files are allowed.',
          allowedTypes: ALLOWED_TYPES
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: `File too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB`,
          maxSize: MAX_FILE_SIZE
        },
        { status: 400 }
      );
    }

    // Validate file name and check for special characters
    const fileName = file.name;
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    if (fileName !== sanitizedFileName) {
      console.warn(`File name sanitized: ${fileName} -> ${sanitizedFileName}`);
    }

    // Ensure we have a corresponding DB user (UUID) for FK relationships
    const clerkUser = await currentUser();
    const email = clerkUser?.primaryEmailAddress?.emailAddress
      || clerkUser?.emailAddresses?.[0]?.emailAddress
      || 'unknown@example.com';

    const dbUser = await getOrCreateUser({
      clerk_user_id: userId,
      email,
      name: [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ') || undefined,
    });

    // Ensure storage bucket exists
    const bucketName = 'documents';
    try {
      const { data: buckets } = await supabaseAdmin.storage.listBuckets();
      const hasBucket = (buckets || []).some(b => b.name === bucketName);
      if (!hasBucket) {
        await supabaseAdmin.storage.createBucket(bucketName, { public: true });
      }
    } catch (e) {
      console.warn('Bucket ensure warning:', e);
    }

    // Upload file to Supabase Storage
    const fileExt = sanitizedFileName.includes('.') ? sanitizedFileName.split('.').pop() : '';
    const baseName = sanitizedFileName.replace(/\.[^.]+$/, '');
    const storagePath = `user-${dbUser.id}/${Date.now()}-${baseName}.${fileExt || 'bin'}`;
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(storagePath, new Uint8Array(arrayBuffer), {
        contentType: file.type || 'application/octet-stream',
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return NextResponse.json({ error: 'Failed to upload file to storage' }, { status: 500 });
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(bucketName)
      .getPublicUrl(storagePath);
    const publicUrl = publicUrlData.publicUrl;

    const { data: signedData } = await supabaseAdmin.storage
      .from(bucketName)
      .createSignedUrl(storagePath, 60 * 60 * 24 * 7) // 7 days
      .catch(() => ({ data: undefined } as { data: undefined }));

    // Create a chatbot for this document
    const chatbot = await createChatbot({
      user_id: dbUser.id,
      name: baseName || 'My Chatbot',
      description: undefined,
      is_public: true,
      embed_settings: {},
    });

    // Create document record
    const document = await createDocument({
      user_id: dbUser.id,
      chatbot_id: chatbot.id,
      filename: sanitizedFileName,
      file_url: publicUrl || `${bucketName}/${storagePath}`,
      file_size: file.size,
      content_type: file.type,
      processing_status: 'processing',
    });

    // Log activity
    try {
      await createActivity({
        userId: dbUser.id,
        chatbotId: chatbot.id,
        activityType: 'document_uploaded',
        title: `Document uploaded: ${sanitizedFileName}`,
        description: `File size: ${Math.round(file.size / 1024)} KB`,
        metadata: { filename: sanitizedFileName, fileSize: file.size, contentType: file.type }
      });
    } catch (activityError) {
      console.warn('Failed to log activity:', activityError);
    }

    // Process document and generate embeddings in the background
    processDocumentAsync(file, document.id, chatbot.id, dbUser.id);

    const fileInfo = {
      name: sanitizedFileName,
      originalName: fileName,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      storagePath,
      publicUrl,
      signedUrl: signedData?.signedUrl || null,
      documentId: document.id,
    };

    console.log('File uploaded and processing started:', fileInfo);

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully and processing started',
      file: fileInfo,
      chatbotId: chatbot.id,
      fileUrl: publicUrl || signedData?.signedUrl || null,
      embedUrl: `/embed/${chatbot.id}`,
      processing: true,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error during file upload' },
      { status: 500 }
    );
  }
}

/**
 * Process document and generate embeddings asynchronously
 */
async function processDocumentAsync(
  file: File,
  documentId: string,
  chatbotId: string,
  userId: string
) {
  try {
    console.log(`Starting async processing for document ${documentId} (${file.name}, ${file.type})`);

    // Process the document to extract text and chunks
    console.log('Step 1: Processing document...');
    const processedDoc = await processDocument(file);
    
    if (!processedDoc.chunks || processedDoc.chunks.length === 0) {
      throw new Error('No text chunks extracted from document');
    }

    console.log(`Step 2: Extracted ${processedDoc.chunks.length} chunks from document`);

    // Prepare chunks for embedding storage
    const chunks = processedDoc.chunks.map((text, index) => ({
      text,
      index,
      metadata: {
        wordCount: text.split(/\s+/).length,
        characterCount: text.length,
        fileName: file.name,
        fileType: file.type
      }
    }));

    // Generate and store embeddings
    console.log('Step 3: Generating and storing embeddings...');
    await storeEmbeddings(documentId, chatbotId, chunks);
    console.log('Step 4: Embeddings stored successfully');

    // Update document status to completed
    const { error: updateError } = await supabaseAdmin
      .from('documents')
      .update({ processing_status: 'completed' })
      .eq('id', documentId);

    if (updateError) {
      console.error('Error updating document status:', updateError);
    }

    // Log successful processing activity
    try {
      await createActivity({
        userId: userId,
        chatbotId: chatbotId,
        activityType: 'document_processed',
        title: `Document processed: ${file.name}`,
        description: `Generated ${chunks.length} embeddings`,
        metadata: { 
          documentId, 
          chunkCount: chunks.length,
          wordCount: processedDoc.metadata.wordCount
        }
      });
    } catch (activityError) {
      console.warn('Failed to log processing activity:', activityError);
    }

    console.log(`Successfully processed document ${documentId} with ${chunks.length} embeddings`);

  } catch (error) {
    console.error(`Error processing document ${documentId}:`, error);

    // Update document status to failed
    const { error: updateError } = await supabaseAdmin
      .from('documents')
      .update({ processing_status: 'failed' })
      .eq('id', documentId);

    if (updateError) {
      console.error('Error updating document status to failed:', updateError);
    }

    // Log failed processing activity
    try {
      await createActivity({
        userId: userId,
        chatbotId: chatbotId,
        activityType: 'document_failed',
        title: `Document processing failed: ${file.name}`,
        description: error instanceof Error ? error.message : 'Unknown error',
        metadata: { documentId, error: error instanceof Error ? error.message : 'Unknown error' }
      });
    } catch (activityError) {
      console.warn('Failed to log failure activity:', activityError);
    }
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'File upload endpoint',
    allowedTypes: ALLOWED_TYPES,
    maxSize: MAX_FILE_SIZE,
    maxSizeMB: Math.round(MAX_FILE_SIZE / 1024 / 1024)
  });
}