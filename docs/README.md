# 📚 ChatBot Builder Documentation

Welcome to the complete documentation for ChatBot Builder - a full-stack application that transforms documents into intelligent AI chatbots.

## 📖 Documentation Index

### 🚀 Getting Started
- **[Quick Start Guide](./getting-started/QUICK_START.md)** - Get running in 5 minutes
- **[Installation Guide](./getting-started/INSTALLATION.md)** - Detailed setup instructions
- **[Environment Setup](./getting-started/ENVIRONMENT.md)** - Configuration guide

### 🏗️ Architecture & Design
- **[System Architecture](#system-architecture)** - High-level system design
- **[Database Schema](#database-schema)** - Complete database structure
- **[API Design](#api-design)** - API architecture and patterns
- **[Component Architecture](#component-architecture)** - React component structure
- **[Service Layer](#service-layer)** - Business logic organization

### 📋 API Reference
- **[API Overview](#api-overview)** - API introduction and concepts
- **[Authentication](#authentication)** - Auth endpoints and flows
- **[File Upload](#file-upload)** - Document upload API
- **[Chat API](#chat-api)** - Chatbot interaction endpoints
- **[Management API](#management-api)** - Chatbot and document management
- **[Vector Search](#vector-search)** - Semantic search endpoints

### 🔧 Development
- **[Development Guide](#development-guide)** - Local development setup
- **[Code Organization](#code-organization)** - File structure and patterns
- **[TypeScript Guide](#typescript-guide)** - Type definitions and usage
- **[Testing Guide](#testing-guide)** - Testing strategies and tools
- **[Contributing](#contributing)** - Contribution guidelines

### 🚀 Deployment
- **[Deployment Guide](#deployment-guide)** - Production deployment
- **[Environment Variables](#environment-variables)** - Configuration reference
- **[Performance Optimization](#performance-optimization)** - Speed and efficiency
- **[Monitoring](#monitoring)** - Production monitoring
- **[Scaling](#scaling)** - Horizontal and vertical scaling

### 🆘 Support
- **[Troubleshooting](#troubleshooting)** - Common issues and solutions
- **[FAQ](#faq)** - Frequently asked questions
- **[Best Practices](#best-practices)** - Development recommendations
- **[Security](#security)** - Security considerations

## 🎯 What is ChatBot Builder?

ChatBot Builder is a modern web application that allows users to:

- **Upload Documents**: Support for PDF, DOCX, DOC, and TXT files
- **Generate AI Chatbots**: Automatic chatbot creation from document content
- **Embed Anywhere**: Get iframe codes to embed chatbots on any website
- **Intelligent Responses**: RAG-powered AI that understands document context
- **User Management**: Secure authentication and user dashboards

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes, Supabase PostgreSQL
- **Authentication**: Clerk
- **AI**: OpenAI GPT-4o-mini with embeddings
- **Vector Search**: pgvector for semantic search
- **Storage**: Supabase Storage
- **Deployment**: Vercel-ready

## 🚀 Quick Start

1. **Clone and install**:
   ```bash
   git clone <repository>
   cd chatbot-builder
   npm install
   ```

2. **Setup environment**:
   ```bash
   cp .env.local.example .env.local
   # Add your API keys
   ```

3. **Setup database**:
   ```bash
   npm run setup
   ```

4. **Start development**:
   ```bash
   npm run dev
   ```

5. **Open app**: [http://localhost:3000](http://localhost:3000)

## 📁 Complete Project Structure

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
├── 📁 docs/                               # 📚 Complete Documentation
│   ├── 📄 README.md                       # Documentation hub (this file)
│   └── 📁 getting-started/                # Getting started guides
│       ├── 📄 QUICK_START.md              # 5-minute setup guide
│       ├── 📄 INSTALLATION.md             # Detailed installation
│       └── 📄 ENVIRONMENT.md              # Environment configuration
│
├── 📁 scripts/                            # 🤖 Automation Scripts
│   ├── 📄 setup.js                        # Database setup automation
│   └── 📄 setup-vector-functions.js       # Vector functions setup
│
├── 📁 public/                             # 🌐 Static Assets
│   ├── 📄 *.svg                           # Icons and graphics
│   └── 📄 favicon.ico                     # App favicon
│
└── 📁 .kiro/                              # 🤖 Kiro AI Assistant
    └── 📁 specs/                          # Project specifications
```

## 🏗️ Architecture Overview

### **Professional Layered Architecture**

This project follows enterprise-level organization patterns with clear separation of concerns:

#### **🎯 Presentation Layer** (`src/app/` & `src/components/`)
- **Next.js App Router**: Modern routing with server components
- **React Components**: Modular, reusable UI components
- **TypeScript**: Full type safety across the application
- **TailwindCSS**: Utility-first styling with consistent design

#### **🔧 Business Logic Layer** (`src/lib/services/`)
- **AI Service**: OpenAI integration for chat completions
- **Vector Service**: Embedding generation and similarity search
- **Document Service**: File processing and text extraction
- **Clean Architecture**: Single responsibility principle

#### **💾 Data Access Layer** (`src/lib/database/`)
- **Type-Safe Operations**: Supabase client with TypeScript
- **Domain Models**: User, Chatbot, Document, Message entities
- **Repository Pattern**: Abstracted database operations
- **Vector Storage**: pgvector for semantic search

#### **🌐 External Services** (`src/lib/clients/`)
- **Supabase Client**: Database and storage operations
- **OpenAI Client**: AI completions and embeddings
- **Clerk Integration**: Authentication and user management

## 🎉 Features

### ✅ Core Features
- **Document Upload & Processing**: Multi-format support with intelligent text extraction
- **AI-Powered Chatbots**: RAG-based responses using vector similarity search
- **User Authentication**: Secure login with Clerk integration
- **Embeddable Widgets**: Iframe codes for website integration
- **Real-time Chat**: Streaming responses for natural conversations
- **Dashboard Management**: User-friendly chatbot management interface

### 🚧 Advanced Features
- **Analytics & Insights**: Usage tracking and conversation analytics
- **Custom Styling**: Customizable chatbot appearance
- **Multi-language Support**: International document processing
- **API Access**: Full REST API for integrations
- **Webhook Support**: Real-time event notifications

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./getting-started/CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Browse this documentation
- **Issues**: Report bugs on GitHub
- **Discussions**: Join community discussions

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   External      │
│   (Next.js)     │    │   (API Routes)  │    │   Services      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • React 19      │◄──►│ • Next.js API   │◄──►│ • Supabase DB   │
│ • TypeScript    │    │ • Server Actions│    │ • OpenAI API    │
│ • TailwindCSS   │    │ • Streaming     │    │ • Clerk Auth    │
│ • ShadCN UI     │    │ • File Upload   │    │ • Vector Store  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow Architecture

```
User Upload → Document Processing → Vector Embeddings → Database Storage
     ↓              ↓                    ↓                  ↓
File Input → Text Extraction → OpenAI Embeddings → Supabase pgvector
     ↓              ↓                    ↓                  ↓
Chat Query → Vector Search → Context Retrieval → AI Response
```

### Component Hierarchy

```
App Router (src/app/)
├── Landing Page (/)
├── Authentication (/sign-in, /sign-up)
├── Dashboard (/dashboard)
│   ├── Chatbot List
│   ├── Upload Interface
│   └── Activity Feed
├── Chat Interface (/embed/[id])
└── API Routes (/api/)
    ├── Upload Endpoint
    ├── Chat Streaming
    ├── Chatbot Management
    └── Document Operations
```

## 💾 Database Schema

### Core Tables

```sql
-- Users table (managed by Clerk)
users (
  id: uuid PRIMARY KEY,
  clerk_id: text UNIQUE,
  email: text,
  created_at: timestamp,
  updated_at: timestamp
)

-- Chatbots table
chatbots (
  id: uuid PRIMARY KEY,
  user_id: uuid REFERENCES users(id),
  name: text NOT NULL,
  description: text,
  is_public: boolean DEFAULT false,
  created_at: timestamp,
  updated_at: timestamp
)

-- Documents table
documents (
  id: uuid PRIMARY KEY,
  chatbot_id: uuid REFERENCES chatbots(id),
  filename: text NOT NULL,
  file_size: integer,
  file_type: text,
  content: text,
  processed_at: timestamp,
  created_at: timestamp
)

-- Document chunks with vector embeddings
document_chunks (
  id: uuid PRIMARY KEY,
  document_id: uuid REFERENCES documents(id),
  content: text NOT NULL,
  embedding: vector(1536), -- OpenAI embedding dimension
  chunk_index: integer,
  created_at: timestamp
)

-- Chat messages
messages (
  id: uuid PRIMARY KEY,
  chatbot_id: uuid REFERENCES chatbots(id),
  content: text NOT NULL,
  role: text CHECK (role IN ('user', 'assistant')),
  session_id: text,
  created_at: timestamp
)

-- User activities
activities (
  id: uuid PRIMARY KEY,
  user_id: uuid REFERENCES users(id),
  action: text NOT NULL,
  details: jsonb,
  created_at: timestamp
)
```

### Vector Search Setup

```sql
-- Enable vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create vector similarity search function
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(1536),
  chatbot_id_param uuid,
  match_threshold float DEFAULT 0.78,
  match_count int DEFAULT 10
)
RETURNS TABLE (
  id uuid,
  content text,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM document_chunks dc
  JOIN documents d ON dc.document_id = d.id
  WHERE d.chatbot_id = chatbot_id_param
    AND 1 - (dc.embedding <=> query_embedding) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

## 🔌 API Design

### RESTful Endpoints

```typescript
// Authentication (handled by Clerk)
POST /api/auth/webhook          // Clerk webhook for user sync

// File Upload
POST /api/upload                // Upload and process documents
GET  /api/upload/status/:id     // Check processing status

// Chatbot Management
GET    /api/chatbots            // List user's chatbots
POST   /api/chatbots            // Create new chatbot
GET    /api/chatbots/:id        // Get chatbot details
PUT    /api/chatbots/:id        // Update chatbot
DELETE /api/chatbots/:id        // Delete chatbot

// Document Management
GET    /api/documents           // List documents
GET    /api/documents/:id       // Get document details
DELETE /api/documents/:id       // Delete document

// Chat Interface
POST /api/chat/:chatbotId       // Send message (streaming response)
GET  /api/chat/:chatbotId/history // Get chat history

// Analytics
GET /api/activities             // User activity feed
GET /api/analytics/:chatbotId   // Chatbot usage analytics
```

### Streaming Chat API

```typescript
// Chat endpoint with streaming response
export async function POST(
  request: Request,
  { params }: { params: { chatbotId: string } }
) {
  const { message } = await request.json();
  
  // Vector search for relevant context
  const context = await vectorSearch(message, params.chatbotId);
  
  // Stream AI response
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: `Context: ${context}` },
      { role: 'user', content: message }
    ],
    stream: true
  });
  
  return new Response(stream);
}
```

## 🧩 Component Architecture

### Component Organization

```
src/components/
├── ui/                    # Base UI components (ShadCN)
│   ├── button.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   └── ...
├── landing/               # Landing page components
│   ├── hero-section.tsx
│   ├── features-section.tsx
│   └── cta-section.tsx
├── dashboard/             # Dashboard components
│   ├── chatbot-list.tsx
│   ├── upload-area.tsx
│   ├── activity-feed.tsx
│   └── stats-cards.tsx
├── chat/                  # Chat interface components
│   ├── chat-interface.tsx
│   ├── message-list.tsx
│   ├── message-input.tsx
│   └── typing-indicator.tsx
├── upload/                # File upload components
│   ├── file-dropzone.tsx
│   ├── upload-progress.tsx
│   └── file-preview.tsx
└── navigation/            # Navigation components
    ├── navbar.tsx
    ├── sidebar.tsx
    └── breadcrumbs.tsx
```

### Component Patterns

```typescript
// Example: Reusable component with TypeScript
interface ChatInterfaceProps {
  chatbotId: string;
  isPublic?: boolean;
  className?: string;
}

export function ChatInterface({ 
  chatbotId, 
  isPublic = false, 
  className 
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Component logic...
  
  return (
    <div className={cn("chat-interface", className)}>
      <MessageList messages={messages} />
      <MessageInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
```

## ⚙️ Service Layer

### Business Logic Services

```typescript
// AI Service - OpenAI integration
export class AIService {
  async generateResponse(message: string, context: string): Promise<string> {
    // AI completion logic
  }
  
  async generateEmbedding(text: string): Promise<number[]> {
    // Embedding generation
  }
}

// Vector Service - Semantic search
export class VectorService {
  async searchSimilar(
    query: string, 
    chatbotId: string
  ): Promise<DocumentChunk[]> {
    // Vector similarity search
  }
  
  async storeEmbeddings(chunks: TextChunk[]): Promise<void> {
    // Store document embeddings
  }
}

// Document Service - File processing
export class DocumentService {
  async processDocument(file: File): Promise<ProcessedDocument> {
    // Extract text, create chunks, generate embeddings
  }
  
  async extractText(file: File): Promise<string> {
    // Handle PDF, DOCX, DOC, TXT files
  }
}
```

## 🔧 Development Guide

### Local Development Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd chatbot-builder

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.local.example .env.local
# Add your API keys

# 4. Setup database
npm run setup

# 5. Start development
npm run dev
```

### Development Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "setup": "node scripts/setup.js",
    "setup:vectors": "node scripts/setup-vector-functions.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

### Code Organization Principles

1. **Separation of Concerns**: Clear boundaries between layers
2. **Single Responsibility**: Each module has one purpose
3. **Dependency Injection**: Services are injected, not imported
4. **Type Safety**: Full TypeScript coverage
5. **Consistent Naming**: Clear, descriptive names
6. **Modular Architecture**: Easy to test and maintain

## 📊 Performance Optimization

### Frontend Optimization

- **Next.js App Router**: Server components for better performance
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component
- **Streaming**: Server-side streaming for chat responses
- **Caching**: Aggressive caching strategies

### Backend Optimization

- **Vector Indexing**: Optimized pgvector indexes
- **Connection Pooling**: Supabase connection management
- **Streaming Responses**: Real-time chat streaming
- **Batch Processing**: Efficient document processing
- **Edge Runtime**: Fast API responses

### Database Optimization

```sql
-- Vector similarity index
CREATE INDEX ON document_chunks 
USING ivfflat (embedding vector_cosine_ops) 
WITH (lists = 100);

-- Query optimization indexes
CREATE INDEX idx_documents_chatbot_id ON documents(chatbot_id);
CREATE INDEX idx_messages_chatbot_id ON messages(chatbot_id);
CREATE INDEX idx_activities_user_id ON activities(user_id);
```

## 🔒 Security

### Authentication & Authorization

- **Clerk Integration**: Secure user authentication
- **Row Level Security**: Database-level access control
- **API Route Protection**: Middleware-based auth
- **CSRF Protection**: Built-in Next.js protection

### Data Security

- **Environment Variables**: Secure API key management
- **Input Validation**: Zod schema validation
- **File Upload Security**: Type and size validation
- **SQL Injection Prevention**: Parameterized queries

### Production Security

```typescript
// Example: API route protection
export async function GET(request: Request) {
  const { userId } = auth();
  
  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  // Protected route logic...
}
```

## 🚀 Deployment

### Vercel Deployment

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy
vercel

# 3. Set environment variables
vercel env add CLERK_SECRET_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add AI_API_KEY
```

### Environment Configuration

```env
# Production environment variables
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
VERCEL_URL=your-app.vercel.app

# Production API keys
CLERK_SECRET_KEY=sk_live_...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
AI_API_KEY=sk-...
```

## 📈 Scaling Considerations

### Horizontal Scaling

- **Stateless Architecture**: No server-side sessions
- **Database Scaling**: Supabase auto-scaling
- **CDN Integration**: Vercel Edge Network
- **API Rate Limiting**: Prevent abuse

### Vertical Scaling

- **Vector Database**: Optimized for large datasets
- **Streaming Responses**: Handle concurrent users
- **Background Processing**: Queue-based document processing
- **Caching Layers**: Redis for session management

**Ready to build intelligent chatbots from your documents!** 🤖✨