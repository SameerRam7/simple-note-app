import type { Note } from '../types/note';

interface NoteCardProps {
  note: Note;
  onClick: () => void;
  onDelete: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function truncate(text: string, maxLen = 140): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + '…';
}

export default function NoteCard({ note, onClick, onDelete }: NoteCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <article className="note-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') onClick(); }}
    >
      <div className="note-card-body">
        <h3 className="note-card-title">{note.title}</h3>
        <p className="note-card-excerpt">{truncate(note.content) || <em className="note-empty">No content</em>}</p>
      </div>
      <div className="note-card-footer">
        <span className="note-card-date">{formatDate(note.updated_at)}</span>
        <button
          className="btn btn-ghost btn-sm btn-danger"
          onClick={handleDelete}
          title="Delete note"
          aria-label="Delete note"
        >
          🗑
        </button>
      </div>
    </article>
  );
}
