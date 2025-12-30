import { NextRequest, NextResponse } from 'next/server';
import { processPDF } from '@/lib/pdf-processor';
import { generateEmbeddings } from '@/lib/openai';
import { storeEmbeddings } from "@/lib/pinecone";
import { headers, cookies } from 'next/headers';

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    const head = await headers();
    const cookieStore = await cookies();

    const session = cookieStore.get('admin_session');
    const isAuthenticated = session?.value === 'authenticated';

    const forwarded = head.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0] : '127.0.0.1';

    const MY_PUBLIC_IP = process.env.MY_PUBLIC_IP;
    const isIpAllowed = (clientIp === MY_PUBLIC_IP || clientIp === '127.0.0.1' || clientIp === '::1');

    if (!isAuthenticated && !isIpAllowed) {
        return NextResponse.json(
            { error: 'Unauthorized: Admin session or fixed IP required' },
            { status: 403 }
        );
    }

    try {
        console.log('=== PDF Upload Started ===');

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { error: 'No PDF file provided' },
                { status: 400 }
            );
        }

        if (file.type !== 'application/pdf') {
            return NextResponse.json(
                { error: 'File must be a PDF' },
                { status: 400 }
            );
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const { chunks, metadata } = await processPDF(buffer, file.name);

        const embeddings = await generateEmbeddings(chunks);

        const count = await storeEmbeddings(embeddings, chunks, metadata);

        return NextResponse.json({
            success: true,
            message: `Successfully processed and stored ${count} chunks`,
            chunks: count,
            fileName: file.name,
        });
    } catch (error) {
        return NextResponse.json(
            {
                error: 'Failed to process PDF',
                details: (error as Error).message,
            },
            { status: 500 }
        );
    }
}