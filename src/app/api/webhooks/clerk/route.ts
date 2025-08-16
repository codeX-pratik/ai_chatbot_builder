import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { Webhook } from 'svix';
import { getOrCreateUser, deleteUser } from '@/lib/database/users';

// Clerk webhook events
type ClerkWebhookEvent = {
    type: string;
    data: {
        id: string;
        email_addresses: Array<{
            email_address: string;
            id: string;
        }>;
        first_name?: string;
        last_name?: string;
        created_at: number;
        updated_at: number;
    };
};

export async function POST(req: NextRequest) {
    try {
        // Get the webhook secret from environment variables
        const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

        if (!webhookSecret) {
            console.warn('CLERK_WEBHOOK_SECRET not configured - webhook verification disabled');
            console.log('This is normal for local development. Set CLERK_WEBHOOK_SECRET in production.');
            return NextResponse.json({ 
                error: 'Webhook secret not configured',
                message: 'Set CLERK_WEBHOOK_SECRET environment variable for production'
            }, { status: 500 });
        }

        // Get the headers
        const headerPayload = await headers();
        const svix_id = headerPayload.get('svix-id');
        const svix_timestamp = headerPayload.get('svix-timestamp');
        const svix_signature = headerPayload.get('svix-signature');

        // If there are no headers, error out
        if (!svix_id || !svix_timestamp || !svix_signature) {
            return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 });
        }

        // Get the body
        const payload = await req.text();

        // Create a new Svix instance with your webhook secret
        const wh = new Webhook(webhookSecret);

        let evt: ClerkWebhookEvent;

        // Verify the payload with the headers
        try {
            evt = wh.verify(payload, {
                'svix-id': svix_id,
                'svix-timestamp': svix_timestamp,
                'svix-signature': svix_signature,
            }) as ClerkWebhookEvent;
        } catch (err) {
            console.error('Error verifying webhook:', err);
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }

        // Handle the webhook
        const { type, data } = evt;
        console.log(`Received Clerk webhook: ${type}`);

        switch (type) {
            case 'user.created':
                await handleUserCreated(data);
                break;

            case 'user.updated':
                await handleUserUpdated(data);
                break;

            case 'user.deleted':
                await handleUserDeleted(data);
                break;

            default:
                console.log(`Unhandled webhook type: ${type}`);
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Webhook error:', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}

async function handleUserCreated(data: ClerkWebhookEvent['data']) {
    try {
        const email = data.email_addresses?.[0]?.email_address || 'unknown@example.com';
        const name = [data.first_name, data.last_name].filter(Boolean).join(' ') || undefined;

        console.log(`Creating user in database: ${email}`);

        await getOrCreateUser({
            clerk_user_id: data.id,
            email,
            name,
        });

        console.log(`User created successfully: ${email}`);
    } catch (error) {
        console.error('Error creating user:', error);
        throw error;
    }
}

async function handleUserUpdated(data: ClerkWebhookEvent['data']) {
    try {
        const email = data.email_addresses?.[0]?.email_address || 'unknown@example.com';
        const name = [data.first_name, data.last_name].filter(Boolean).join(' ') || undefined;

        console.log(`Updating user in database: ${email}`);

        await getOrCreateUser({
            clerk_user_id: data.id,
            email,
            name,
        });

        console.log(`User updated successfully: ${email}`);
    } catch (error) {
        console.error('Error updating user:', error);
        throw error;
    }
}

async function handleUserDeleted(data: ClerkWebhookEvent['data']) {
    try {
        console.log(`Deleting user from database: ${data.id}`);

        await deleteUser(data.id);

        console.log(`User deleted successfully: ${data.id}`);
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
}