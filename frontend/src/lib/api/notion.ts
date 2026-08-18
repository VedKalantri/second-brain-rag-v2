import { apiJson } from './client';

export interface NotionPage {
  id: string;
  title: string;
  url?: string | null;
  object: string;
}

export interface NotionStatus {
  connected: boolean;
  workspace_name?: string | null;
  last_sync?: string | null;
}

export interface NotionSyncDocument {
  id: string;
  title: string;
  chunks: number;
}

export interface NotionSyncResult {
  success: boolean;
  documents: NotionSyncDocument[];
  timestamp: string;
}

export async function connectNotion(): Promise<void> {
  const response = await apiJson<{ authorization_url: string }>(
    '/api/notion/connect'
  );

  window.location.href = response.authorization_url;
}

export async function getNotionStatus(): Promise<NotionStatus> {
  return apiJson<NotionStatus>('/api/notion/status');
}

export async function getNotionPages(): Promise<NotionPage[]> {
  const response = await apiJson<{ pages: NotionPage[] }>(
    '/api/notion/pages'
  );

  return response.pages;
}

export async function syncNotionPages(
  pageIds: string[]
): Promise<NotionSyncResult> {
  return apiJson<NotionSyncResult>('/api/notion/sync', {
    method: 'POST',
    body: JSON.stringify({
      page_ids: pageIds,
    }),
  });
}