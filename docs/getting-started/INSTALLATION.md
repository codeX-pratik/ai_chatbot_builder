# 🔧 Installation Guide

Complete installation instructions for ChatBot Builder development environment.

## 📋 System Requirements

### Minimum Requirements
- **Node.js**: 18.0.0 or higher
- **npm**: 9.0.0 or higher (comes with Node.js)
- **Git**: Latest version
- **Operating System**: Windows 10+, macOS 10.15+, or Linux

### Recommended Requirements
- **Node.js**: 20.0.0 or higher
- **RAM**: 8GB or more
- **Storage**: 2GB free space
- **Internet**: Stable connection for API calls

## 🛠️ Development Tools

### Required Tools
1. **Code Editor**: VS Code (recommended) or your preferred editor
2. **Terminal**: Command line interface
3. **Browser**: Chrome, Firefox, Safari, or Edge (latest versions)

### Recommended VS Code Extensions
```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "ms-vscode.vscode-json",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

## 📦 Installation Steps

### 1. Clone Repository

```bash
# Using HTTPS
git clone https://github.com/your-username/chatbot-builder.git

# Using SSH (if configured)
git clone git@github.com:your-username/chatbot-builder.git

# Navigate to project directory
cd chatbot-builder
```

### 2. Install Dependencies

```bash
# Install all dependencies
npm install

# Verify installation
npm list --depth=0
```

### 3. Verify Node.js Version

```bash
# Check Node.js version
node --version
# Should output: v18.0.0 or higher

# Check npm version
npm --version
# Should output: 9.0.0 or higher
```

## ⚙️ Configuration Setup

### 1. Environment Variables

Create your environment file:

```bash
# Copy the example file
cp .env.local.example .env.local
```

Edit `.env.local` with your actual values:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# AI Configuration
AI_API_KEY=sk-your_openai_api_key_here
AI_MODEL=gpt-4o-mini

# File Upload Configuration
MAX_FILE_SIZE=20971520
ALLOWED_FILE_TYPES=application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain
```

### 2. Service Account Setup

#### Clerk Setup
1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Copy the publishable key and secret key
4. Add your domain to allowed origins

#### Supabase Setup
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Go to Settings → API
4. Copy the URL and anon key
5. Copy the service role key (keep this secure!)

#### OpenAI Setup
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an API key
3. Add billing information (required for API usage)
4. Copy the API key

## 🗄️ Database Setup

### Automated Setup (Recommended)

```bash
# Run the setup script
npm run setup
```

This script will:
- Test database connectivity
- Create all required tables
- Set up vector search extensions
- Configure security policies
- Create storage buckets

### Manual Setup (Alternative)

If the automated setup fails:

1. **Copy SQL commands**:
   - Open `database-setup.sql` in your project root
   - Copy all the SQL content

2. **Run in Supabase**:
   - Go to Supabase Dashboard → SQL Editor
   - Paste the SQL commands
   - Execute them

### Verify Database Setup

```bash
# Test database connection
npm run dev
# Check terminal for "Database connected successfully"
```

## 🧪 Testing Installation

### 1. Start Development Server

```bash
npm run dev
```

Expected output:
```
> chatbot-app@0.1.0 dev
> next dev

   ▲ Next.js 15.4.6
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Ready in 2.1s
```

### 2. Test Application

1. **Open browser**: Go to `http://localhost:3000`
2. **Check landing page**: Should load without errors
3. **Test authentication**: Try signing up/in
4. **Test upload**: Try uploading a small text file
5. **Test chat**: Send a message to your chatbot

### 3. Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔍 Troubleshooting Installation

### Common Issues

#### Node.js Version Issues
```bash
# Check current version
node --version

# Update Node.js
# Visit https://nodejs.org/ and download latest LTS
```

#### npm Permission Issues (macOS/Linux)
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
```

#### Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

#### Environment Variables Not Loading
```bash
# Verify file exists
ls -la .env.local

# Check file contents (be careful not to expose secrets)
head .env.local
```

#### Database Connection Issues
1. **Check Supabase project status**
2. **Verify URL format**: Should be `https://xxx.supabase.co`
3. **Check API keys**: Ensure they're not expired
4. **Test connection**: Use Supabase dashboard

#### Clerk Authentication Issues
1. **Check domain settings** in Clerk dashboard
2. **Verify API keys** are for the correct environment
3. **Check allowed origins** include `localhost:3000`

### Getting Help

If you encounter issues:

1. **Check logs**: Look at terminal output for errors
2. **Clear cache**: 
   ```bash
   rm -rf .next
   rm -rf node_modules
   npm install
   ```
3. **Restart services**: Stop and restart development server
4. **Check documentation**: Review relevant guides
5. **Report issues**: Create GitHub issue with error details

## 📁 Project Structure Verification

After installation, verify your project structure:

```
chatbot-builder/
├── src/                     # Source code
├── docs/                    # Documentation
├── scripts/                 # Setup scripts
├── public/                  # Static assets
├── .env.local              # Your environment variables
├── package.json            # Dependencies
└── README.md               # Project overview
```

## 🎉 Installation Complete!

If everything is working correctly, you should have:

- ✅ All dependencies installed
- ✅ Environment variables configured
- ✅ Database setup and connected
- ✅ Development server running
- ✅ Authentication working
- ✅ File upload functional
- ✅ AI responses working

## 🚀 Next Steps

1. **Explore the codebase**: Familiarize yourself with the project structure
2. **Read documentation**: Check out the development guide
3. **Start developing**: Begin customizing for your needs
4. **Deploy**: Set up production environment when ready

**Your ChatBot Builder development environment is ready!** 🤖✨