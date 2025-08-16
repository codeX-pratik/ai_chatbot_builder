import { auth } from '@clerk/nextjs/server';
import { redirect, notFound } from 'next/navigation';
import { getChatbotById } from '@/lib/database/chatbots';
import { Navbar } from '@/components/layout/navbar';
import { ChatbotAnalytics } from '@/components/dashboard/chatbot-analytics';
import { ChatbotSettings } from '@/components/dashboard/chatbot-settings';
import { EmbedCodeDisplay } from '@/components/dashboard/embed-code-display';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Bot, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default async function ChatbotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) {
    redirect('/sign-in');
  }

  const { id } = await params;
  const chatbot = await getChatbotById(id);
  
  if (!chatbot) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <Navbar />

      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              {chatbot.name}
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              {chatbot.description || 'No description provided'}
            </p>
          </div>
          <div className="ml-auto">
            <Link href={`/embed/${chatbot.id}`} target="_blank">
              <Button>
                <ExternalLink className="h-4 w-4 mr-2" />
                View Chatbot
              </Button>
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Analytics */}
          <div className="lg:col-span-2 space-y-6">
            <ChatbotAnalytics chatbotId={chatbot.id} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Chatbot Info */}
            <Card>
              <CardHeader>
                <CardTitle>Chatbot Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Status
                  </label>
                  <p className="text-sm">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      chatbot.is_public 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {chatbot.is_public ? 'Public' : 'Private'}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Created
                  </label>
                  <p className="text-sm text-slate-900 dark:text-slate-100">
                    {new Date(chatbot.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Embed Code */}
            <EmbedCodeDisplay chatbotId={chatbot.id} />

            {/* Settings */}
            <ChatbotSettings chatbot={chatbot} />
          </div>
        </div>
      </main>
    </div>
  );
}