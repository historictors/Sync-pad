import { Trash2, Users } from 'lucide-react';
import RoleBadge from './RoleBadge';

function formatEditedTime(dateInput) {
  if (!dateInput) return 'Edited recently';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60 * 1000) return 'Edited just now';

  const mins = Math.floor(diffMs / (60 * 1000));
  if (mins < 60) return `Edited ${mins} ${mins === 1 ? 'min' : 'mins'} ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Edited ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Edited yesterday';
  if (days < 7) return `Edited ${days} days ago`;

  const weeks = Math.floor(days / 7);
  return `Edited ${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
}

export default function DocCard({ doc, onOpen, onDelete }) {
  const isOwner = doc.role === 'owner';
  const totalPeople = 1 + (doc.collaboratorCount ?? doc.collaborators?.length ?? 0);

  return (
    <article
      onClick={() => onOpen?.(doc)}
      className="h-full bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-5 flex flex-col justify-between gap-4 cursor-pointer transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#000]"
    >
      <div className="flex flex-col gap-3">
        {/* Page Preview Block */}
        <div className="bg-light-surface-alt border-[3px] border-border rounded p-3 flex flex-col gap-1.5">
          <div className="h-2.5 w-2/3 bg-border rounded-sm" />
          <div className="h-2 w-full bg-muted rounded-sm" />
          <div className="h-2 w-5/6 bg-muted rounded-sm" />
        </div>

        <header className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-title text-title-md uppercase leading-tight truncate">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen?.(doc);
                }}
                className="text-left uppercase hover:underline decoration-[3px] underline-offset-4 cursor-pointer focus:outline-none focus:underline"
              >
                {doc.title}
              </button>
            </h2>
            <p className="font-body text-body-md text-light-on-surface-alt mt-1 truncate">
              Owner: {doc.owner?.name || 'Unknown'}
            </p>
          </div>
          <RoleBadge role={doc.role} />
        </header>
      </div>

      <footer className="flex items-center justify-between gap-2 pt-3 border-t-[3px] border-border">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-label text-label-sm text-light-on-surface-alt tabular-nums">
            {formatEditedTime(doc.updatedAt)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border-[2px] border-border bg-light-background font-label text-label-sm tabular-nums">
            <Users size={14} aria-hidden="true" />
            <span>{totalPeople}</span>
          </span>
        </div>

        {isOwner && (
          <button
            type="button"
            aria-label={`Delete ${doc.title}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(doc);
            }}
            className="inline-flex items-center justify-center w-9 h-9 bg-danger text-on-danger rounded border-[3px] border-border shadow-[2px_2px_0_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-transform duration-100 ease-out cursor-pointer shrink-0"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        )}
      </footer>
    </article>
  );
}
