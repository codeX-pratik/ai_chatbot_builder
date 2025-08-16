"use client";

import { useState } from 'react';
import { FileUpload } from '@/components/upload/file-upload';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import Link from 'next/link';
import { toast } from 'sonner';


interface UploadResult {
  chatbotId: string;
  fileUrl: string;
  embedUrl: string;
  file: {
    name: string;
    size: number;
    type: string;
  };
}

export default function UploadPage() {
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleUploadSuccess = (result: UploadResult) => {
    setUploadResults(prev => [...prev, result]);
    setError(null);
    console.log('Upload successful:', result);
  };

  const handleUploadError = (errorMessage: string) => {
    setError(errorMessage);
    console.error('Upload error:', errorMessage);
  };

  const copyEmbedCode = (chatbotId: string) => {
    const embedCode = `<iframe src="${window.location.origin}/embed/${chatbotId}" width="400" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <Navbar />

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Upload Your Documents
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Transform your documents into intelligent AI chatbots in seconds
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bot className="mr-2 h-5 w-5 text-blue-600" />
                  Create Your Chatbot
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FileUpload
                  onUploadSuccess={handleUploadSuccess}
                  onUploadError={handleUploadError}
                />
                
                {error && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Your Chatbots</CardTitle>
              </CardHeader>
              <CardContent>
                {uploadResults.length === 0 ? (
                  <div className="text-center py-8">
                    <Bot className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                    <p className="text-slate-500 dark:text-slate-400">
                      No chatbots created yet. Upload a document to get started!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {uploadResults.map((result) => (
                      <div
                        key={result.chatbotId}
                        className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-slate-50 dark:bg-slate-800/50"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                              {result.file.name}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              ID: {result.chatbotId}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyEmbedCode(result.chatbotId)}
                            >
                              Copy Embed
                            </Button>
                            <Link href={result.embedUrl} target="_blank">
                              <Button size="sm">
                                <ExternalLink className="mr-1 h-3 w-3" />
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                        
                        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <p>📄 Type: {result.file.type}</p>
                          <p>📊 Size: {Math.round(result.file.size / 1024)} KB</p>
                          <p>🔗 Embed URL: <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">{result.embedUrl}</code></p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>How it Works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">📄</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">1. Upload</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Upload your PDF, DOCX, DOC, or TXT files
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">🤖</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">2. Process</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    AI extracts and analyzes your document content
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl">🚀</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">3. Share</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Get your chatbot link and embed code
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}