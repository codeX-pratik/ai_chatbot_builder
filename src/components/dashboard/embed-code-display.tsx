'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Code, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface EmbedCodeDisplayProps {
  chatbotId: string;
}

export function EmbedCodeDisplay({ chatbotId }: EmbedCodeDisplayProps) {
  const [width, setWidth] = useState('400');
  const [height, setHeight] = useState('600');
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    // Set origin only on client side to avoid hydration mismatch
    setOrigin(window.location.origin);
  }, []);

  const embedCode = `<iframe 
  src="${origin}/embed/${chatbotId}" 
  width="${width}" 
  height="${height}" 
  frameborder="0"
  style="border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
</iframe>`;

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard!');
  };

  const openPreview = () => {
    window.open(`/embed/${chatbotId}`, '_blank');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="h-5 w-5" />
          Embed Code
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Dimensions */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1 block">
              Width (px)
            </label>
            <Input
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              min="300"
              max="1200"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-1 block">
              Height (px)
            </label>
            <Input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              min="400"
              max="800"
            />
          </div>
        </div>

        {/* Embed Code */}
        <div>
          <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
            HTML Code
          </label>
          <div className="relative">
            <pre className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg text-xs overflow-x-auto border">
              <code className="text-slate-800 dark:text-slate-200">
                {embedCode}
              </code>
            </pre>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={copyEmbedCode} className="flex-1">
            <Copy className="h-4 w-4 mr-2" />
            Copy Code
          </Button>
          <Button variant="outline" onClick={openPreview}>
            <ExternalLink className="h-4 w-4 mr-2" />
            Preview
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p><strong>How to use:</strong></p>
          <p>1. Copy the HTML code above</p>
          <p>2. Paste it into your website where you want the chatbot</p>
          <p>3. Adjust width and height as needed</p>
        </div>
      </CardContent>
    </Card>
  );
}