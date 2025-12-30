import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

import { encodingForModel, TiktokenModel } from "js-tiktoken";

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
    const data = await pdfParse(buffer);
    return data.text;
}

/**
 * Hybrid chunking: Token-based with sentence boundary awareness and overlap.
 * This ensures chunks are optimized for LLM context windows while maintaining semantic continuity.
 * Using js-tiktoken to avoid WASM issues in Next.js.
 */
export function chunkTextHybrid(
    text: string,
    maxTokensPerChunk: number = 800,
    overlapTokens: number = 150,
    modelName: string = "text-embedding-3-small"
): string[] {
    const cleanText = text
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    const enc = encodingForModel(modelName as TiktokenModel);

    const sentences = cleanText.split(/(?<=[.?!])\s+/);

    const chunks: string[] = [];
    let currentChunkSentences: string[] = [];
    let currentTokenCount = 0;

    for (let i = 0; i < sentences.length; i++) {
        const sentence = sentences[i];
        const sentenceTokens = enc.encode(sentence).length;

        if (currentTokenCount + sentenceTokens > maxTokensPerChunk && currentChunkSentences.length > 0) {
            chunks.push(currentChunkSentences.join(' ').trim());
            const overlapSentences: string[] = [];
            let currentOverlapTokens = 0;

            for (let j = currentChunkSentences.length - 1; j >= 0; j--) {
                const s = currentChunkSentences[j];
                const sTokens = enc.encode(s).length;
                if (currentOverlapTokens + sTokens <= overlapTokens) {
                    overlapSentences.unshift(s);
                    currentOverlapTokens += sTokens;
                } else {
                    break;
                }
            }

            currentChunkSentences = [...overlapSentences, sentence];
            currentTokenCount = currentOverlapTokens + sentenceTokens;
        } else {
            currentChunkSentences.push(sentence);
            currentTokenCount += sentenceTokens;
        }
    }

    if (currentChunkSentences.length > 0) {
        chunks.push(currentChunkSentences.join(' ').trim());
    }
    return chunks.filter(chunk => chunk.length > 50);
}

export async function processPDF(buffer: Buffer, fileName: string) {
    const text = await extractTextFromPDF(buffer);
    const chunks = chunkTextHybrid(text);

    const metadata = chunks.map((chunk, index) => ({
        fileName,
        chunkIndex: index,
        totalChunks: chunks.length,
        uploadedAt: new Date().toISOString(),
    }));

    return { chunks, metadata };
}
