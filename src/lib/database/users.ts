import { supabaseAdmin } from '@/lib/clients/supabase';

export interface User {
  id: string;
  clerk_user_id: string;
  email: string;
  name?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateUserData {
  clerk_user_id: string;
  email: string;
  name?: string;
}

export interface UpdateUserData {
  email?: string;
  name?: string;
}

/**
 * Create a new user in the database
 */
export async function createUser(userData: CreateUserData): Promise<User> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .insert(userData)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create user: ${error.message}`);
  }

  return data;
}

/**
 * Get user by Clerk user ID
 */
export async function getUserByClerkId(clerkUserId: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      return null;
    }
    throw new Error(`Failed to get user: ${error.message}`);
  }

  return data;
}

/**
 * Update user information
 */
export async function updateUser(clerkUserId: string, updates: UpdateUserData): Promise<User> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .update(updates)
    .eq('clerk_user_id', clerkUserId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update user: ${error.message}`);
  }

  return data;
}

/**
 * Get or create user (useful for Clerk webhooks)
 */
export async function getOrCreateUser(userData: CreateUserData): Promise<User> {
  // Try to get existing user first
  const existingUser = await getUserByClerkId(userData.clerk_user_id);
  
  if (existingUser) {
    return existingUser;
  }

  // Create new user if doesn't exist
  return createUser(userData);
}

/**
 * Delete user and all associated data
 */
export async function deleteUser(clerkUserId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('users')
    .delete()
    .eq('clerk_user_id', clerkUserId);

  if (error) {
    throw new Error(`Failed to delete user: ${error.message}`);
  }
}