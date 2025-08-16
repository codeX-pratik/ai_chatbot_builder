"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Eye, 
  EyeOff, 
  FileText, 
  Copy, 
  Download,
  BarChart3,
  Clock,
  Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProcessedDocument } from '@/lib/services/document-service';
import { toast } from 'sonner';

interface FilePreviewProps {
  document: ProcessedDocument;
  className?: string;
}

export function FilePreview({ document, className }: FilePreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showChunks, setShowChunks] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Text copied to clipboard!');
  };

  const downloadText = () => {
    const blob = new Blob([document.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.metadata.fileName}_extracted.txt`;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getPreviewText = (text: string, maxLength: number = 300) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className={className}>
      <Card className="border-slate-200 dark:border-slate-700">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center text-lg">
              <FileText className="mr-2 h-5 w-5 text-blue-600" />
              Document Preview
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-xs"
              >
                {isExpanded ? (
                  <>
                    <EyeOff className="mr-1 h-3 w-3" />
                    Collapse
                  </>
                ) : (
                  <>
                    <Eye className="mr-1 h-3 w-3" />
                    Expand
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Document Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Hash className="h-4 w-4 text-slate-500 mr-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {document.metadata.wordCount.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Words</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <BarChart3 className="h-4 w-4 text-slate-500 mr-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {document.metadata.characterCount.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Characters</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <FileText className="h-4 w-4 text-slate-500 mr-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {document.chunks.length}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Chunks</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Clock className="h-4 w-4 text-slate-500 mr-1" />
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formatFileSize(document.metadata.fileSize)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Size</p>
            </div>
          </div>

          {/* Text Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Extracted Text
              </h4>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(document.text)}
                  className="text-xs"
                >
                  <Copy className="mr-1 h-3 w-3" />
                  Copy
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={downloadText}
                  className="text-xs"
                >
                  <Download className="mr-1 h-3 w-3" />
                  Download
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <pre className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-mono leading-relaxed">
                  {isExpanded ? document.text : getPreviewText(document.text, 500)}
                </pre>
                
                {!isExpanded && document.text.length > 500 && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-50 dark:from-slate-800/50 to-transparent rounded-b-lg" />
                )}
              </div>
              
              {!isExpanded && document.text.length > 500 && (
                <div className="text-center mt-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsExpanded(true)}
                    className="text-xs text-blue-600 hover:text-blue-700"
                  >
                    Show more ({document.text.length - 500} more characters)
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Chunks Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Text Chunks ({document.chunks.length})
              </h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowChunks(!showChunks)}
                className="text-xs"
              >
                {showChunks ? 'Hide Chunks' : 'Show Chunks'}
              </Button>
            </div>

            <AnimatePresence>
              {showChunks && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-2"
                >
                  {document.chunks.map((chunk, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Chunk {index + 1}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {chunk.split(/\s+/).length} words
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {getPreviewText(chunk, 200)}
                      </p>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Processing Info */}
          <div className="text-xs text-slate-500 dark:text-slate-400 bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
            <p className="font-medium mb-1">✅ Document processed successfully!</p>
            <p>
              The text has been extracted and split into {document.chunks.length} chunks 
              for optimal AI processing. Your chatbot will be able to answer questions 
              based on this content.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}