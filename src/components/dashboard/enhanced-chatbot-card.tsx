'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bot, 
  ExternalLink, 
  Copy, 
  Trash2, 
  Edit2, 
  Loader2, 
  MessageSquare, 
  FileText, 
  Calendar,
  Globe,
  Lock,
  MoreVertical,
  Settings,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ChatbotCardProps {
  chatbot: {
    id: string;
    name: string;
    description?: string;
    is_public: boolean;
    created_at: string;
    document_count?: number;
    message_count?: number;
    last_activity?: string;
  };
  onUpdate: () => void;
}

export function EnhancedChatbotCard({ chatbot, onUpdate }: ChatbotCardProps) {
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const copyEmbed = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const embedCode = `<iframe src="${origin}/embed/${chatbot.id}" width="400" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard!');
  };

  const copyShareLink = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const shareLink = `${origin}/embed/${chatbot.id}`;
    navigator.clipboard.writeText(shareLink);
    toast.success('Share link copied to clipboard!');
  };

  const onDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${chatbot.name}"? This action cannot be undone.`)) {
      return;
    }

    setBusyAction('delete');
    try {
      const response = await fetch(`/api/chatbots/${chatbot.id}`, { 
        method: 'DELETE' 
      });

      if (!response.ok) {
        throw new Error('Failed to delete chatbot');
      }

      toast.success('Chatbot deleted successfully');
      onUpdate();
    } catch (error) {
      toast.error('Failed to delete chatbot');
      console.error('Delete error:', error);
    } finally {
      setBusyAction(null);
    }
  };

  const onRename = async () => {
    const name = prompt('Enter new name for your chatbot:', chatbot.name);
    if (!name || !name.trim() || name.trim() === chatbot.name) return;

    setBusyAction('rename');
    try {
      const response = await fetch(`/api/chatbots/${chatbot.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to rename chatbot');
      }

      toast.success('Chatbot renamed successfully');
      onUpdate();
    } catch (error) {
      toast.error('Failed to rename chatbot');
      console.error('Rename error:', error);
    } finally {
      setBusyAction(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatLastActivity = (dateString?: string) => {
    if (!dateString) return 'No activity';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Active now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return formatDate(dateString);
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-800 group">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {chatbot.name}
                </h3>
                <Badge variant={chatbot.is_public ? 'default' : 'secondary'} className="text-xs">
                  {chatbot.is_public ? (
                    <>
                      <Globe className="h-3 w-3 mr-1" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3 mr-1" />
                      Private
                    </>
                  )}
                </Badge>
              </div>
              {chatbot.description && (
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                  {chatbot.description}
                </p>
              )}
            </div>
          </div>

          {/* Actions Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => window.location.href = `/dashboard/${chatbot.id}`}>
                <Settings className="h-4 w-4 mr-2" />
                Manage
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = `/dashboard/${chatbot.id}#analytics`}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={copyShareLink}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Copy Share Link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={copyEmbed}>
                <Copy className="h-4 w-4 mr-2" />
                Copy Embed Code
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onRename} disabled={busyAction === 'rename'}>
                {busyAction === 'rename' ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Edit2 className="h-4 w-4 mr-2" />
                )}
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={onDelete} 
                disabled={busyAction === 'delete'}
                className="text-red-600 dark:text-red-400"
              >
                {busyAction === 'delete' ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-400 mb-1">
              <FileText className="h-3 w-3" />
              <span className="text-xs">Documents</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {chatbot.document_count || 0}
            </div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-400 mb-1">
              <MessageSquare className="h-3 w-3" />
              <span className="text-xs">Messages</span>
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {chatbot.message_count || 0}
            </div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-400 mb-1">
              <Calendar className="h-3 w-3" />
              <span className="text-xs">Activity</span>
            </div>
            <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
              {formatLastActivity(chatbot.last_activity)}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Created {formatDate(chatbot.created_at)}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(`/embed/${chatbot.id}`, '_blank')}
              className="text-xs"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Test
            </Button>
            <Button
              size="sm"
              onClick={() => window.location.href = `/dashboard/${chatbot.id}`}
              className="text-xs"
            >
              <Settings className="h-3 w-3 mr-1" />
              Manage
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}