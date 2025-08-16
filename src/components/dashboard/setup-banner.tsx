"use client";

import { useEffect } from 'react';

export function SetupBanner() {
  useEffect(() => {
    // Check database setup status and log to console only
    const checkDatabase = async () => {
      try {
        const response = await fetch('/api/chatbots', { 
          method: 'GET',
          cache: 'no-store' 
        });
        
        // If we get a 404 or 500, likely database isn't set up
        if (response.status === 404 || response.status === 500) {
          console.log('🔧 Database setup may be required. Run `npm run setup` to initialize the database.');
          console.log('📚 For detailed instructions, see: docs/getting-started/QUICK_START.md');
        } else {
          console.log('✅ Database connection successful');
        }
      } catch {
        console.log('🔧 Database connection issue. Run `npm run setup` to initialize the database.');
        console.log('📚 For detailed instructions, see: docs/getting-started/QUICK_START.md');
      }
    };

    checkDatabase();
  }, []);

  // Always return null - no UI banner displayed
  return null;
}