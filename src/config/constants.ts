// Application constants and configuration

export const APP_CONFIG = {
  name: 'ChatBot Builder',
  description: 'Transform documents into intelligent AI chatbots',
  version: '1.0.0',
  author: 'ChatBot Builder Team',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
} as const;

export const FILE_UPLOAD = {
  maxSize: parseInt(process.env.MAX_FILE_SIZE || '20971520'), // 20MB default
  allowedTypes: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/msword', // .doc
    'text/plain', // .txt
  ],
  allowedExtensions: ['.pdf', '.docx', '.doc', '.txt'],
} as const;

// AI Configuration for Gemini
export const AI_CONFIG = {
  model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  maxTokens: 1000, // Gemini can handle good token counts
  temperature: 0.7,
  embeddingModel: 'text-embedding-004', // Google's latest embedding model
  embeddingDimensions: 768, // text-embedding-004 uses 768 dimensions
  provider: 'gemini',
} as const;

export const CHAT_CONFIG = {
  maxMessagesPerSession: 100,
  sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
  streamingEnabled: true,
  maxResponseTime: 30000, // 30 seconds
} as const;

export const DATABASE_CONFIG = {
  vectorSimilarityThreshold: 0.7,
  maxVectorSearchResults: 5,
  chunkSize: 1000,
  chunkOverlap: 200,
} as const;

export const RATE_LIMITS = {
  upload: {
    requests: 10,
    window: 60 * 60 * 1000, // 1 hour
  },
  chat: {
    requests: 100,
    window: 60 * 60 * 1000, // 1 hour
  },
  api: {
    requests: 1000,
    window: 60 * 60 * 1000, // 1 hour
  },
} as const;

export const UI_CONFIG = {
  defaultTheme: 'system' as const,
  animations: {
    duration: 200,
    easing: 'ease-in-out',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
} as const;

export const EMBED_CONFIG = {
  defaultWidth: 400,
  defaultHeight: 600,
  minWidth: 300,
  minHeight: 400,
  maxWidth: 800,
  maxHeight: 1000,
} as const;

export const ERROR_CODES = {
  // Authentication errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  
  // File upload errors
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  
  // Processing errors
  PROCESSING_FAILED: 'PROCESSING_FAILED',
  EXTRACTION_FAILED: 'EXTRACTION_FAILED',
  EMBEDDING_FAILED: 'EMBEDDING_FAILED',
  
  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  
  // AI errors
  AI_API_ERROR: 'AI_API_ERROR',
  AI_TIMEOUT: 'AI_TIMEOUT',
  AI_QUOTA_EXCEEDED: 'AI_QUOTA_EXCEEDED',
  
  // Rate limiting
  RATE_LIMITED: 'RATE_LIMITED',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  
  // General errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Document uploaded successfully',
  CHATBOT_CREATED: 'Chatbot created successfully',
  CHATBOT_UPDATED: 'Chatbot updated successfully',
  CHATBOT_DELETED: 'Chatbot deleted successfully',
  DOCUMENT_PROCESSED: 'Document processed successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
} as const;

export const NAVIGATION_ITEMS = [
  { name: 'Features', href: '#features' },
  { name: 'How it Works', href: '#how-it-works' },
  { name: 'Upload', href: '/upload' },
  { name: 'Documentation', href: '#docs' },
] as const;

export const SOCIAL_LINKS = {
  github: 'https://github.com/your-username/chatbot-builder',
  twitter: 'https://twitter.com/chatbotbuilder',
  discord: 'https://discord.gg/chatbotbuilder',
  docs: '/docs',
} as const;

// Environment validation
export const REQUIRED_ENV_VARS = [
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'CLERK_SECRET_KEY',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'GEMINI_API_KEY',
] as const;

export const OPTIONAL_ENV_VARS = [
  'GEMINI_MODEL',
  'MAX_FILE_SIZE',
  'ALLOWED_FILE_TYPES',
  'NEXT_PUBLIC_APP_URL',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
] as const;