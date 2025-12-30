import { NextRequest, NextResponse } from 'next/server';
import { generateEmbedding, generateChatResponse } from '@/lib/openai';
import { searchSimilar } from '@/lib/pinecone';

export async function POST(request: NextRequest) {
    try {
        const { message } = await request.json();

        if (!message || typeof message !== 'string') {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        console.log('User question:', message);

        console.log('Generating embedding for question...');
        const questionEmbedding = await generateEmbedding(message);

        console.log('Searching for relevant context...');
        const results = await searchSimilar(questionEmbedding, 5);

        if (results.length === 0) {
            return NextResponse.json({
                response: "I don't have any information about that in the company policy documents. Please try rephrasing your question or contact HR directly.",
                sources: [],
            });
        }

        const context = results.map((result, i) => {
            console.log(`Result ${i + 1} score:`, result.score);
            return result.text;
        });

        console.log(`Found ${results.length} relevant chunks`);

        console.log('Generating response...');
        const response = await generateChatResponse(message, context);

        return NextResponse.json({
            response,
            sources: results.map((r, i) => ({
                text: r.text.substring(0, 200) + '...',
                score: r.score,
                index: i + 1,
            })),
        });
    } catch (error) {
        console.error('Error in chat:', error);
        return NextResponse.json(
            { error: 'Failed to process question', details: (error as Error).message },
            { status: 500 }
        );
    }
}