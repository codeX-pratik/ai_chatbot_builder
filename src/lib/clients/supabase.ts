// Supabase client configuration and initialization

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
}

if (!supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
}

/**
 * Admin client for server-side operations with service role key
 * Use this for operations that bypass RLS policies
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'chatbot-builder-admin'
    }
  }
});

/**
 * Client-side Supabase client for user operations
 * This client respects RLS policies and user authentication
 */
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'chatbot-builder-client'
    }
  }
});

/**
 * Create a client-side Supabase client for user operations
 * This client respects RLS policies and user authentication
 */
export const createSupabaseClient = () => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true
    },
    db: {
      schema: 'public'
    },
    global: {
      headers: {
        'X-Client-Info': 'chatbot-builder-client'
      }
    }
  });
};

/**
 * Test database connection
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .limit(1);
    
    return !error;
  } catch (error) {
    console.error('Database connection test failed:', error);
    return false;
  }
}

/**
 * Check if required tables exist
 */
export async function verifyDatabaseSchema(): Promise<{
  isValid: boolean;
  missingTables: string[];
}> {
  const requiredTables = [
    'users',
    'chatbots',
    'documents',
    'embeddings',
    'messages',
    'activities',
  ];

  try {
    const { data, error } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .in('table_name', requiredTables);

    if (error) {
      throw error;
    }

    const existingTables = data?.map(row => row.table_name) || [];
    const missingTables = requiredTables.filter(
      table => !existingTables.includes(table)
    );

    return {
      isValid: missingTables.length === 0,
      missingTables,
    };
  } catch (error) {
    console.error('Database schema verification failed:', error);
    return {
      isValid: false,
      missingTables: requiredTables,
    };
  }
}