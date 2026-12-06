import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, Share2 } from 'lucide-react';
import Quill from 'quill';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import AvatarStack from '../components/AvatarStack';
import Button from '../components/Button';
import ConnectionStatus from '../components/ConnectionStatus';
import EmptyState from '../components/EmptyState';
import RoleBadge from '../components/RoleBadge';
import SaveStatus from '../components/SaveStatus';
import ShareModal from '../components/ShareModal';
import { useDocuments } from '../context/DocumentsContext';
import { MOCK_ONLINE_USERS } from '../data/sampleData';

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'code-block'],
  ['link'],
  ['clean'],
];

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getDocumentById,
    updateDocumentTitle,
    updateDocumentContent,
    addCollaborator,
    updateCollaboratorRole,
    removeCollaborator,
  } = useDocuments();

  const doc = getDocumentById(id);

  const [title, setTitle] = useState(doc?.title || 'Untitled Document');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [isShareOpen, setIsShareOpen] = useState(false);

  // TODO: Remove temporary role switcher and offline simulator once backend integration is complete.
  const [previewRole, setPreviewRole] = useState(doc?.role || 'owner');
  const [isConnected, setIsConnected] = useState(true);

  const editorHostRef = useRef(null);
  const quillRef = useRef(null);
  const saveTimerRef = useRef(null);
  const titleTimerRef = useRef(null);

  // Sync local title and role when switching documents
  useEffect(() => {
    if (doc) {
      setTitle(doc.title);
      setPreviewRole(doc.role);
    }
  }, [doc?._id]);

  // Initialize Quill directly via useRef and useEffect
  useEffect(() => {
    if (!doc || !editorHostRef.current) return;

    const host = editorHostRef.current;
    host.innerHTML = '';

    const editorEl = document.createElement('div');
    host.appendChild(editorEl);

    const quill = new Quill(editorEl, {
      theme: 'snow',
      placeholder: 'Start writing your collaborative document...',
      modules: {
        toolbar: TOOLBAR_OPTIONS,
      },
    });

    if (doc.content) {
      quill.setContents(doc.content, 'silent');
    }

    if (previewRole === 'viewer') {
      quill.disable();
    } else {
      quill.enable();
    }

    const handleTextChange = (_delta, _oldDelta, source) => {
      if (source !== 'user') return;
      setSaveStatus('saving');
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        updateDocumentContent(doc._id, quill.getContents());
        setSaveStatus('saved');
      }, 750);
    };

    quill.on('text-change', handleTextChange);
    quillRef.current = quill;

    return () => {
      quill.off('text-change', handleTextChange);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
      quillRef.current = null;
      host.innerHTML = '';
    };
  }, [doc?._id]);

  // Toggle Quill enabled/disabled when temporary role switcher changes
  useEffect(() => {
    if (!quillRef.current) return;
    if (previewRole === 'viewer') {
      quillRef.current.disable();
    } else {
      quillRef.current.enable();
    }
  }, [previewRole]);

  if (!doc) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center p-6">
        <EmptyState
          title="DOCUMENT NOT FOUND"
          description="This document does not exist or may have been deleted."
          actionLabel="BACK TO DASHBOARD"
          onAction={() => navigate('/')}
          iconBg="bg-danger"
        />
      </div>
    );
  }

  const isViewer = previewRole === 'viewer';
  const isOwner = previewRole === 'owner';

  const handleTitleChange = (e) => {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    setSaveStatus('saving');

    if (titleTimerRef.current) {
      clearTimeout(titleTimerRef.current);
    }
    titleTimerRef.current = setTimeout(() => {
      updateDocumentTitle(doc._id, nextTitle);
      setSaveStatus('saved');
    }, 600);
  };

  const handleAddCollaborator = (docId, email, role) => {
    const result = addCollaborator(docId, email, role);
    if (result.ok) {
      toast.success(`Shared with ${result.user.name} as ${role}`);
    }
    return result;
  };

  const handleUpdateRole = (docId, userId, nextRole) => {
    updateCollaboratorRole(docId, userId, nextRole);
    toast.success(`Updated role to ${nextRole}`);
  };

  const handleRemoveCollaborator = (docId, userId) => {
    removeCollaborator(docId, userId);
    toast.success('Removed collaborator');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      {/* Full-Width Pink Read-Only Banner for Viewer */}
      {isViewer && (
        <div
          role="status"
          className="w-full bg-accent text-on-accent border-b-[3px] border-border px-4 py-2.5 flex items-center justify-center gap-2 text-center"
        >
          <Eye size={20} className="shrink-0" aria-hidden="true" />
          <p className="font-label text-label-lg uppercase">
            VIEW ONLY: You can read this document but not edit it
          </p>
        </div>
      )}

      {/* Editor Top Bar */}
      <header className="bg-light-surface text-light-on-surface border-b-[3px] border-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Left: Back + Title + Status Chips */}
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 bg-light-surface text-light-on-surface font-label text-label-lg uppercase px-3.5 py-2 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000] shrink-0"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>DASHBOARD</span>
            </Link>

            {isViewer ? (
              <h1 className="font-headline text-headline-md uppercase px-2 truncate">
                {title}
              </h1>
            ) : (
              <label className="flex-1 max-w-sm min-w-[200px]">
                <span className="sr-only">Document title</span>
                <input
                  type="text"
                  value={title}
                  maxLength={100}
                  onChange={handleTitleChange}
                  className="w-full bg-light-surface text-light-on-surface font-title text-title-md px-3.5 py-2 rounded border-[3px] border-border shadow-[4px_4px_0_#000] focus:outline-none focus:bg-light-surface-alt"
                />
              </label>
            )}

            <RoleBadge role={previewRole} className="px-3 py-1" />

            {!isViewer && <SaveStatus status={saveStatus} />}
            <ConnectionStatus isConnected={isConnected} />
          </div>

          {/* Right: Presence AvatarStack + Blue Share Button (Owner only) */}
          <div className="flex items-center gap-4 shrink-0">
            <AvatarStack users={MOCK_ONLINE_USERS} size="md" showOnlineDot showTooltip />

            {isOwner && (
              <Button variant="blue" onClick={() => setIsShareOpen(true)}>
                <Share2 size={18} aria-hidden="true" />
                <span>SHARE</span>
              </Button>
            )}
          </div>
        </div>

        {/* TODO: Remove temporary demo role switcher & connection preview bar in backend integration step */}
        <div className="bg-light-surface-alt border-t-[3px] border-border px-4 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-label-sm font-label uppercase">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-on-muted">Demo Role Preview:</span>
              {['owner', 'editor', 'viewer'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setPreviewRole(r)}
                  className={`px-2.5 py-1 rounded border-[2px] border-border cursor-pointer ${
                    previewRole === r
                      ? 'bg-primary text-on-primary shadow-[2px_2px_0_#000]'
                      : 'bg-light-surface text-light-on-surface hover:bg-muted'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsConnected((prev) => !prev)}
              className="px-2.5 py-1 rounded border-[2px] border-border bg-light-surface hover:bg-warning cursor-pointer"
            >
              {isConnected ? 'Preview Reconnecting' : 'Restore Connection'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Writing Canvas */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col">
        <div
          ref={editorHostRef}
          className={`syncpad-quill-wrapper ${isViewer ? 'is-readonly' : ''}`}
        />
      </main>

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        doc={doc}
        onAddCollaborator={handleAddCollaborator}
        onUpdateRole={handleUpdateRole}
        onRemoveCollaborator={handleRemoveCollaborator}
      />
    </div>
  );
}
