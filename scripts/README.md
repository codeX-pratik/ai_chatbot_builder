# 🤖 Scripts Documentation

This directory contains automation scripts for ChatBot Builder.

## 📁 Files

### `setup.js`
**Automated database setup script**

**Usage**:
```bash
npm run setup
# or
node scripts/setup.js
```

**What it does**:
1. ✅ Checks if development server is running
2. ✅ Tests Supabase connection
3. ✅ Verifies existing database tables
4. ✅ Provides setup instructions if needed
5. ✅ Creates storage bucket if possible

**Output**:
- **Success**: Confirms database is ready
- **Manual Setup**: Provides SQL code to copy/paste
- **Error**: Clear error messages with solutions

## 🔧 How It Works

### Connection Test
```javascript
// Tests basic Supabase connectivity
const { error } = await supabaseAdmin
  .from('information_schema.tables')
  .select('table_name')
  .limit(1);
```

### Table Verification
```javascript
// Checks if required tables exist
const expectedTables = ['users', 'chatbots', 'documents', 'embeddings', 'messages', 'activities'];
```

### Smart Instructions
- If tables exist → "Database ready!"
- If tables missing → Provides SQL to copy/paste
- If connection fails → Shows troubleshooting steps

## 🎯 Benefits

- **No manual setup pages** - Simple command line interface
- **Clear feedback** - Shows exactly what's happening
- **Error handling** - Helpful error messages
- **Fallback options** - Always provides a way forward
- **Non-destructive** - Only checks, doesn't modify

## 🆘 Troubleshooting

### "Server not running"
```bash
# Start your development server first
npm run dev
```

### "Missing environment variables"
Check your `.env.local` file has:
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### "Connection failed"
1. Verify Supabase project is active
2. Check your service role key is correct
3. Ensure your Supabase URL is correct

## 🔄 Future Scripts

This directory can be extended with:
- Database migration scripts
- Data seeding scripts
- Backup/restore scripts
- Development utilities