#!/usr/bin/env node

const http = require('http');

console.log('🚀 Setting up ChatBot Builder database...\n');

const setupDatabase = () => {
  return new Promise((resolve, reject) => {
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
          if (res.statusCode === 200 && result.success) {
            if (result.details?.alreadySetup) {
              console.log('✅ Database is already set up!');
              console.log('📊 All tables exist:', result.details.tablesExisting?.join(', '));
              console.log('📁 Storage bucket ready');
            } else {
              console.log('✅ Database setup successful!');
              console.log('📊 All tables, indexes, and policies created');
              console.log('🔒 Row Level Security enabled');
              console.log('📁 Storage bucket configured');
            }
            console.log('\n🎉 Your ChatBot Builder is ready to use!');
            resolve(result);
          } else {
            console.error('❌ Database setup requires manual steps');
            console.log('\n📋 Manual Setup Required:');
            if (result.instructions) {
              console.log(`1. ${result.instructions.step1}`);
              console.log(`2. ${result.instructions.step2}`);
              console.log(`3. ${result.instructions.step3}`);
              console.log(`4. ${result.instructions.step4}`);
              console.log(`5. ${result.instructions.step5}`);
              console.log('\n📄 SQL to execute:');
              console.log('─'.repeat(50));
              console.log(result.instructions.sql);
              console.log('─'.repeat(50));
            } else {
              console.log('📄 Alternative: Copy the SQL from database-setup.sql');
              console.log('   1. Open database-setup.sql in your project root');
              console.log('   2. Copy all the SQL code');
              console.log('   3. Go to Supabase Dashboard → SQL Editor');
              console.log('   4. Paste and run the SQL');
              if (result.details) {
                console.log('\nDetails:', result.details);
              }
            }
            console.log('\n💡 After running the SQL, your database will be ready!');
            resolve(result); // Don't reject, this is expected
          }
        } catch (error) {
          console.error('❌ Failed to parse response:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      if (error.code === 'ECONNREFUSED') {
        console.error('❌ Cannot connect to server. Make sure your Next.js dev server is running:');
        console.error('   npm run dev');
      } else {
        console.error('❌ Request failed:', error.message);
      }
      reject(error);
    });

    req.end();
  });
};

// Check if server is running first
const checkServer = () => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/setup',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      resolve(true);
    });

    req.on('error', () => {
      reject(new Error('Server not running'));
    });

    req.on('timeout', () => {
      reject(new Error('Server timeout'));
    });

    req.end();
  });
};

// Main execution
const main = async () => {
  try {
    console.log('🔍 Checking if server is running...');
    await checkServer();
    console.log('✅ Server is running\n');
    
    const result = await setupDatabase();
    
    if (result.success || result.details?.alreadySetup) {
      console.log('\n📝 Next steps:');
      console.log('1. Go to http://localhost:3000');
      console.log('2. Sign up or sign in');
      console.log('3. Upload your first document');
      console.log('4. Create your AI chatbot!');
    } else {
      console.log('\n📝 After completing the manual setup:');
      console.log('1. Go to http://localhost:3000');
      console.log('2. Sign up or sign in');
      console.log('3. Upload your first document');
      console.log('4. Create your AI chatbot!');
    }
    
  } catch (error) {
    console.error('\n💥 Setup failed:', error.message);
    
    if (error.message.includes('Server not running')) {
      console.log('\n📋 To fix this:');
      console.log('1. Start your development server: npm run dev');
      console.log('2. Run this setup again: node setup.js');
    }
    
    process.exit(1);
  }
};

main();