import { useEffect, useState } from 'react';
import { AlertCircle, UserPlus } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';
import Modal from './Modal';
import RoleBadge from './RoleBadge';

export default function ShareModal({
  isOpen,
  onClose,
  doc,
  onAddCollaborator,
  onUpdateRole,
  onRemoveCollaborator,
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setRole('editor');
      setError('');
      setSubmitting(false);
      setBusyUserId(null);
    }
  }, [isOpen]);

  if (!doc) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await onAddCollaborator?.(doc._id, email, role);
      if (res && !res.ok) {
        setError(res.message || 'Unable to add collaborator');
        return;
      }
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setBusyUserId(userId);
    try {
      await onUpdateRole?.(doc._id, userId, nextRole);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRemove = async (userId) => {
    setBusyUserId(userId);
    try {
      await onRemoveCollaborator?.(doc._id, userId);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="SHARE DOCUMENT"
      subtitle={doc.title}
      icon={UserPlus}
      iconBg="bg-secondary"
      maxWidth="max-w-2xl"
    >
      {/* Add Collaborator Form */}
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex-1">
            <span className="sr-only">Collaborator email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter teammate's email..."
              aria-invalid={error ? 'true' : undefined}
              className="w-full bg-light-surface text-light-on-surface font-body text-body-md px-4 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000] placeholder:text-on-muted focus:outline-none focus:bg-light-surface-alt"
            />
          </label>
          <div className="sm:w-36">
            <select
              aria-label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-light-surface text-light-on-surface font-label text-label-lg uppercase px-3 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000] focus:outline-none cursor-pointer"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <Button type="submit" variant="primary" disabled={submitting} className="shrink-0">
            {submitting ? 'ADDING...' : 'ADD'}
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="inline-flex items-center gap-2 bg-danger text-on-danger border-[3px] border-border rounded px-3.5 py-2 font-label text-label-sm"
          >
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* People With Access List */}
      <section className="flex flex-col gap-3">
        <h3 className="font-label text-label-lg uppercase text-light-on-surface-alt">
          PEOPLE WITH ACCESS
        </h3>

        <ul className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
          {/* Owner Row */}
          <li className="flex flex-wrap items-center justify-between gap-3 bg-light-background border-[3px] border-border rounded p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar userId={doc.owner?._id} name={doc.owner?.name} size="lg" />
              <div className="min-w-0">
                <p className="font-title text-title-md leading-tight truncate">
                  {doc.owner?.name}
                </p>
                <p className="font-body text-body-md text-light-on-surface-alt truncate">
                  {doc.owner?.email}
                </p>
              </div>
            </div>
            <RoleBadge role="owner" className="px-3 py-1" />
          </li>

          {/* Collaborators */}
          {doc.collaborators?.map((collab) => {
            const isEditor = collab.role === 'editor';
            const isBusy = busyUserId === collab.user._id;
            return (
              <li
                key={collab.user._id}
                className="flex flex-wrap items-center justify-between gap-3 bg-light-surface border-[3px] border-border rounded p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar userId={collab.user._id} name={collab.user.name} size="lg" />
                  <div className="min-w-0">
                    <p className="font-title text-title-md leading-tight truncate">
                      {collab.user.name}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-alt truncate">
                      {collab.user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Role for ${collab.user.name}`}
                    value={collab.role}
                    disabled={isBusy}
                    onChange={(e) => handleRoleChange(collab.user._id, e.target.value)}
                    className={`${
                      isEditor ? 'bg-secondary text-on-secondary' : 'bg-viewer text-on-viewer'
                    } font-label text-label-sm uppercase px-3 py-1.5 rounded border-[3px] border-border focus:outline-none cursor-pointer disabled:opacity-60`}
                  >
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>

                  <button
                    type="button"
                    aria-label={`Remove ${collab.user.name}`}
                    disabled={isBusy}
                    onClick={() => handleRemove(collab.user._id)}
                    className="inline-flex items-center justify-center px-3 py-1.5 bg-danger text-on-danger rounded border-[3px] border-border font-label text-label-sm uppercase hover:translate-x-[1px] hover:translate-y-[1px] transition-transform duration-100 ease-out cursor-pointer disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="flex items-center justify-end pt-3 border-t-[3px] border-border">
        <Button variant="primary" onClick={onClose}>
          DONE
        </Button>
      </footer>
    </Modal>
  );
}
