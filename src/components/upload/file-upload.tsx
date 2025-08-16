"use client";

import { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, File, X, CheckCircle, AlertCircle, Loader2, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { processDocument, ProcessedDocument } from '@/lib/services/document-service';
import { FilePreview } from './file-preview';

interface UploadResult {
  success: boolean;
  message: string;
  file: {
    name: string;
    originalName: string;
    size: number;
    type: string;
    lastModified: number;
  };
  chatbotId: string;
  fileUrl: string;
  embedUrl: string;
}

interface FileUploadProps {
  onUploadSuccess?: (result: UploadResult) => void;
  onUploadError?: (error: string) => void;
  className?: string;
}

interface UploadFile {
  file: File;
  id: string;
  status: 'pending' | 'processing' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  result?: UploadResult;
  processedDocument?: ProcessedDocument;
}

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain'
];

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

export function FileUpload({ onUploadSuccess, onUploadError, className }: FileUploadProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewFile, setPreviewFile] = useState<UploadFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Only PDF, DOCX, DOC, and TXT files are allowed.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB.`;
    }
    return null;
  };

  const addFiles = useCallback(async (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: UploadFile[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      const uploadFile: UploadFile = {
        file,
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: error ? 'error' : 'pending',
        progress: 0,
        error: error || undefined
      };
      validFiles.push(uploadFile);
    }

    setFiles(prev => [...prev, ...validFiles]);

    // Process valid files automatically
    for (const uploadFile of validFiles) {
      if (!uploadFile.error) {
        await processFile(uploadFile);
      }
    }
  }, []);

  const processFile = async (uploadFile: UploadFile) => {
    setFiles(prev => prev.map(f => 
      f.id === uploadFile.id 
        ? { ...f, status: 'processing', progress: 10 }
        : f
    ));

    try {
      const processedDocument = await processDocument(uploadFile.file);
      
      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id 
          ? { ...f, status: 'pending', progress: 0, processedDocument }
          : f
      ));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Document processing failed';
      
      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id 
          ? { ...f, status: 'error', progress: 0, error: errorMessage }
          : f
      ));
    }
  };

  const uploadFile = async (uploadFile: UploadFile) => {
    setFiles(prev => prev.map(f => 
      f.id === uploadFile.id 
        ? { ...f, status: 'uploading', progress: 0 }
        : f
    ));

    try {
      const formData = new FormData();
      formData.append('file', uploadFile.file);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setFiles(prev => prev.map(f => 
          f.id === uploadFile.id && f.progress < 90
            ? { ...f, progress: f.progress + 10 }
            : f
        ));
      }, 200);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id 
          ? { ...f, status: 'success', progress: 100, result }
          : f
      ));

      onUploadSuccess?.(result);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      
      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id 
          ? { ...f, status: 'error', progress: 0, error: errorMessage }
          : f
      ));

      onUploadError?.(errorMessage);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      addFiles(droppedFiles);
    }
  }, [addFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      addFiles(selectedFiles);
    }
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [addFiles]);

  const getFileIcon = (file: File) => {
    if (file.type === 'application/pdf') return '📄';
    if (file.type.includes('word')) return '📝';
    if (file.type === 'text/plain') return '📃';
    return '📄';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={className}>
      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragOver 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' 
            : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <motion.div
            animate={{ scale: isDragOver ? 1.05 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <Upload className={`mx-auto h-12 w-12 mb-4 ${
              isDragOver ? 'text-blue-500' : 'text-slate-400'
            }`} />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              {isDragOver ? 'Drop your files here' : 'Upload your documents'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Drag and drop your files here, or click to browse
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Supports PDF, DOCX, DOC, and TXT files up to 20MB
            </p>
            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Upload className="mr-2 h-4 w-4" />
              Choose Files
            </Button>
          </motion.div>
        </CardContent>
      </Card>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.doc,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 space-y-3"
          >
            {files.map((fileItem) => (
              <motion.div
                key={fileItem.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="text-2xl">{getFileIcon(fileItem.file)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {fileItem.file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatFileSize(fileItem.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {fileItem.status === 'processing' && (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          Processing...
                        </span>
                      </div>
                    )}

                    {fileItem.status === 'pending' && fileItem.processedDocument && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPreviewFile(fileItem)}
                          className="text-xs"
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => fileItem.error ? null : uploadFile(fileItem)}
                          disabled={!!fileItem.error}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Upload
                        </Button>
                      </>
                    )}

                    {fileItem.status === 'pending' && !fileItem.processedDocument && !fileItem.error && (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          Processing...
                        </span>
                      </div>
                    )}

                    {fileItem.status === 'uploading' && (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          {fileItem.progress}%
                        </span>
                      </div>
                    )}

                    {fileItem.status === 'success' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPreviewFile(fileItem)}
                          className="text-xs"
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          Preview
                        </Button>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </>
                    )}

                    {fileItem.status === 'error' && (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFile(fileItem.id)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Progress Bar */}
                {fileItem.status === 'uploading' && (
                  <div className="mt-3">
                    <div className="bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                      <motion.div
                        className="bg-blue-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${fileItem.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {fileItem.status === 'error' && fileItem.error && (
                  <div className="mt-2 text-xs text-red-600 dark:text-red-400">
                    {fileItem.error}
                  </div>
                )}

                {/* Processing Message */}
                {fileItem.status === 'processing' && (
                  <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                    🔄 Extracting text from document...
                  </div>
                )}

                {/* Ready Message */}
                {fileItem.status === 'pending' && fileItem.processedDocument && (
                  <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                    ✅ Document processed! {fileItem.processedDocument.metadata.wordCount} words extracted. Ready to upload.
                  </div>
                )}

                {/* Success Message */}
                {fileItem.status === 'success' && fileItem.result && (
                  <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                    ✅ Upload successful! Chatbot ID: {fileItem.result.chatbotId}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview Modal */}
      <AnimatePresence>
        {previewFile && previewFile.processedDocument && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setPreviewFile(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-lg max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {previewFile.file.name}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
                <FilePreview 
                  document={previewFile.processedDocument} 
                  className="p-4"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}