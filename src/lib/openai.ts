import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!,
});

export async function generateEmbedding(text: string): Promise<number[]> {
    console.log('Generating OpenAI embedding with text-embedding-3-small...');
    const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
    });
    const embedding = response.data[0].embedding;
    console.log('OpenAI embedding generated. Dimension:', embedding.length);
    return embedding;
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    const batchSize = 100;
    const results: number[][] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        console.log(`Processing embedding batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(texts.length / batchSize)}...`);

        const response = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: batch,
        });

        const batchResults = response.data.map(item => item.embedding);
        results.push(...batchResults);

        if (i + batchSize < texts.length) {
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    return results;
}

export async function generateChatResponse(
    question: string,
    context: string[]
): Promise<string> {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
            {
                role: 'system',
                content: `You are a professional HR Assistant for Mergestack. Your goal is to answer questions about company policies, procedures, and contact information based strictly on the provided context.

Context from company records:
${context.map((ctx, i) => `[${i + 1}] ${ctx}`).join('\n\n')}

Instructions:
- Use the context to answer the user's question accurately.
- Look carefully for contact details (email, phone, address) which may appear in headers, footers, or at the start/end of document sections.
- If the answer is present but mixed with other text, extract it clearly.
- If the information is truly not in the context, say: "I'm sorry, I couldn't find that specific information in the company policy documents."
- Be helpful, concise, and professional.
- Mention the source number [X] you used for your answer.`
            },
            {
                role: 'user',
                content: question
            }
        ],
        temperature: 0.7,
        max_tokens: 500,
    });

    return completion.choices[0].message.content || 'No response generated';
}