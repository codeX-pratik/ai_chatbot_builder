'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  metadata?: {
    suggestions?: string[];
    shouldEndSession?: boolean;
  };
}

interface ChatInterfaceProps {
  chatbotId: string;
  initialMessages?: Message[];
}

interface ChatbotGreeting {
  greeting: string;
  suggestions: string[];
  chatbot: {
    name: string;
    description?: string;
  };
}

export function ChatInterface({ chatbotId, initialMessages = [] }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [greeting, setGreeting] = useState<ChatbotGreeting | null>(null);
  const [loadingGreeting, setLoadingGreeting] = useState(true);
  const [showEndSessionPrompt, setShowEndSessionPrompt] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Removed unused fetchMessages function

  const initializeChat = useCallback(async (sid: string) => {
    try {
      setLoadingGreeting(true);
      const response = await fetch(`/api/chat/${chatbotId}/init`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-public-access': 'true'
        },
        body: JSON.stringify({ sessionId: sid })
      });
      const data = await response.json();
      if (response.ok) {
        if (data.messages) {
          setMessages(data.messages);
        }
        if (data.greeting) {
          setGreeting(data.greeting);
        }
      }
    } catch (error) {
      console.error('Error initializing chat:', error);
    } finally {
      setLoadingGreeting(false);
    }
  }, [chatbotId]);

  // Initialize session ID and chat
  useEffect(() => {
    const storedSessionId = localStorage.getItem(`chat_session_${chatbotId}`);
    if (storedSessionId) {
      setSessionId(storedSessionId);
      // Initialize chat (will load existing messages or create greeting)
      initializeChat(storedSessionId);
    } else {
      const newSessionId = crypto.randomUUID();
      setSessionId(newSessionId);
      localStorage.setItem(`chat_session_${chatbotId}`, newSessionId);
      // Initialize new chat with greeting
      initializeChat(newSessionId);
    }
  }, [chatbotId, initializeChat]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  const handleEndSession = async () => {
    try {
      const response = await fetch(`/api/chat/${chatbotId}/end-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-public-access': 'true'
        },
        body: JSON.stringify({ sessionId })
      });

      if (response.ok) {
        // Clear current session and start fresh
        localStorage.removeItem(`chat_session_${chatbotId}`);
        const newSessionId = crypto.randomUUID();
        setSessionId(newSessionId);
        localStorage.setItem(`chat_session_${chatbotId}`, newSessionId);
        
        // Reset UI state
        setMessages([]);
        setShowEndSessionPrompt(false);
        setLoadingGreeting(true);
        
        // Initialize new chat with greeting
        initializeChat(newSessionId);
      }
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  const handleContinueSession = () => {
    setShowEndSessionPrompt(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !sessionId) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Optimistically add user message to UI
    const tempUserMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const response = await fetch(`/api/chat/${chatbotId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-public-access': 'true'
        },
        body: JSON.stringify({
          message: userMessage,
          sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message');
      }

      // Update messages with the actual response
      if (data.history) {
        setMessages(data.history);
      } else if (data.message) {
        // Remove temp message and add the real messages
        setMessages((prev) => [
          ...prev.filter((msg) => msg.id !== tempUserMessage.id),
          {
            id: data.message.id,
            role: 'user',
            content: userMessage,
            created_at: data.message.created_at,
          },
          data.message,
        ]);
      }

      // Check if we should show end session prompt
      if (data.shouldEndSession) {
        setShowEndSessionPrompt(true);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Show error in UI
      setMessages((prev) => [
        ...prev.filter((msg) => msg.id !== tempUserMessage.id),
        tempUserMessage,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, there was an error processing your message. Please try again.',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loadingGreeting ? (
          <div className="text-center text-slate-500 dark:text-slate-400 py-8">
            <div className="animate-pulse">Loading...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-slate-500 dark:text-slate-400 py-8">
            <p>Send a message to start the conversation</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Show chatbot name and description for first message */}
            {messages.length > 0 && messages[0].role === 'assistant' && greeting && (
              <div className="text-center mb-4">
                {greeting.chatbot?.name && (
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {greeting.chatbot.name}
                  </h2>
                )}
                {greeting.chatbot?.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {greeting.chatbot.description}
                  </p>
                )}
              </div>
            )}

            {/* Messages */}
            {messages.map((message, index) => (
              <div key={message.id}>
                <div
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${message.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100'
                      }`}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  </div>
                </div>

                {/* Show suggestion buttons only after the LAST assistant message and when not loading */}
                {message.role === 'assistant' && index === messages.length - 1 && !loading && (
                  <div className="mt-3 space-y-2">
                    {/* First message (greeting) suggestions */}
                    {index === 0 && greeting?.suggestions && greeting.suggestions.length > 0 && (
                      <>
                        <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
                          Quick questions:
                        </p>
                        <div className="space-y-2">
                          {greeting.suggestions.map((suggestion, suggestionIndex) => (
                            <button
                              key={suggestionIndex}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="w-full text-left p-3 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm text-slate-700 dark:text-slate-300"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Dynamic suggestions from AI responses - only show for the latest message */}
                    {index > 0 && message.metadata?.suggestions && message.metadata.suggestions.length > 0 && (
                      <>
                        <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
                          You might also ask:
                        </p>
                        <div className="space-y-2">
                          {message.metadata.suggestions.map((suggestion, suggestionIndex) => (
                            <button
                              key={suggestionIndex}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="w-full text-left p-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm text-slate-700 dark:text-slate-300"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* End Session Prompt */}
            {showEndSessionPrompt && (
              <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="text-center space-y-3">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    It looks like we&apos;ve covered a lot! Would you like to end this session and start fresh?
                  </p>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={handleEndSession}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                    >
                      End Session
                    </button>
                    <button
                      onClick={handleContinueSession}
                      className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm"
                    >
                      Continue Chat
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 dark:border-slate-700 p-4">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={loading}
            className="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center rounded-md bg-blue-500 p-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </div>
      </form>
    </div>
  );
}