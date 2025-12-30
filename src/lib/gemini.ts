import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

// Generate embeddings using Gemini
export async function generateEmbedding(text: string): Promise<number[]> {
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(text);
    return result.embedding.values;
}

// Generate embeddings for multiple texts with batching to avoid rate limits
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    const batchSize = 10; // Process 10 at a time
    const results: number[][] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        console.log(`Processing embedding batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(texts.length / batchSize)}...`);
        const batchResults = await Promise.all(
            batch.map((text) => generateEmbedding(text))
        );
        results.push(...batchResults);

        // Small delay between batches to respect rate limits
        if (i + batchSize < texts.length) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
    return results;
}

// Generate chat response with context
export async function generateChatResponse(
    question: string,
    context: string[]
): Promise<string> {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a helpful assistant that answers questions about company policies based on the provided context.

Context from company policy documents:
${context.map((ctx, i) => `[${i + 1}] ${ctx}`).join('\n\n')}

Question: ${question}

Instructions:
- Answer the question based ONLY on the context provided above
- If the answer is not in the context, say "I don't have that information in the company policy documents"
- Be concise and clear
- Cite which context section you're using if relevant

Answer:`;

    const result = await model.generateContent(prompt);
    return result.response.text();
}