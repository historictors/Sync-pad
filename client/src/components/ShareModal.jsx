import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Copy,
  Eye,
  Info,
  Pencil,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import Avatar from './Avatar';
import Button from './Button';
import ConfirmDialog from './ConfirmDialog';
import Loader from './Loader';
import Modal from './Modal';
import RoleBadge from './RoleBadge';

export default function ShareModal({ isOpen, onClose, doc }) {
  const [activeTab, setActiveTab] = useState('invite'); // 'invite' | 'link'
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [owner, setOwner] = useState(doc?.owner || null);
  const [collaborators, setCollaborators] = useState(doc?.collaborators || []);
  const [invites, setInvites] = useState(doc?.invites || []);
  const [links, setLinks] = useState({
    viewer: { enabled: false, url: null },
    editor: { enabled: false, url: null },
  });
  const [regenRoleConfirm, setRegenRoleConfirm] = useState(null);

  const docId = doc?._id;

  const loadShareData = useCallback(async () => {
    if (!docId) return;
    setLoading(true);
    try {
      const [metaRes, linksRes] = await Promise.all([
        api.get(`/documents/${docId}`),
        api.get(`/documents/${docId}/links`),
      ]);
      const meta = metaRes.data.data;
      setOwner(meta.owner || null);
      setCollaborators(meta.collaborators || []);
      setInvites(meta.invites || []);
      setLinks(
        linksRes.data.data || {
          viewer: { enabled: false, url: null },
          editor: { enabled: false, url: null },
        }
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load sharing details');
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    if (isOpen) {
      loadShareData();
    } else {
      setEmail('');
      setRole('editor');
      setError('');
      setSubmitting(false);
      setBusyId(null);
      setActiveTab('invite');
      setRegenRoleConfirm(null);
    }
  }, [isOpen, loadShareData]);

  if (!doc) return null;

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
    try {
      const res = await api.post(`/documents/${docId}/collaborators`, {
        email: cleanEmail,
        role,
      });
      const { status, collaborators: nextCollabs, invites: nextInvites, warning } = res.data.data;
      setCollaborators(nextCollabs || []);
      setInvites(nextInvites || []);
      setEmail('');

      if (status === 'added') {
        toast.success(res.data.message || `Added ${cleanEmail} as ${role}`);
      } else {
        toast.success(res.data.message || `Invite sent to ${cleanEmail}`);
      }
      if (warning) {
        toast.warning(warning);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to share document');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setBusyId(userId);
    try {
      const res = await api.put(`/documents/${docId}/collaborators/${userId}`, {
        role: nextRole,
      });
      setCollaborators(res.data.data || []);
      toast.success(`Updated role to ${nextRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveCollaborator = async (userId) => {
    setBusyId(userId);
    try {
      const res = await api.delete(`/documents/${docId}/collaborators/${userId}`);
      setCollaborators(res.data.data || []);
      toast.success('Removed collaborator');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove collaborator');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelInvite = async (inviteId) => {
    setBusyId(inviteId);
    try {
      const res = await api.delete(`/documents/${docId}/invites/${inviteId}`);
      setInvites(res.data.data || []);
      toast.success('Pending invite cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel invite');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleLink = async (linkRole) => {
    const currentlyEnabled = links[linkRole]?.enabled;
    setBusyId(`link-${linkRole}`);
    try {
      const res = currentlyEnabled
        ? await api.delete(`/documents/${docId}/links/${linkRole}`)
        : await api.post(`/documents/${docId}/links/${linkRole}`);
      setLinks(res.data.data);
      toast.success(
        currentlyEnabled
          ? `${linkRole === 'editor' ? 'Editor' : 'Viewer'} link turned off`
          : `${linkRole === 'editor' ? 'Editor' : 'Viewer'} link enabled`
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update share link');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmRegenerate = async () => {
    if (!regenRoleConfirm) return;
    const targetRole = regenRoleConfirm;
    setRegenRoleConfirm(null);
    setBusyId(`link-${targetRole}`);
    try {
      const res = await api.post(`/documents/${docId}/links/${targetRole}`);
      setLinks(res.data.data);
      toast.success(`${targetRole === 'editor' ? 'Editor' : 'Viewer'} link regenerated`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to regenerate link');
    } finally {
      setBusyId(null);
    }
  };

  const copyShareUrl = async (url) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    } catch {
      toast.info(url);
    }
  };

  const renderLinkCard = ({ linkRole, title, bgClass, textClass, Icon, warningText, isDangerHint }) => {
    const info = links[linkRole] || { enabled: false, url: null };
    const isBusy = busyId === `link-${linkRole}`;

    return (
      <article
        className={`${bgClass} ${textClass} border-[3px] border-border rounded shadow-[4px_4px_0_#000] p-5 flex flex-col gap-4`}
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Icon size={20} aria-hidden="true" />
            <h3 className="font-title text-title-md uppercase">{title}</h3>
          </div>
          <button
            type="button"
            aria-pressed={info.enabled}
            disabled={isBusy}
            onClick={() => handleToggleLink(linkRole)}
            className={`px-3 py-1 rounded border-[3px] border-border font-label text-label-sm uppercase cursor-pointer disabled:opacity-60 ${
              info.enabled ? 'bg-success text-on-success' : 'bg-muted text-on-muted'
            }`}
          >
            {info.enabled ? 'ON' : 'LINK OFF'}
          </button>
        </header>

        <div className={`flex flex-col sm:flex-row gap-2.5 ${info.enabled ? '' : 'opacity-65'}`}>
          <input
            type="text"
            readOnly
            disabled={!info.enabled}
            aria-label={`${title} URL`}
            value={info.enabled && info.url ? info.url : 'LINK OFF'}
            className={`flex-1 font-mono text-mono-md px-3 py-2 rounded border-[3px] border-border ${
              info.enabled ? 'bg-light-surface text-light-on-surface' : 'bg-muted text-on-muted'
            }`}
          />
          <Button
            variant="primary"
            size="sm"
            disabled={!info.enabled || isBusy}
            onClick={() => copyShareUrl(info.url)}
          >
            <Copy size={14} aria-hidden="true" />
            <span>COPY</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!info.enabled || isBusy}
            onClick={() => setRegenRoleConfirm(linkRole)}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>REGENERATE</span>
          </Button>
        </div>

        <p className="inline-flex items-center gap-1.5 font-label text-label-sm bg-light-surface text-light-on-surface px-3 py-1.5 rounded border-[2px] border-border self-start">
          {isDangerHint ? (
            <AlertTriangle size={15} aria-hidden="true" />
          ) : (
            <Info size={15} aria-hidden="true" />
          )}
          <span>{warningText}</span>
        </p>
      </article>
    );
  };

  return (
    <>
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

        {loading ? (
          <Loader message="Loading..." subtitle="Fetching sharing settings." />
        ) : activeTab === 'invite' ? (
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
                {owner && (
                  <li className="flex flex-wrap items-center justify-between gap-3 bg-light-background border-[3px] border-border rounded p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar userId={owner._id} name={owner.name} size="md" />
                      <div className="min-w-0">
                        <p className="font-title text-title-md leading-tight truncate">
                          {owner.name}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-alt truncate">
                          {owner.email}
                        </p>
                      </div>
                    </div>
                    <RoleBadge role="owner" className="px-3 py-1" />
                  </li>
                )}

                {collaborators.map((collab) => {
                  const isEditor = collab.role === 'editor';
                  const isBusy = busyId === collab.user._id;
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
                          onClick={() => handleRemoveCollaborator(collab.user._id)}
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
            {invites.length > 0 && (
              <section className="flex flex-col gap-3">
                <h3 className="font-label text-label-lg uppercase text-light-on-surface-alt">
                  PENDING INVITES
                </h3>
                <ul className="flex flex-col gap-2.5 max-h-40 overflow-y-auto pr-1">
                  {invites.map((inv) => (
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
                          disabled={busyId === inv._id}
                          aria-label={`Cancel invite for ${inv.email}`}
                          onClick={() => handleCancelInvite(inv._id)}
                          className="px-3 py-1 bg-light-surface text-light-on-surface rounded border-[3px] border-border font-label text-label-sm uppercase hover:bg-danger cursor-pointer disabled:opacity-60"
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
            {renderLinkCard({
              linkRole: 'viewer',
              title: 'VIEWER LINK',
              bgClass: 'bg-viewer',
              textClass: 'text-on-viewer',
              Icon: Eye,
              warningText: 'Anyone with this link can view',
              isDangerHint: false,
            })}
            {renderLinkCard({
              linkRole: 'editor',
              title: 'EDITOR LINK',
              bgClass: 'bg-secondary',
              textClass: 'text-on-secondary',
              Icon: Pencil,
              warningText: 'Anyone with this link can edit',
              isDangerHint: true,
            })}
          </div>
        )}

        <footer className="flex items-center justify-end pt-3 border-t-[3px] border-border">
          <Button variant="primary" onClick={onClose}>
            DONE
          </Button>
        </footer>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(regenRoleConfirm)}
        onClose={() => setRegenRoleConfirm(null)}
        onConfirm={handleConfirmRegenerate}
        title="REGENERATE SHARE LINK"
        message="This will disable the old link immediately and generate a new one. Anyone using the old link will no longer be able to join."
        itemName={regenRoleConfirm ? `${regenRoleConfirm.toUpperCase()} LINK` : undefined}
        confirmLabel="REGENERATE"
      />
    </>
  );
}
