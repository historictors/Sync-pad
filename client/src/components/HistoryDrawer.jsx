import { useCallback, useEffect, useState } from 'react';
import { History, Plus, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatRelativeTime } from '../utils/formatRelativeTime';
import Button from './Button';
import ConfirmDialog from './ConfirmDialog';

export default function HistoryDrawer({ isOpen, onClose, documentId }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState(null);

  const loadVersions = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const res = await api.get(`/documents/${documentId}/versions`);
      setVersions(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load version history');
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    if (!isOpen) return;
    loadVersions();
  }, [isOpen, loadVersions]);

  useEffect(() => {
    if (!isOpen || restoreTarget) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, restoreTarget, onClose]);

  if (!isOpen) return null;

  const handleSaveVersion = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await api.post(`/documents/${documentId}/versions`);
      toast.success('Version saved');
      await loadVersions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save version');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!restoreTarget || restoring) return;
    setRestoring(true);
    try {
      await api.post(`/documents/${documentId}/versions/${restoreTarget._id}/restore`);
      setRestoreTarget(null);
      await loadVersions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to restore version');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-40 flex justify-end bg-black/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Version history"
        className="w-full max-w-md h-full bg-light-surface text-light-on-surface border-l-[3px] border-border shadow-[-6px_0_0_#000] flex flex-col"
      >
        <header className="flex items-center justify-between gap-3 p-5 border-b-[3px] border-border">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-10 h-10 bg-primary text-on-primary rounded border-[3px] border-border shrink-0">
              <History size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md uppercase truncate">
                VERSION HISTORY
              </h2>
              <p className="font-body text-body-md text-light-on-surface-alt truncate">
                Latest 20 snapshots
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close history panel"
            className="inline-flex items-center justify-center w-9 h-9 bg-light-surface text-light-on-surface rounded border-[3px] border-border hover:bg-muted cursor-pointer shrink-0"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="p-5 border-b-[3px] border-border bg-light-surface-alt">
          <Button
            variant="primary"
            className="w-full"
            disabled={saving}
            onClick={handleSaveVersion}
          >
            <Plus size={18} aria-hidden="true" />
            <span>{saving ? 'SAVING...' : 'SAVE VERSION'}</span>
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {loading ? (
            <p className="font-label text-label-lg uppercase text-center py-8">
              LOADING VERSIONS...
            </p>
          ) : versions.length === 0 ? (
            <div className="bg-light-surface-alt border-[3px] border-border rounded p-5 text-center">
              <p className="font-title text-title-md uppercase">NO VERSIONS YET</p>
              <p className="font-body text-body-md text-light-on-surface-alt mt-1">
                Auto-saves create snapshots every 5 minutes, or save one manually above.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {versions.map((version) => (
                <li
                  key={version._id}
                  className="bg-light-surface-alt border-[3px] border-border rounded shadow-[4px_4px_0_#000] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-title text-title-md leading-tight truncate">
                      {formatRelativeTime(version.createdAt)}
                    </p>
                    <p className="font-mono text-mono-md text-light-on-surface-alt truncate">
                      {new Date(version.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · By {version.savedBy?.name || 'Unknown'}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRestoreTarget(version)}
                    className="shrink-0"
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>RESTORE</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <ConfirmDialog
        isOpen={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleConfirmRestore}
        title="RESTORE VERSION"
        message="Restore this version? A snapshot of the current document will be saved first."
        itemName={
          restoreTarget
            ? `${formatRelativeTime(restoreTarget.createdAt)} - ${restoreTarget.savedBy?.name || 'Unknown'}`
            : ''
        }
        confirmLabel={restoring ? 'RESTORING...' : 'RESTORE'}
        icon={RotateCcw}
        iconBg="bg-warning"
        confirmVariant="primary"
      />
    </div>
  );
}
