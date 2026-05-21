import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchNotes, deleteNote } from '../api/notes';
import type { Note } from '../types/note';
import NoteCard from './NoteCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

export default function NoteList() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotes();
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await deleteNote(id);
      setNotes(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete note');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Notes</h1>
          <p className="page-subtitle">
            {loading ? 'Loading...' : `${notes.length} note${notes.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/notes/new')}>
          <span className="btn-icon">+</span>
          New Note
        </button>
      </div>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={loadNotes} />}

      {!loading && !error && notes.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h2>No notes yet</h2>
          <p>Create your first note to get started</p>
          <button className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            Create Note
          </button>
        </div>
      )}

      {!loading && !error && notes.length > 0 && (
        <div className="notes-grid">
          {notes.map(note => (
            <NoteCard
              key={note.id}
              note={note}
              onClick={() => navigate(`/notes/${note.id}`)}
              onDelete={() => handleDelete(note.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
