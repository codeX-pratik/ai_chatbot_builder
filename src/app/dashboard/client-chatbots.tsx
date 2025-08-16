"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnhancedChatbotCard } from "@/components/dashboard/enhanced-chatbot-card";
import Link from "next/link";

interface ChatbotItem {
  id: string;
  name: string;
  description?: string;
  is_public: boolean;
  created_at: string;
  document_count?: number;
  message_count?: number;
  last_activity?: string;
}

export function ClientChatbots() {
  const [chatbots, setChatbots] = useState<ChatbotItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChatbots = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chatbots", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        // If it's a 404 or database error, show setup message
        if (
          res.status === 404 ||
          data?.error?.includes("not found") ||
          data?.error?.includes("User not found")
        ) {
          setChatbots([]);
          return;
        }
        throw new Error(data?.error || "Failed to load chatbots");
      }
      setChatbots(data.chatbots || []);
    } catch (e) {
      console.error("Error fetching chatbots:", e);
      setChatbots([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChatbots();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading chatbots...
      </div>
    );
  }

  if (chatbots.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Plus className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            No chatbots yet
          </h3>
          <p className="text-slate-600 dark:text-slate-300 mb-6">
            Upload your first document to create an intelligent AI chatbot that can answer questions about your content.
          </p>
          <Link href="/upload">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Chatbot
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {chatbots.map((chatbot) => (
        <EnhancedChatbotCard
          key={chatbot.id}
          chatbot={chatbot}
          onUpdate={fetchChatbots}
        />
      ))}
    </div>
  );
}
