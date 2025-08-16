"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  activity_type: string;
  title: string;
  description: string | null;
  created_at: string;
  chatbots?: {
    name: string;
  };
  metadata?: {
    count?: number;
    file_name?: string;
    action?: string;
  };
}



const activityColors: Record<string, string> = {
  chatbot_created: 'bg-green-500',
  chatbot_updated: 'bg-blue-500',
  chatbot_deleted: 'bg-red-500',
  document_uploaded: 'bg-purple-500',
  document_processed: 'bg-green-500',
  message_sent: 'bg-cyan-500',
  message_received: 'bg-indigo-500',
  chatbot_shared: 'bg-orange-500',
};

export function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async () => {
    try {
      const response = await fetch('/api/activities', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        // If it's a 404 or database error, just show empty state
        if (response.status === 404 || response.status === 500) {
          setActivities([]);
          return;
        }
        throw new Error('Failed to fetch activities');
      }

      const data = await response.json();
      setActivities(data.activities || []);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setActivities([]);
      setError(null); // Don't show error, just empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
    
    // Set up polling for real-time updates
    const interval = setInterval(() => {
      fetchActivities();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const formatActivityText = (activity: Activity) => {
    const chatbotName = activity.chatbots?.name || 'Unknown Chatbot';
    
    switch (activity.activity_type) {
      case 'chatbot_created':
        return `Created ${chatbotName}`;
      case 'chatbot_updated':
        return `Updated ${chatbotName}`;
      case 'chatbot_deleted':
        return `Deleted ${chatbotName}`;
      case 'document_uploaded':
        return `Uploaded ${activity.metadata?.file_name || 'document'} to ${chatbotName}`;
      case 'document_processed':
        return `Processed ${activity.metadata?.file_name || 'document'} in ${chatbotName}`;
      case 'message_sent':
        return `Asked ${activity.metadata?.count || 'a'} question${activity.metadata?.count && activity.metadata.count > 1 ? 's' : ''} to ${chatbotName}`;
      case 'message_received':
        return `Received ${activity.metadata?.count || 'a'} response${activity.metadata?.count && activity.metadata.count > 1 ? 's' : ''} from ${chatbotName}`;
      case 'chatbot_shared':
        return `Shared ${chatbotName}`;
      default:
        return activity.title;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Unable to load recent activity
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
              No recent activity to display
            </p>
            <p className="text-xs text-slate-400">
              Activity will appear here after you create chatbots
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 text-sm">
              <div 
                className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${activityColors[activity.activity_type] || 'bg-gray-500'}`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-slate-600 dark:text-slate-300">
                  {formatActivityText(activity)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}