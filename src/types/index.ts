// Global type definitions for ChatBot Builder

export interface User {
  id: string;
  clerkUserId: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Chatbot {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  embedSettings: EmbedSettings;
  createdAt: string;
  updatedAt: string;
}

export interface EmbedSettings {
  width?: number;
  height?: number;
  theme?: 'light' | 'dark' | 'auto';
  primaryColor?: string;
  borderRadius?: number;
}

export interface Document {
  id: string;
  userId: string;
  chatbotId: string;
  filename: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
  processingStatus: ProcessingStatus;
  createdAt: string;
}

export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Embedding {
  id: string;
  documentId: string;
  chatbotId: string;
  chunkText: string;
  chunkIndex: number;
  embeddingVector: number[];
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface Message {
  id: string;
  chatbotId: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  chatbotId?: string;
  activityType: ActivityType;
  title: string;
  description?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export type ActivityType = 
  | 'chatbot_created'
  | 'chatbot_updated'
  | 'chatbot_deleted'
  | 'document_uploaded'
  | 'document_processed'
  | 'document_failed'
  | 'chat_started'
  | 'chat_ended';

export interface ChatResponse {
  response: string;
  sessionId: string;
  sources: DocumentChunk[];
  metadata: {
    responseTime: number;
    tokensUsed: number;
    model: string;
  };
}

export interface DocumentChunk {
  id: string;
  chunkText: string;
  similarity: number;
  chunkIndex: number;
  documentId: string;
  filename?: string;
}

export interface UploadResponse {
  success: boolean;
  chatbotId: string;
  documentId: string;
  filename: string;
  embedUrl: string;
  embedCode: string;
}

export interface APIError {
  error: string;
  message: string;
  details?: unknown;
  timestamp: string;
}

// API Request/Response types
export interface ChatRequest {
  message: string;
  sessionId?: string;
}

export interface CreateChatbotRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdateChatbotRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
  embedSettings?: Partial<EmbedSettings>;
}

// Component Props types
export interface ChatInterfaceProps {
  chatbotId: string;
  initialMessages?: Message[];
  className?: string;
}

export interface FileUploadProps {
  onUploadComplete?: (response: UploadResponse) => void;
  onUploadError?: (error: string) => void;
  maxFileSize?: number;
  allowedTypes?: string[];
}

// Utility types
export type WithLoading<T> = T & {
  isLoading: boolean;
};

export type WithError<T> = T & {
  error?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
};