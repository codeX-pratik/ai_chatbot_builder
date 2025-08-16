# 🤖 ChatBot Builder

Transform your documents into intelligent AI chatbots in minutes! Upload PDFs, Word docs, or text files and create interactive chatbots that can answer questions about your content.

## ⚡ Quick Start

**Get up and running in 3 simple steps:**

1. **Setup database**: `npm run setup`
2. **Start server**: `npm run dev`
3. **Open app**: [http://localhost:3000](http://localhost:3000)

👉 **Need help?** See our [complete documentation](./docs/README.md)

## 🎯 Features

- ✅ **AI-Powered Chatbots** - Create intelligent bots from your documents
- ✅ **Multiple File Types** - Support for PDF, DOCX, DOC, and TXT files
- ✅ **Vector Search** - Advanced AI search through your content
- ✅ **User Authentication** - Secure login with Clerk
- ✅ **Embeddable Widgets** - Share your chatbots anywhere
- ✅ **Real-time Chat** - Instant responses from your AI bots
- ✅ **Document Processing** - Automatic text extraction and chunking

## 📁 Project Structure

```
chatbot-builder/
├── 📄 README.md                           # Complete project overview & documentation
├── 📄 package.json                        # Dependencies & scripts
├── 📄 database-setup.sql                  # Complete database setup (single file)
├── 📄 .env.local.example                  # Environment variables template
├── ⚙️  Configuration files...              # TypeScript, Next.js, ESLint, etc.
│
├── 📁 src/                                # 🎯 Application Source Code
│   ├── 📁 app/                            # Next.js App Router
│   │   ├── 📁 api/                        # API endpoints
│   │   │   ├── 📁 upload/                 # File upload API
│   │   │   ├── 📁 chat/[chatbotId]/       # Chat API with streaming
│   │   │   ├── 📁 chatbots/               # Chatbot management
│   │   │   ├── 📁 documents/              # Document operations
│   │   │   └── 📁 activities/             # Activity tracking
│   │   ├── 📁 dashboard/                  # User dashboard pages
│   │   ├── 📁 embed/[id]/                 # Embeddable chatbot interface
│   │   ├── 📁 upload/                     # File upload interface
│   │   └── 📁 sign-in/ & sign-up/         # Authentication pages
│   │
│   ├── 📁 components/                     # React Components
│   │   ├── 📁 ui/                         # ShadCN UI components
│   │   ├── 📁 landing/                    # Landing page components
│   │   ├── 📁 dashboard/                  # Dashboard components
│   │   ├── 📁 chat/                       # Chat interface components
│   │   ├── 📁 upload/                     # File upload components
│   │   └── 📁 navigation/                 # Navigation components
│   │
│   ├── 📁 lib/                            # Core Libraries
│   │   ├── 📁 clients/                    # External Service Clients
│   │   │   ├── 📄 supabase.ts             # Database client
│   │   │   └── 📄 openai.ts               # AI client
│   │   ├── 📁 services/                   # Business Logic Services
│   │   │   ├── 📄 ai-service.ts           # AI chat and completions
│   │   │   ├── 📄 vector-service.ts       # Vector search and embeddings
│   │   │   └── 📄 document-service.ts     # Document processing
│   │   ├── 📁 database/                   # Data Access Layer
│   │   │   ├── 📄 users.ts                # User operations
│   │   │   ├── 📄 chatbots.ts             # Chatbot operations
│   │   │   ├── 📄 documents.ts            # Document operations
│   │   │   ├── 📄 messages.ts             # Message operations
│   │   │   └── 📄 activities.ts           # Activity tracking
│   │   └── 📄 utils.ts                    # Utility functions
│   │
│   ├── 📁 types/                          # TypeScript Definitions
│   │   └── 📄 index.ts                    # Global type definitions
│   │
│   ├── 📁 config/                         # Configuration
│   │   ├── 📄 constants.ts                # Application constants
│   │   └── 📄 env.ts                      # Environment validation
│   │
│   └── 📁 hooks/                          # Custom React Hooks
│       └── 📄 use-smooth-scroll.ts        # Smooth scrolling hook
│
├── 📁 docs/                               # Documentation
│   └── 📁 getting-started/                # Getting started guides
│       ├── 📄 QUICK_START.md              # 5-minute setup guide
│       ├── 📄 INSTALLATION.md             # Detailed installation
│       └── 📄 ENVIRONMENT.md              # Environment configuration
│

│
├── 📁 scripts/                            # Automation Scripts
│   ├── 📄 setup.js                        # Database setup automation
│   └── 📄 setup-vector-functions.js       # Vector functions setup
│
├── 📁 public/                             # Static Assets
│   ├── 📄 *.svg                           # Icons and graphics
    └── 📄 favicon.ico                     # App favicon
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes, Supabase PostgreSQL
- **Database**: PostgreSQL with pgvector for vector search
- **Authentication**: Clerk for secure user management
- **AI**: Google Gemini 1.5 Flash for chat completions with OpenAI embeddings
- **File Processing**: PDF.js, Mammoth.js for document parsing
- **Deployment**: Vercel-ready with Edge Runtime

## 🚀 Development

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.local.example .env.local
# Add your API keys to .env.local

# Setup database
npm run setup

# Start development server
npm run dev

# Build for production
npm run build
```

## 📋 Requirements

- **Node.js 18+** - JavaScript runtime
- **Supabase account** - Database and storage (free tier available)
- **Clerk account** - Authentication service (free tier available)
- **Google Gemini API key** - AI chat functionality (generous free tier)
- **OpenAI API key** - Embeddings for vector search (pay-per-use)

## 📚 Documentation

### 🚀 Quick Start

- **[5-Minute Setup](./docs/getting-started/QUICK_START.md)** - Get running immediately
- **[Installation Guide](./docs/getting-started/INSTALLATION.md)** - Detailed setup instructions
- **[Environment Configuration](./docs/getting-started/ENVIRONMENT.md)** - Complete configuration guide

### 📖 Complete Documentation

- **[📁 Documentation Hub](./docs/README.md)** - **All documentation centralized here**

## � Dervelopment Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run setup        # Setup database
npm run setup:vectors # Setup vector functions
```

## 📋 Environment Variables

```env
# Authentication (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Database (Supabase)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# AI (OpenAI)
AI_API_KEY=sk-...
AI_MODEL=gpt-4o-mini

# File Upload
MAX_FILE_SIZE=20971520
ALLOWED_FILE_TYPES=application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain
```

## 🎉 What You'll Build

After setup, you'll have a complete chatbot builder that can:

- ✅ Process and understand your documents using advanced AI
- ✅ Create intelligent chatbots that answer questions about your content
- ✅ Generate embeddable iframe widgets for any website
- ✅ Handle user authentication and data security
- ✅ Scale to handle multiple users and documents
- ✅ Provide real-time streaming chat responses
- ✅ Track usage analytics and conversation history

## 🚀 Key Features

### Document Processing

- **Multi-format support**: PDF, DOCX, DOC, TXT files
- **Intelligent text extraction**: Advanced parsing with fallbacks
- **Smart chunking**: Semantic text segmentation for optimal AI responses
- **OCR capability**: Handle scanned documents and images

### AI-Powered Chat

- **RAG (Retrieval-Augmented Generation)**: Context-aware responses
- **Vector similarity search**: Find relevant document sections
- **Streaming responses**: Real-time chat experience
- **Conversation memory**: Maintain context across messages

### User Experience

- **Professional UI**: Clean, responsive design with dark/light themes
- **Drag & drop uploads**: Intuitive file upload interface
- **Real-time feedback**: Processing status and progress indicators
- **Mobile-friendly**: Optimized for all device sizes

### Integration & Deployment

- **Embeddable widgets**: Copy-paste iframe codes
- **Public/private chatbots**: Control access to your bots
- **API access**: Full REST API for custom integrations
- **Production-ready**: Optimized for Vercel deployment

## 🎯 Organization & Architecture

This project follows **enterprise-level organization patterns** with:

### ✅ **Professional Structure**

- **Layered Architecture**: Clear separation between presentation, business logic, and data layers
- **Domain-Driven Design**: Features organized by business domains
- **Clean Code Principles**: Single responsibility, proper naming, logical grouping
- **Scalable Structure**: Easy to extend and maintain
- **TypeScript Best Practices**: Centralized types, proper configuration

### 🏗️ **Key Architecture Layers**

- **`src/app/`** - Next.js App Router with API routes and pages
- **`src/components/`** - React components organized by feature
- **`src/lib/clients/`** - External service connections (Supabase, OpenAI)
- **`src/lib/services/`** - Business logic layer (AI, vector search, document processing)
- **`src/lib/database/`** - Data access layer with type-safe operations
- **`src/types/`** - Centralized TypeScript definitions
- **`src/config/`** - Configuration and environment management

### 📊 **Benefits of This Organization**

- **Easy Navigation**: Logical file and folder hierarchy
- **Maintainable Code**: Clear separation of concerns
- **Type Safety**: Comprehensive TypeScript coverage
- **Scalable**: Structure supports growth and team collaboration
- **Professional**: Follows industry best practices

### 🎉 **Organization Complete!**

This project has been **professionally reorganized** while preserving all functionality:

- ✅ **Clean Structure**: Industry-standard file organization
- ✅ **Type Safety**: Complete TypeScript definitions
- ✅ **Documentation**: Comprehensive guides and references
- ✅ **Maintainability**: Logical separation of concerns
- ✅ **Scalability**: Structure supports future growth
- ✅ **Production Ready**: Optimized for deployment

**Ready to build intelligent chatbots from your documents?** 🤖✨

👉 **[Start with our Quick Start Guide](./docs/getting-started/QUICK_START.md)**
