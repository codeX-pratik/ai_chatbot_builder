import { supabaseAdmin } from '@/lib/clients/supabase';

export interface CreateActivityData {
  userId: string;
  chatbotId?: string;
  activityType: 'chatbot_created' | 'chatbot_updated' | 'document_uploaded' | 'document_processed' | 'document_deleted' | 'document_failed';
  title: string;
  description?: string;
  metadata?: Record<string, string | number | boolean | string[] | null>;
}

export async function createActivity(data: CreateActivityData) {
  try {
    const { data: activity, error } = await supabaseAdmin
      .from('activities')
      .insert({
        user_id: data.userId,
        chatbot_id: data.chatbotId,
        activity_type: data.activityType,
        title: data.title,
        description: data.description,
        metadata: data.metadata || {}
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating activity:', error);
      throw error;
    }

    return activity;
  } catch (error) {
    console.error('Failed to create activity:', error);
    throw new Error(`Failed to create activity: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getRecentActivities(userId: string, limit: number = 10) {
  try {
    const { data: activities, error } = await supabaseAdmin
      .from('activities')
      .select(`
        *,
        chatbots!inner(name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }

    return activities;
  } catch (error) {
    console.error('Failed to fetch activities:', error);
    throw new Error(`Failed to fetch activities: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}