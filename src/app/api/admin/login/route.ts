import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json();

        const ADMIN_USER = process.env.ADMIN_USER;
        const ADMIN_PASS = process.env.ADMIN_PASS;

        if (username === ADMIN_USER && password === ADMIN_PASS) {
            const response = NextResponse.json({ success: true });

            // Set a simple session cookie
            const cookieStore = await cookies();
            cookieStore.set('admin_session', 'authenticated', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 60 * 60 * 1, // 1 hour
                path: '/',
            });

            return response;
        }

        return NextResponse.json(
            { error: 'Invalid username or password' },
            { status: 401 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: 'Authentication failed' },
            { status: 500 }
        );
    }
}
