'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, MessageCircle, Users, TrendingUp, Loader2 } from 'lucide-react';

interface AnalyticsData {
  totalMessages: number;
  totalSessions: number;
  avgMessagesPerSession: number;
  popularQuestions: Array<{
    question: string;
    count: number;
  }>;
  dailyStats: Array<{
    date: string;
    messages: number;
    sessions: number;
  }>;
}

interface ChatbotAnalyticsProps {
  chatbotId: string;
}

export function ChatbotAnalytics({ chatbotId }: ChatbotAnalyticsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(`/api/chatbots/${chatbotId}/analytics`);
        if (response.ok) {
          const data = await response.json();
          setAnalytics(data);
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [chatbotId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading analytics...
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-slate-600 dark:text-slate-300">
            No analytics data available yet. Start chatting to see insights!
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <MessageCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Total Messages
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {analytics.totalMessages.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Total Sessions
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {analytics.totalSessions.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Avg. Messages/Session
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {analytics.avgMessagesPerSession.toFixed(1)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Popular Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Popular Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.popularQuestions.length > 0 ? (
            <div className="space-y-3">
              {analytics.popularQuestions.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.question}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {item.count} times
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-600 dark:text-slate-300 py-8">
              No questions asked yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.dailyStats.length > 0 ? (
            <div className="space-y-3">
              {analytics.dailyStats.slice(0, 7).map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {new Date(day.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
                    <span>{day.messages} messages</span>
                    <span>{day.sessions} sessions</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-600 dark:text-slate-300 py-8">
              No activity data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}