# ⚙️ Environment Configuration Guide

Complete guide to configuring your ChatBot Builder environment variables and external services.

## 📋 Environment Variables Overview

ChatBot Builder requires several environment variables to connect to external services. All variables should be added to your `.env.local` file.

## 🔐 Authentication (Clerk)

### Required Variables

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Setup Instructions

1. **Create Clerk Account**:
   - Go to [Clerk Dashboard](https://dashboard.clerk.com/)
   - Sign up for a free account
   - Create a new application

2. **Get API Keys**:
   - In your Clerk dashboard, go to "API Keys"
   - Copy the "Publishable key" (starts with `pk_test_`)
   - Copy the "Secret key" (starts with `sk_test_`)

3. **Configure Domain**:
   - Go to "Domains" in Clerk dashboard
   - Add `localhost:3000` for development
   - Add your production domain when deploying

### Configuration Options

```env
# Optional: Customize authentication URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/custom-signin
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/custom-signup
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/custom-dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/custom-welcome
```

## 🗄️ Database (Supabase)

### Required Variables

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Setup Instructions

1. **Create Supabase Project**:
   - Go to [Supabase Dashboard](https://supabase.com/dashboard)
   - Sign up for a free account
   - Create a new project
   - Choose a region close to your users

2. **Get API Keys**:
   - Go to Settings → API in your project
   - Copy the "Project URL"
   - Copy the "anon public" key
   - Copy the "service_role" key (keep this secure!)

3. **Enable Required Extensions**:
   - Go to Database → Extensions
   - Enable `vector` extension for AI embeddings
   - Enable `uuid-ossp` for UUID generation

### Database Configuration

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Set up Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbots ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
```

## 🤖 AI Configuration

ChatBot Builder supports both **OpenAI** (cloud) and **Ollama** (local) for AI functionality.

### Option 1: OpenAI (Cloud)

```env
# OpenAI Configuration
AI_API_KEY=sk-your_openai_api_key_here
AI_MODEL=gpt-4o-mini
```

**Setup Instructions:**

1. **Create OpenAI Account**:
   - Go to [OpenAI Platform](https://platform.openai.com/)
   - Sign up and verify your account
   - Add billing information (required for API usage)

2. **Generate API Key**:
   - Go to "API Keys" section
   - Click "Create new secret key"
   - Copy the key (starts with `sk-`)
   - Store it securely (you won't see it again)

**Model Options:**
```env
AI_MODEL=gpt-4o-mini          # Recommended: Fast and cost-effective
AI_MODEL=gpt-4o               # More capable but more expensive
AI_MODEL=gpt-3.5-turbo        # Legacy option
```

### Option 2: Ollama (Local) ⭐ **Great for Testing**

```env
# Ollama Configuration
AI_API_KEY=http://localhost:11434
AI_MODEL=mistral:7b
```

**Setup Instructions:**

1. **Install Ollama**:
   - Go to [Ollama.ai](https://ollama.ai/)
   - Download and install for your OS
   - Start Ollama service

2. **Pull a Model**:
   ```bash
   # Pull Mistral 7B (recommended)
   ollama pull mistral:7b
   
   # Or other models
   ollama pull llama2:7b
   ollama pull codellama:7b
   ```

3. **Verify Installation**:
   ```bash
   # Test Ollama is running
   curl http://localhost:11434/api/tags
   ```

**Available Models:**
```env
AI_MODEL=mistral:7b           # Recommended: Good balance of speed/quality
AI_MODEL=llama2:7b            # Alternative option
AI_MODEL=codellama:7b         # Good for code-related tasks
AI_MODEL=llama2:13b           # More capable but slower
```

**Benefits of Ollama:**
- ✅ **Free**: No API costs
- ✅ **Private**: Runs locally on your machine
- ✅ **Fast**: No network latency
- ✅ **Offline**: Works without internet
- ✅ **Perfect for Testing**: Great for development

### Cost Optimization

```env
# Optional: Control AI behavior for cost optimization
AI_MAX_TOKENS=1000            # Limit response length (OpenAI only)
AI_TEMPERATURE=0.7            # Control creativity (0-1)
AI_TOP_P=1                    # Control diversity (OpenAI only)
```

## 📁 File Upload Configuration

### Required Variables

```env
# File Upload Settings
MAX_FILE_SIZE=20971520        # 20MB in bytes
ALLOWED_FILE_TYPES=application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain
```

### Configuration Options

```env
# Customize file upload limits
MAX_FILE_SIZE=52428800        # 50MB (increase if needed)
MAX_FILES_PER_USER=100        # Limit files per user
MAX_CHATBOTS_PER_USER=50      # Limit chatbots per user

# Supported file types
ALLOWED_FILE_TYPES=application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain,text/markdown
```

### File Processing Settings

```env
# Document processing configuration
CHUNK_SIZE=1000               # Text chunk size for AI processing
CHUNK_OVERLAP=200             # Overlap between chunks
MIN_CHUNK_SIZE=100            # Minimum chunk size
```

## 🌐 Application Configuration

### Optional Variables

```env
# Application Settings
NEXT_PUBLIC_APP_NAME="ChatBot Builder"
NEXT_PUBLIC_APP_DESCRIPTION="Transform documents into AI chatbots"
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Feature Flags
ENABLE_ANALYTICS=true         # Enable usage analytics
ENABLE_FEEDBACK=true          # Enable user feedback
ENABLE_EXPORT=true            # Enable chat export
```

### Development Settings

```env
# Development Configuration
NODE_ENV=development          # Set automatically by Next.js
NEXT_PUBLIC_DEBUG=false       # Enable debug logging
LOG_LEVEL=info                # Logging level (error, warn, info, debug)
```

## 🔒 Security Configuration

### Security Headers

```env
# Security Settings
ENABLE_CSP=true               # Content Security Policy
ENABLE_HSTS=true              # HTTP Strict Transport Security
ENABLE_RATE_LIMITING=true     # API rate limiting
```

### CORS Configuration

```env
# CORS Settings (for production)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
ALLOWED_METHODS=GET,POST,PUT,DELETE
```

## 🚦 Rate Limiting (Optional)

ChatBot Builder includes built-in rate limiting to prevent abuse. It automatically uses the best available option:

### Option 1: Redis (Production Recommended)

```env
# Upstash Redis Configuration
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token
```

**Setup Instructions:**

1. **Create Upstash Account**:
   - Go to [Upstash Console](https://console.upstash.com/)
   - Sign up for a free account
   - Create a new Redis database

2. **Get Connection Details**:
   - Copy the "REST URL"
   - Copy the "REST Token"
   - Add both to your environment variables

**Benefits:**
- ✅ **Persistent**: Rate limits persist across server restarts
- ✅ **Distributed**: Works across multiple server instances
- ✅ **Analytics**: Built-in rate limiting analytics

### Option 2: Memory (Development Default)

If Redis is not configured, the application automatically uses an in-memory rate limiter:

- ✅ **No Setup Required**: Works out of the box
- ✅ **Perfect for Development**: No external dependencies
- ⚠️ **Resets on Restart**: Rate limits reset when server restarts
- ⚠️ **Single Instance**: Only works with one server instance

**Current Status**: Your app is using **Memory (Development)** mode.

## 📊 Analytics & Monitoring

### Optional Analytics

```env
# Analytics Configuration
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
MIXPANEL_TOKEN=your_mixpanel_token
SENTRY_DSN=your_sentry_dsn
```

### Monitoring

```env
# Monitoring Settings
ENABLE_HEALTH_CHECK=true      # Health check endpoint
ENABLE_METRICS=true           # Performance metrics
LOG_REQUESTS=false            # Log all API requests (development only)
```

## 🚀 Production Environment

### Production-Specific Variables

```env
# Production Configuration
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
VERCEL_URL=your-app.vercel.app

# Production Security
CLERK_SECRET_KEY=sk_live_your_live_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_key
AI_API_KEY=sk-your_production_openai_key
```

### Environment Validation

The application automatically validates environment variables on startup:

```typescript
// src/config/env.ts validates all required variables
const requiredEnvVars = [
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'CLERK_SECRET_KEY',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'AI_API_KEY'
];
```

## 🔍 Troubleshooting Environment Issues

### Common Problems

#### "Environment variable not found"
```bash
# Check if .env.local exists
ls -la .env.local

# Verify variable names (no typos)
cat .env.local | grep CLERK
```

#### "Invalid API key format"
- **Clerk keys**: Should start with `pk_test_` or `sk_test_`
- **Supabase URL**: Should be `https://xxx.supabase.co`
- **OpenAI key**: Should start with `sk-`

#### "Database connection failed"
```bash
# Test Supabase connection
curl -H "apikey: YOUR_ANON_KEY" https://your-project.supabase.co/rest/v1/
```

#### "Authentication not working"
- Check Clerk domain settings
- Verify publishable key is public (starts with `pk_`)
- Ensure secret key is server-side only

### Environment Validation Script

Create a validation script to test your environment:

```javascript
// scripts/validate-env.js
const requiredVars = [
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'CLERK_SECRET_KEY',
  'NEXT_PUBLIC_SUPABASE_URL',
  'AI_API_KEY'
];

requiredVars.forEach(varName => {
  if (!process.env[varName]) {
    console.error(`❌ Missing: ${varName}`);
  } else {
    console.log(`✅ Found: ${varName}`);
  }
});
```

## 📋 Environment Checklist

Before starting development, ensure you have:

- ✅ Created `.env.local` file
- ✅ Added all required Clerk variables
- ✅ Added all required Supabase variables
- ✅ Added OpenAI API key
- ✅ Configured file upload settings
- ✅ Tested database connection
- ✅ Verified authentication works
- ✅ Confirmed AI responses work

## 🎉 Environment Setup Complete!

Once all environment variables are configured:

1. **Restart your development server**: `npm run dev`
2. **Test the application**: Visit `http://localhost:3000`
3. **Verify all features**: Upload, chat, authentication
4. **Check logs**: Look for any remaining errors

## 📚 Next Steps

- **[Quick Start Guide](./QUICK_START.md)** - Get running in 5 minutes
- **[Installation Guide](./INSTALLATION.md)** - Detailed setup instructions
- **[Documentation Hub](../README.md)** - Complete documentation index

**Your environment is now configured for ChatBot Builder!** 🤖✨