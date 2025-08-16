'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

/**
 * Component that automatically syncs the user to our database
 * when they first access the application
 */
export function UserSyncProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();

  useEffect(() => {
    async function syncUser() {
      if (!isLoaded || !user) return;

      try {
        console.log('Syncing user to database...');
        
        const response = await fetch('/api/user/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('User synced successfully:', data);
        } else {
          console.error('Failed to sync user:', await response.text());
        }
      } catch (error) {
        console.error('Error syncing user:', error);
      }
    }

    syncUser();
  }, [user, isLoaded]);

  return <>{children}</>;
}