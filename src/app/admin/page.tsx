import { headers, cookies } from 'next/headers';
import AdminClient from './AdminClient';
import LoginForm from './LoginForm';

export default async function AdminPage() {
    const headerList = await headers();
    const cookieStore = await cookies();

    const session = cookieStore.get('admin_session');
    const isAuthenticated = session?.value === 'authenticated';

    const forwarded = headerList.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0] : '127.0.0.1';
    const MY_PUBLIC_IP = process.env.MY_PUBLIC_IP;

    console.log(`[Admin Access Attempt] IP: ${clientIp}, Auth: ${isAuthenticated}`);

    const isLocalhost = (clientIp === '127.0.0.1' || clientIp === '::1');
    const isTrustedIp = (clientIp === MY_PUBLIC_IP);

    // Access allowed if:
    // 1. Logged in (has session cookie)
    // 2. Accessing from localhost (development)
    // 3. Accessing from your white-listed personal IP
    if (!isAuthenticated && !isLocalhost && !isTrustedIp) {
        return <LoginForm />;
    }

    return <AdminClient />;
}