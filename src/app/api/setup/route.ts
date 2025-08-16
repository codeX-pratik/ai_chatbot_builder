import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/clients/supabase';

export async function POST() {
  try {
    console.log('🚀 Setting up database...');

    // Check environment variables
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({
        success: false,
        error: 'Missing Supabase environment variables'
      }, { status: 500 });
    }

    // Test basic connection first
    console.log('🔌 Testing connection...');
    const { error: connectionError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .limit(1);

    if (connectionError) {
      return NextResponse.json({
        success: false,
        error: 'Supabase connection failed',
        details: connectionError.message
      }, { status: 500 });
    }

    // Check if tables already exist
    const expectedTables = ['users', 'chatbots', 'documents', 'embeddings', 'messages', 'activities'];
    const existingTables = [];
    const missingTables = [];

    for (const tableName of expectedTables) {
      try {
        const { error } = await supabaseAdmin
          .from(tableName)
          .select('id')
          .limit(1);
        
        if (!error) {
          existingTables.push(tableName);
          console.log(`✓ Table ${tableName} already exists`);
        } else {
          missingTables.push(tableName);
          console.log(`- Table ${tableName} needs to be created`);
        }
      } catch {
        missingTables.push(tableName);
      }
    }

    // Check storage bucket
    let bucketExists = false;
    try {
      const { data: buckets } = await supabaseAdmin.storage.listBuckets();
      bucketExists = (buckets || []).some(b => b.name === 'documents');
      if (bucketExists) {
        console.log('✓ Storage bucket "documents" already exists');
      } else {
        console.log('- Storage bucket "documents" needs to be created');
      }
    } catch (e) {
      console.warn('Could not check storage buckets:', e);
    }

    if (existingTables.length === expectedTables.length && bucketExists) {
      return NextResponse.json({
        success: true,
        message: 'Database is already set up!',
        details: {
          tablesExisting: existingTables,
          bucketExists: true,
          alreadySetup: true
        }
      });
    }

    // If tables are missing, provide manual setup instructions
    const sqlInstructions = `
-- Copy and paste this SQL into your Supabase SQL Editor:

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chatbots table
CREATE TABLE IF NOT EXISTS chatbots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  embed_settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  content_type TEXT NOT NULL,
  processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Embeddings table (using 768 dimensions for Google's text-embedding-004)
CREATE TABLE IF NOT EXISTS embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE CASCADE,
  chunk_text TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  embedding_vector vector(768),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('chatbot_created', 'chatbot_updated', 'chatbot_deleted', 'document_uploaded', 'document_processed', 'document_failed', 'chat_started', 'chat_ended')),
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_chatbots_user_id ON chatbots(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_chatbot_id ON documents(chatbot_id);
CREATE INDEX IF NOT EXISTS idx_embeddings_document_id ON embeddings(document_id);
CREATE INDEX IF NOT EXISTS idx_embeddings_chatbot_id ON embeddings(chatbot_id);
CREATE INDEX IF NOT EXISTS idx_messages_chatbot_id ON messages(chatbot_id);
CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
CREATE INDEX IF NOT EXISTS idx_activities_user_id ON activities(user_id);
CREATE INDEX IF NOT EXISTS idx_activities_chatbot_id ON activities(chatbot_id);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);

-- Create vector index (optional - for AI features)
CREATE INDEX IF NOT EXISTS embeddings_vector_idx ON embeddings 
USING ivfflat (embedding_vector vector_cosine_ops) 
WITH (lists = 100);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_chatbots_updated_at ON chatbots;
CREATE TRIGGER update_chatbots_updated_at 
    BEFORE UPDATE ON chatbots 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbots ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (clerk_user_id = auth.jwt() ->> 'sub');
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (clerk_user_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can view own chatbots" ON chatbots FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can create chatbots" ON chatbots FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can update own chatbots" ON chatbots FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can delete own chatbots" ON chatbots FOR DELETE USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Public chatbots viewable by all" ON chatbots FOR SELECT USING (is_public = true);

CREATE POLICY "Users can view own documents" ON documents FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can create documents" ON documents FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Users can view own embeddings" ON embeddings FOR SELECT USING (chatbot_id IN (SELECT c.id FROM chatbots c JOIN users u ON c.user_id = u.id WHERE u.clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can create embeddings" ON embeddings FOR INSERT WITH CHECK (chatbot_id IN (SELECT c.id FROM chatbots c JOIN users u ON c.user_id = u.id WHERE u.clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Public chatbot embeddings viewable by all" ON embeddings FOR SELECT USING (chatbot_id IN (SELECT id FROM chatbots WHERE is_public = true));

CREATE POLICY "Messages viewable for public chatbots" ON messages FOR SELECT USING (chatbot_id IN (SELECT id FROM chatbots WHERE is_public = true));
CREATE POLICY "Messages can be created for public chatbots" ON messages FOR INSERT WITH CHECK (chatbot_id IN (SELECT id FROM chatbots WHERE is_public = true));
CREATE POLICY "Users can view own chatbot messages" ON messages FOR SELECT USING (chatbot_id IN (SELECT c.id FROM chatbots c JOIN users u ON c.user_id = u.id WHERE u.clerk_user_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Users can view own activities" ON activities FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
CREATE POLICY "Users can create activities" ON activities FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub'));
`;

    // Try to create storage bucket
    if (!bucketExists) {
      try {
        const { error: bucketError } = await supabaseAdmin.storage.createBucket('documents', { public: true });
        if (!bucketError) {
          console.log('✅ Created storage bucket "documents"');
        } else {
          console.warn('Could not create storage bucket:', bucketError.message);
        }
      } catch (e) {
        console.warn('Storage bucket creation failed:', e);
      }
    }

    return NextResponse.json({
      success: false,
      error: 'Manual setup required',
      message: 'Database tables need to be created manually',
      details: {
        tablesExisting: existingTables,
        tablesMissing: missingTables,
        bucketExists: bucketExists,
        manualSetupRequired: true
      },
      instructions: {
        step1: 'Go to your Supabase Dashboard → SQL Editor',
        step2: 'Create a new query',
        step3: 'Copy and paste the SQL below',
        step4: 'Run the query',
        step5: 'Come back and test the setup again',
        sql: sqlInstructions
      }
    });

  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({
      success: false,
      error: 'Setup failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Database setup endpoint - send POST request to initialize database'
  });
}