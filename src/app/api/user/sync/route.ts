import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { getOrCreateUser } from '@/lib/database/users';

/**
 * Sync user from Clerk to our database
 * This endpoint ensures the user exists in our database
 */
export async function POST() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user details from Clerk
    const clerkUser = await currentUser();
    
    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Extract user data
    const email = clerkUser.emailAddresses?.[0]?.emailAddress || 'unknown@example.com';
    const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || undefined;

    // Create or get user in our database
    const dbUser = await getOrCreateUser({
      clerk_user_id: userId,
      email,
      name,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        created: true
      }
    });

  } catch (error) {
    console.error('Error syncing user:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to sync user'
    }, { status: 500 });
  }
}

/**
 * Get current user info
 */
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user details from Clerk
    const clerkUser = await currentUser();
    
    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      clerk_user: {
        id: userId,
        email: clerkUser.emailAddresses?.[0]?.emailAddress,
        name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' '),
      }
    });

  } catch (error) {
    console.error('Error getting user info:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to get user info'
    }, { status: 500 });
  }
}