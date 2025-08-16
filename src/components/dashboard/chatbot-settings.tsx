'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Settings, Save, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Chatbot {
  id: string;
  name: string;
  description?: string;
  is_public: boolean;
  created_at: string;
}

interface ChatbotSettingsProps {
  chatbot: Chatbot;
}

export function ChatbotSettings({ chatbot }: ChatbotSettingsProps) {
  const [name, setName] = useState(chatbot.name);
  const [description, setDescription] = useState(chatbot.description || '');
  const [isPublic, setIsPublic] = useState(chatbot.is_public);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/chatbots/${chatbot.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          is_public: isPublic,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update chatbot');
      }

      toast.success('Chatbot updated successfully');
      router.refresh();
    } catch (error) {
      toast.error('Failed to update chatbot');
      console.error('Update error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this chatbot? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(`/api/chatbots/${chatbot.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete chatbot');
      }

      toast.success('Chatbot deleted successfully');
      router.push('/dashboard');
    } catch (error) {
      toast.error('Failed to delete chatbot');
      console.error('Delete error:', error);
    } finally {
      setDeleting(false);
    }
  };

  const hasChanges = 
    name !== chatbot.name || 
    description !== (chatbot.description || '') || 
    isPublic !== chatbot.is_public;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
            Chatbot Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter chatbot name"
            maxLength={100}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
            Description
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter chatbot description (optional)"
            rows={3}
            maxLength={500}
          />
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600"
            />
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Make chatbot public
            </span>
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Public chatbots can be embedded and accessed by anyone
          </p>
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving || !name.trim()}
            className="flex-1"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
            Danger Zone
          </h4>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
            className="w-full"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Trash2 className="h-4 w-4 mr-2" />
            )}
            Delete Chatbot
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}