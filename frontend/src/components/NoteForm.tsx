import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createNote, fetchNote, updateNote } from '../api/notes';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

interface NoteFormProps {
  mode: 'create' | 'edit';
}

export default function NoteForm({ mode }: NoteFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [loadingNote, setLoadingNote] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Load existing note in edit mode
  useEffect(() => {
    if (mode !== 'edit' || !id) return;
    setLoadingNote(true);
    fetchNote(Number(id))
      .then(note => {
        setTitle(note.title);
        setContent(note.content);
      })
      .catch(err => setFetchError(err instanceof Error ? err.message : 'Failed to load note'))
      .finally(() => setLoadingNote(false));
  }, [mode, id]);

  const validate = (): boolean => {
    if (!title.trim()) {
      setTitleError('Title is required');
      return false;
    }
    setTitleError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (mode === 'create') {
        const note = await createNote({ title: title.trim(), content });
        navigate(`/notes/${note.id}`, { replace: true });
      } else {
        const note = await updateNote(Number(id), { title: title.trim(), content });
        navigate(`/notes/${note.id}`, { replace: true });
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingNote) return <LoadingSpinner label="Loading note…" />;
  if (fetchError) return (
    <div className="form-page page">
      <ErrorMessage message={fetchError} />
      <button className="btn btn-secondary" onClick={() => navigate('/')}>← Back</button>
    </div>
  );

  const isEdit = mode === 'edit';

  return (
    <div className="form-page page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Note' : 'New Note'}</h1>
          <p className="page-subtitle">{isEdit ? 'Update your note below' : 'Capture your thought'}</p>
        </div>
      </div>

      <div className="form-card">
        {submitError && <ErrorMessage message={submitError} />}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="note-title">Title *</label>
            <input
              id="note-title"
              className={`form-input ${titleError ? 'error' : ''}`}
              type="text"
              placeholder="Give your note a title…"
              value={title}
              onChange={e => { setTitle(e.target.value); if (titleError) setTitleError(''); }}
              maxLength={255}
              autoFocus
              disabled={submitting}
            />
            {titleError && <p className="form-error" role="alert">{titleError}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="note-content">Content</label>
            <textarea
              id="note-content"
              className="form-textarea"
              placeholder="Write your note here…"
              value={content}
              onChange={e => setContent(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(isEdit ? `/notes/${id}` : '/')}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              id="submit-note-btn"
              disabled={submitting}
            >
              {submitting
                ? (isEdit ? 'Saving…' : 'Creating…')
                : (isEdit ? '💾 Save Changes' : '✨ Create Note')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
