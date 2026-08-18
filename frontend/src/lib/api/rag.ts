import { RAGResponse } from '@/types';
import { apiJson } from './client';

export async function askRAG(
  query: string,
  onProgress?: (
    status: 'searching' | 'connecting' | 'synthesizing' | 'done'
  ) => void
): Promise<RAGResponse> {
  if (!query.trim()) {
    throw new Error('Query cannot be empty.');
  }

  try {
    onProgress?.('searching');

    const result = await apiJson<RAGResponse>('/api/rag/ask', {
      method: 'POST',
      body: JSON.stringify({
        query: query.trim(),
      }),
    });

    onProgress?.('connecting');

    onProgress?.('synthesizing');

    onProgress?.('done');

    return result;
  } catch (error) {
    console.error('RAG request failed:', error);

    onProgress?.('done');

    throw error;
  }
}