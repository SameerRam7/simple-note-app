import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchNote, deleteNote } from '../api/notes';
import type { Note } from '../types/note';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface ConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

function ConfirmModal({ onConfirm, onCancel, loading }: ConfirmModalProps) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <h2 className="modal-title" id="modal-title">Delete note?</h2>
        <p className="modal-body">
          This action cannot be undone. The note will be permanently deleted.
        </p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-destructive" onClick={onConfirm} disabled={loading} id="confirm-delete-btn">
            {loading ? 'Deleting…' : '🗑 Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchNote(Number(id))
      .then(setNote)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load note'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!note) return;
    setDeleting(true);
    try {
      await deleteNote(note.id);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
      setDeleting(false);
      setShowModal(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading note…" />;
  if (error) return (
    <div className="detail-page">
      <ErrorMessage message={error} onRetry={() => {
        if (!id) return;
        setLoading(true);
        setError(null);
        fetchNote(Number(id)).then(setNote).catch(e => setError(e.message)).finally(() => setLoading(false));
      }} />
      <button className="btn btn-secondary" onClick={() => navigate('/')}>← Back to Notes</button>
    </div>
  );
  if (!note) return null;

  return (
    <div className="detail-page page">
      {showModal && (
        <ConfirmModal
          onConfirm={handleDelete}
          onCancel={() => setShowModal(false)}
          loading={deleting}
        />
      )}

      <div className="detail-actions">
        <button className="btn btn-ghost btn-sm detail-back" onClick={() => navigate('/')}>
          ← Back to Notes
        </button>
        <button
          className="btn btn-secondary"
          id="edit-note-btn"
          onClick={() => navigate(`/notes/${note.id}/edit`)}
        >
          ✏️ Edit
        </button>
        <button
          className="btn btn-ghost btn-danger"
          id="delete-note-btn"
          onClick={() => setShowModal(true)}
        >
          🗑 Delete
        </button>
      </div>

      <article className="detail-card">
        <h1 className="detail-title">{note.title}</h1>
        <div className="detail-meta">
          <span className="detail-meta-item">
            <span className="detail-meta-label">Created</span>
            <span className="detail-meta-value">{formatDate(note.created_at)}</span>
          </span>
          <span className="detail-meta-item">
            <span className="detail-meta-label">·</span>
          </span>
          <span className="detail-meta-item">
            <span className="detail-meta-label">Updated</span>
            <span className="detail-meta-value">{formatDate(note.updated_at)}</span>
          </span>
        </div>
        <div className="detail-content">{note.content || <em style={{ color: 'var(--text-muted)' }}>No content</em>}</div>
      </article>
    </div>
  );
}
