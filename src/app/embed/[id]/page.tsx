import { notFound } from 'next/navigation';
import { getPublicChatbot } from '@/lib/database/chatbots';
import { ChatInterface } from '@/components/chat/chat-interface';

export default async function EmbedPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const chatbot = await getPublicChatbot(id);
  if (!chatbot) {
    notFound();
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-white dark:bg-slate-900">
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{chatbot.name}</h1>
          {chatbot.description && (
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{chatbot.description}</p>
          )}
        </div>
        <div className="h-[500px] flex flex-col">
          <ChatInterface chatbotId={chatbot.id} />
        </div>
        <div className="p-2 text-xs text-center text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700">
          <p>Powered by AI Chatbot Builder</p>
        </div>
      </div>
    </div>
  );
}


