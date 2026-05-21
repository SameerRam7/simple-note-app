import type { Note, CreateNotePayload, UpdateNotePayload } from '../types/note';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      msg = body.error ?? msg;
    } catch {
      // ignore
    }
    throw new ApiError(res.status, msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function fetchNotes(): Promise<Note[]> {
  const res = await fetch(`${BASE_URL}/notes`);
  return handleResponse<Note[]>(res);
}

export async function fetchNote(id: number): Promise<Note> {
  const res = await fetch(`${BASE_URL}/notes/${id}`);
  return handleResponse<Note>(res);
}

export async function createNote(payload: CreateNotePayload): Promise<Note> {
  const res = await fetch(`${BASE_URL}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Note>(res);
}

export async function updateNote(id: number, payload: UpdateNotePayload): Promise<Note> {
  const res = await fetch(`${BASE_URL}/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Note>(res);
}

export async function deleteNote(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/notes/${id}`, { method: 'DELETE' });
  return handleResponse<void>(res);
}

export { ApiError };
