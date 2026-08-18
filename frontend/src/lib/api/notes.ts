import { Note } from '@/types';
import { apiJson } from './client';

export async function getNotes(): Promise<Note[]> {
  return apiJson<Note[]>('/api/notes');
}

export async function getNoteById(
  id: string
): Promise<Note | undefined> {
  try {
    return await apiJson<Note>(`/api/notes/${id}`);
  } catch (error) {
    console.error('Failed to fetch note:', error);
    return undefined;
  }
}

export async function createNote(
  title: string,
  category: string,
  content: string,
  source: string = 'Local Notes'
): Promise<Note> {
  return apiJson<Note>('/api/notes', {
    method: 'POST',
    body: JSON.stringify({
      title,
      category,
      content,
      source,
    }),
  });
}

export async function deleteNote(
  id: string
): Promise<boolean> {
  try {
    await apiJson(`/api/notes/${id}`, {
      method: 'DELETE',
    });

    return true;
  } catch (error) {
    console.error('Failed to delete note:', error);
    return false;
  }
}