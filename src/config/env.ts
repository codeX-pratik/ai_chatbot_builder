// Environment variable validation and configuration

import { REQUIRED_ENV_VARS } from './constants';

/**
 * Validates that all required environment variables are present
 * Throws an error if any required variables are missing
 */
export function validateEnvironment(): void {
  const missing: string[] = [];

  REQUIRED_ENV_VARS.forEach((varName) => {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env.local file and ensure all required variables are set.'
    );
  }
}

/**
 * Environment configuration object with type safety
 */
export const env = {
  // App configuration
  NODE_ENV: process.env.NODE_ENV as 'development' | 'production' | 'test',
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  
  // Clerk authentication
  clerk: {
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!,
    secretKey: process.env.CLERK_SECRET_KEY!,
    signInUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || '/sign-in',
    signUpUrl: process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || '/sign-up',
    afterSignInUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL || '/dashboard',
    afterSignUpUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL || '/dashboard',
  },
  
  // Supabase configuration
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  },
  
  // AI configuration
  ai: {
    apiKey: process.env.AI_API_KEY!,
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    organizationId: process.env.AI_ORGANIZATION_ID,
  },
  
  // File upload configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '20971520'),
    allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
    ],
  },
  
  // Rate limiting (optional)
  redis: {
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  },
  
  // Analytics (optional)
  analytics: {
    id: process.env.NEXT_PUBLIC_ANALYTICS_ID,
  },
  
  // Monitoring (optional)
  sentry: {
    dsn: process.env.SENTRY_DSN,
  },
} as const;

/**
 * Check if we're in development mode
 */
export const isDevelopment = env.NODE_ENV === 'development';

/**
 * Check if we're in production mode
 */
export const isProduction = env.NODE_ENV === 'production';

/**
 * Check if we're in test mode
 */
export const isTest = env.NODE_ENV === 'test';

/**
 * Get the base URL for the application
 */
export const getBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    // Browser should use relative URL
    return '';
  }
  
  if (env.APP_URL) {
    // Use configured URL
    return env.APP_URL;
  }
  
  // Fallback for development
  return 'http://localhost:3000';
};

/**
 * Validate environment on module load (server-side only)
 */
if (typeof window === 'undefined') {
  try {
    validateEnvironment();
  } catch (error) {
    console.error('Environment validation failed:', error);
    if (isProduction) {
      process.exit(1);
    }
  }
}