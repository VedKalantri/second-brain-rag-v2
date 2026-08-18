export interface Note {
  id: string;
  title: string;
  type: 'Note' | 'Document';
  content: string;
  category: string;
  source: string;
  updatedAt: string;
  createdAt: string;
  indexed: boolean;
  chunksCount: number;
}

export interface SourceReference {
  id: string;
  title: string;
  content: string;
  relevance: number;
  relevanceLabel: string;
  updatedAt: string;
  chunkNumber: number;
  sourceType: string;
  cosineSimilarity?: number;
  cosineDistance?: number;
}

export interface RAGResponse {
  answer: string;
  sources: SourceReference[];
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  action: 'ask' | 'add' | 'update' | 'sync';
  description: string;
  detail?: string;
}

export interface SettingsConfig {
  theme: 'light' | 'dark' | 'system';
  language: string;
  aiModel: string;
  retrievalLimit: number;
  syncSources: {
    notion: { connected: boolean; lastSync?: string };
    gdrive: { connected: boolean; lastSync?: string };
    local: { connected: boolean; lastSync?: string };
  };
}
