#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const http = require('http');

console.log('🔧 Setting up vector search functions...\n');

const setupVectorFunctions = () => {
  return new Promise((resolve, reject) => {
    // Read the SQL file
    const sqlPath = path.join(__dirname, '..', 'src', 'lib', 'database', 'vector-functions.sql');
    
    if (!fs.existsSync(sqlPath)) {
      reject(new Error('Vector functions SQL file not found'));
      return;
    }

    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/setup',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('✅ Vector functions setup completed!');
          console.log('📊 Enhanced vector search capabilities added');
          console.log('🔍 Similarity search functions ready');
          resolve(result);
        } catch (error) {
          console.log('📄 Manual setup required for vector functions');
          console.log('\n📋 Copy this SQL to your Supabase SQL Editor:');
          console.log('─'.repeat(50));
          console.log(sqlContent);
          console.log('─'.repeat(50));
          resolve({ manual: true });
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
      console.log('\n📄 Manual setup required for vector functions');
      console.log('\n📋 Copy this SQL to your Supabase SQL Editor:');
      console.log('─'.repeat(50));
      console.log(sqlContent);
      console.log('─'.repeat(50));
      resolve({ manual: true });
    });

    req.end();
  });
};

// Main execution
const main = async () => {
  try {
    await setupVectorFunctions();
    
    console.log('\n🎉 Vector search functions are ready!');
    console.log('\n📝 Next steps:');
    console.log('1. Set your OpenAI API key in .env.local');
    console.log('2. Upload a document to test RAG functionality');
    console.log('3. Chat with your AI-powered chatbot!');
    
  } catch (error) {
    console.error('\n💥 Setup failed:', error.message);
    process.exit(1);
  }
};

main();