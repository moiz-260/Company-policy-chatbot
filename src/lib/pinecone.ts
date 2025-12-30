import { Pinecone } from '@pinecone-database/pinecone';

const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY!,
});

export const pineconeIndex = pinecone.index(process.env.PINECONE_INDEX_NAME!);

export async function storeEmbeddings(
    embeddings: number[][],
    texts: string[],
    metadata: Record<string, any>[]
) {
    const vectors = embeddings.map((embedding, i) => ({
        id: `doc_${Date.now()}_${i}`,
        values: embedding,
        metadata: {
            text: texts[i],
            ...metadata[i],
        },
    }));

    await pineconeIndex.upsert(vectors);
    return vectors.length;
}

export async function searchSimilar(queryEmbedding: number[], topK: number = 5) {
    const results = await pineconeIndex.query({
        vector: queryEmbedding,
        topK,
        includeMetadata: true,
    });

    return results.matches.map((match) => ({
        text: match.metadata?.text as string,
        score: match.score,
        metadata: match.metadata,
    }));
}