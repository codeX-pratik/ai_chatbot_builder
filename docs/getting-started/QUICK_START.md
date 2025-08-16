# ⚡ Quick Start Guide

Get your ChatBot Builder up and running in just 5 minutes!

## 🎯 Prerequisites

Before you begin, make sure you have:

- **Node.js 18+** installed
- **Git** for cloning the repository
- **Supabase account** (free tier available)
- **Clerk account** (free tier available)
- **OpenAI API key** (for AI functionality)

## 🚀 Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repository-url>
cd chatbot-builder

# Install dependencies
npm install
```

## ⚙️ Step 2: Environment Setup

1. **Copy environment template**:
   ```bash
   cp .env.local.example .env.local
   ```

2. **Add your API keys** to `.env.local`:
   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   CLERK_SECRET_KEY=sk_test_your_key_here
   
   # Supabase Database
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   
   # OpenAI API
   AI_API_KEY=sk-your_openai_api_key_here
   AI_MODEL=gpt-4o-mini
   ```

## 🗄️ Step 3: Database Setup

Run the automated setup script:

```bash
npm run setup
```

This will:
- ✅ Test your database connection
- ✅ Create all required tables
- ✅ Set up vector search capabilities
- ✅ Configure security policies
- ✅ Create storage buckets

## 🎉 Step 4: Start Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ✅ Step 5: Test Your Setup

1. **Visit the app**: Go to `http://localhost:3000`
2. **Sign up**: Create a new account
3. **Upload a document**: Try uploading a PDF or text file
4. **Chat with your bot**: Test the AI responses
5. **Get embed code**: Copy the iframe code for your chatbot

## 🎯 What You'll See

### Landing Page
- Professional marketing site
- Feature explanations
- Sign-up call-to-action

### Dashboard
- Your chatbots list
- Upload new documents
- Recent activity feed

### Chat Interface
- Real-time AI responses
- Document-based knowledge
- Conversation history

### Embed Code
- Ready-to-use iframe snippets
- Customizable dimensions
- Public chatbot access

## 🆘 Troubleshooting

### Common Issues

**"Database connection failed"**
- Check your Supabase URL and keys
- Ensure your Supabase project is active
- Verify you have the service role key (not just anon key)

**"Authentication not working"**
- Verify your Clerk keys are correct
- Check that your domain is added to Clerk settings
- Ensure environment variables are loaded

**"File upload fails"**
- Check file size (max 20MB)
- Verify file type (PDF, DOCX, DOC, TXT only)
- Ensure Supabase storage is configured

**"AI responses not working"**
- Verify your OpenAI API key
- Check you have credits in your OpenAI account
- Ensure the AI_MODEL is set correctly

### Getting Help

1. **Check the logs**: Look at your terminal for error messages
2. **Verify environment**: Run `npm run setup` again
3. **Check documentation**: Browse the [full documentation](../README.md)
4. **Report issues**: Create a GitHub issue if problems persist

## 🎉 Success!

If everything is working, you should now have:

- ✅ A running ChatBot Builder application
- ✅ User authentication with Clerk
- ✅ Database with vector search capabilities
- ✅ File upload and processing
- ✅ AI-powered chatbot responses
- ✅ Embeddable chatbot widgets

## 🚀 Next Steps

Now that you're up and running:

1. **Explore Features**: Try uploading different document types
2. **Customize Settings**: Adjust chatbot configurations
3. **Test Embedding**: Try the iframe code on a test website
4. **Read Documentation**: Learn about advanced features
5. **Deploy to Production**: Follow the deployment guide

**Congratulations! You're ready to build intelligent chatbots from your documents!** 🤖✨

## 🔍 TypeScript Integration

### Global Type Definitions

The project includes comprehensive TypeScript definitions in `src/types/index.ts`:

```typescript
// Core entity types
export interface User {
  id: string;
  clerkId: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Chatbot {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Document {
  id: string;
  chatbotId: string;
  filename: string;
  fileSize: number;
  fileType: string;
  content: string;
  processedAt?: Date;
  createdAt: Date;
}

// API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

// Chat types
export interface Message {
  id: string;
  chatbotId: string;
  content: string;
  role: 'user' | 'assistant';
  sessionId?: string;
  createdAt: Date;
}
```

### Configuration Files

The project includes optimized configuration files:

```json
// tsconfig.json - TypeScript configuration
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## 📚 Learn More

- **[Installation Guide](./INSTALLATION.md)** - Detailed setup instructions
- **[Environment Setup](./ENVIRONMENT.md)** - Configuration details
- **[Documentation Hub](../README.md)** - Complete documentation index