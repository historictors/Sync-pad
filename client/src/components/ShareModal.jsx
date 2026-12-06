import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  Info,
  Pencil,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import Avatar from './Avatar';
import Button from './Button';
import Modal from './Modal';
import RoleBadge from './RoleBadge';

function randomToken(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function ShareModal({
  isOpen,
  onClose,
  doc,
  onAddCollaborator,
  onUpdateRole,
  onRemoveCollaborator,
}) {
  const [activeTab, setActiveTab] = useState('invite'); // 'invite' | 'link'
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState(null);

  const [pendingInvites, setPendingInvites] = useState([
    { _id: 'inv-1', email: 'rahul@gmail.com', role: 'editor' },
    { _id: 'inv-2', email: 'neha.design@gmail.com', role: 'viewer' },
  ]);

  const [editorLink, setEditorLink] = useState({
    enabled: true,
    token: 'ed-94x2k',
  });
  const [viewerLink, setViewerLink] = useState({
    enabled: false,
    token: 'vw-71m8p',
  });

  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setRole('editor');
      setError('');
      setInfoMessage('');
      setSubmitting(false);
      setBusyUserId(null);
      setActiveTab('invite');
    }
  }, [isOpen]);

  if (!doc) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://syncpad.io';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter an email address');
      return;
    }

    setSubmitting(true);
    setError('');
    setInfoMessage('');

    try {
      const res = await onAddCollaborator?.(doc._id, cleanEmail, role);
      if (res && !res.ok) {
        if (res.message === 'No user found with this email') {
          const alreadyInvited = pendingInvites.some((inv) => inv.email === cleanEmail);
          if (alreadyInvited) {
            setError('Already shared with this user');
            return;
          }
          setPendingInvites((prev) => [
            { _id: `inv-${Date.now()}`, email: cleanEmail, role },
            ...prev,
          ]);
          setInfoMessage(`Invite sent to ${cleanEmail} (no account yet)`);
          setEmail('');
          return;
        }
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

  const handleCancelInvite = (inviteId) => {
    setPendingInvites((prev) => prev.filter((inv) => inv._id !== inviteId));
    toast.success('Pending invite cancelled');
  };

  const copyShareUrl = async (token) => {
    const url = `${origin}/join/${token}`;
    try {
      await navigator.clipboard?.writeText(url);
      toast.success('Link copied!');
    } catch {
      toast.success('Link ready: ' + url);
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
      {/* Two Tabs */}
      <div role="tablist" aria-label="Share options" className="grid grid-cols-2 gap-3">
        <Button
          role="tab"
          aria-selected={activeTab === 'invite'}
          variant={activeTab === 'invite' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('invite')}
          className="w-full"
        >
          INVITE BY EMAIL
        </Button>
        <Button
          role="tab"
          aria-selected={activeTab === 'link'}
          variant={activeTab === 'link' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('link')}
          className="w-full"
        >
          SHARE LINK
        </Button>
      </div>

      {activeTab === 'invite' ? (
        <div className="flex flex-col gap-5">
          {/* Invite Form */}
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
                    if (infoMessage) setInfoMessage('');
                  }}
                  placeholder="Enter teammate's email..."
                  aria-invalid={error ? 'true' : undefined}
                  className="w-full bg-light-surface text-light-on-surface font-body text-body-md px-4 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000] placeholder:text-on-muted focus:outline-none focus:bg-light-surface-alt"
                />
              </label>
              <div className="sm:w-32">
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
                {submitting ? 'SENDING...' : 'SEND INVITE'}
              </Button>
            </div>

            {infoMessage && (
              <div
                role="status"
                className="inline-flex items-center gap-2 bg-success text-on-success border-[3px] border-border rounded px-3.5 py-2 font-label text-label-sm"
              >
                <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                <span>{infoMessage}</span>
              </div>
            )}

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

            <ul className="flex flex-col gap-2.5 max-h-52 overflow-y-auto pr-1">
              <li className="flex flex-wrap items-center justify-between gap-3 bg-light-background border-[3px] border-border rounded p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar userId={doc.owner?._id} name={doc.owner?.name} size="md" />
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

              {doc.collaborators?.map((collab) => {
                const isEditor = collab.role === 'editor';
                const isBusy = busyUserId === collab.user._id;
                return (
                  <li
                    key={collab.user._id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-light-surface border-[3px] border-border rounded p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar userId={collab.user._id} name={collab.user.name} size="md" />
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

          {/* Pending Invites */}
          {pendingInvites.length > 0 && (
            <section className="flex flex-col gap-3">
              <h3 className="font-label text-label-lg uppercase text-light-on-surface-alt">
                PENDING INVITES
              </h3>
              <ul className="flex flex-col gap-2.5 max-h-40 overflow-y-auto pr-1">
                {pendingInvites.map((inv) => (
                  <li
                    key={inv._id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-alt border-[3px] border-border rounded p-3"
                  >
                    <span className="font-body text-body-md truncate">{inv.email}</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <RoleBadge role={inv.role} />
                      <span className="px-2.5 py-0.5 rounded border-[2px] border-border bg-warning text-on-warning font-label text-label-sm uppercase">
                        PENDING
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelInvite(inv._id)}
                        className="px-3 py-1 bg-light-surface text-light-on-surface rounded border-[3px] border-border font-label text-label-sm uppercase hover:bg-danger cursor-pointer"
                      >
                        CANCEL
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Viewer Link Card (Lavender) */}
          <article className="bg-viewer text-on-viewer border-[3px] border-border rounded shadow-[4px_4px_0_#000] p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye size={20} aria-hidden="true" />
                <h3 className="font-title text-title-md uppercase">VIEWER LINK</h3>
              </div>
              <button
                type="button"
                aria-pressed={viewerLink.enabled}
                onClick={() =>
                  setViewerLink((prev) => ({ ...prev, enabled: !prev.enabled }))
                }
                className={`px-3 py-1 rounded border-[3px] border-border font-label text-label-sm uppercase cursor-pointer ${
                  viewerLink.enabled ? 'bg-success text-on-success' : 'bg-muted text-on-muted'
                }`}
              >
                {viewerLink.enabled ? 'ON' : 'LINK OFF'}
              </button>
            </header>

            <div className={`flex flex-col sm:flex-row gap-2.5 ${viewerLink.enabled ? '' : 'opacity-65'}`}>
              <input
                type="text"
                readOnly
                disabled={!viewerLink.enabled}
                aria-label="Viewer share link"
                value={viewerLink.enabled ? `${origin}/join/${viewerLink.token}` : 'LINK OFF'}
                className={`flex-1 font-mono text-mono-md px-3 py-2 rounded border-[3px] border-border ${
                  viewerLink.enabled
                    ? 'bg-light-surface text-light-on-surface'
                    : 'bg-muted text-on-muted'
                }`}
              />
              <Button
                variant="primary"
                size="sm"
                disabled={!viewerLink.enabled}
                onClick={() => copyShareUrl(viewerLink.token)}
              >
                <Copy size={14} aria-hidden="true" />
                <span>COPY</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!viewerLink.enabled}
                onClick={() => {
                  setViewerLink((prev) => ({ ...prev, token: randomToken('vw') }));
                  toast.success('Viewer link regenerated!');
                }}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>REGENERATE</span>
              </Button>
            </div>

            <p className="inline-flex items-center gap-1.5 font-label text-label-sm bg-light-surface px-3 py-1.5 rounded border-[2px] border-border self-start">
              <Info size={15} aria-hidden="true" />
              <span>Anyone with this link can view</span>
            </p>
          </article>

          {/* Editor Link Card (Blue) */}
          <article className="bg-secondary text-on-secondary border-[3px] border-border rounded shadow-[4px_4px_0_#000] p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Pencil size={20} aria-hidden="true" />
                <h3 className="font-title text-title-md uppercase">EDITOR LINK</h3>
              </div>
              <button
                type="button"
                aria-pressed={editorLink.enabled}
                onClick={() =>
                  setEditorLink((prev) => ({ ...prev, enabled: !prev.enabled }))
                }
                className={`px-3 py-1 rounded border-[3px] border-border font-label text-label-sm uppercase cursor-pointer ${
                  editorLink.enabled ? 'bg-success text-on-success' : 'bg-muted text-on-muted'
                }`}
              >
                {editorLink.enabled ? 'ON' : 'LINK OFF'}
              </button>
            </header>

            <div className={`flex flex-col sm:flex-row gap-2.5 ${editorLink.enabled ? '' : 'opacity-65'}`}>
              <input
                type="text"
                readOnly
                disabled={!editorLink.enabled}
                aria-label="Editor share link"
                value={editorLink.enabled ? `${origin}/join/${editorLink.token}` : 'LINK OFF'}
                className={`flex-1 font-mono text-mono-md px-3 py-2 rounded border-[3px] border-border ${
                  editorLink.enabled
                    ? 'bg-light-surface text-light-on-surface'
                    : 'bg-muted text-on-muted'
                }`}
              />
              <Button
                variant="primary"
                size="sm"
                disabled={!editorLink.enabled}
                onClick={() => copyShareUrl(editorLink.token)}
              >
                <Copy size={14} aria-hidden="true" />
                <span>COPY</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!editorLink.enabled}
                onClick={() => {
                  setEditorLink((prev) => ({ ...prev, token: randomToken('ed') }));
                  toast.success('Editor link regenerated!');
                }}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>REGENERATE</span>
              </Button>
            </div>

            <p className="inline-flex items-center gap-1.5 font-label text-label-sm bg-light-surface px-3 py-1.5 rounded border-[2px] border-border self-start">
              <AlertTriangle size={15} aria-hidden="true" />
              <span>Anyone with this link can edit</span>
            </p>
          </article>
        </div>
      )}

      <footer className="flex items-center justify-end pt-3 border-t-[3px] border-border">
        <Button variant="primary" onClick={onClose}>
          DONE
        </Button>
      </footer>
    </Modal>
  );
}
