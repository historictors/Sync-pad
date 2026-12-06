import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, Share2 } from 'lucide-react';
import Quill from 'quill';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import AvatarStack from '../components/AvatarStack';
import Button from '../components/Button';
import ConnectionStatus from '../components/ConnectionStatus';
import Loader from '../components/Loader';
import NotificationBell from '../components/NotificationBell';
import RoleBadge from '../components/RoleBadge';
import SaveStatus from '../components/SaveStatus';
import ShareModal from '../components/ShareModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { connectSocket } from '../services/socket';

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
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('Untitled Document');
  const [role, setRole] = useState('viewer');
  const [docMeta, setDocMeta] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [isConnected, setIsConnected] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const editorHostRef = useRef(null);
  const quillRef = useRef(null);
  const socketRef = useRef(null);
  const roleRef = useRef('viewer');
  const initialContentRef = useRef({ ops: [] });
  const lastSavedTitleRef = useRef('Untitled Document');
  const hasUnsavedChangesRef = useRef(false);
  const saveTimerRef = useRef(null);
  const titleTimerRef = useRef(null);

  // Fetch document metadata (owner + collaborators) for ShareModal
  useEffect(() => {
    let active = true;
    async function loadMeta() {
      try {
        const res = await api.get(`/documents/${id}`);
        if (active) {
          setDocMeta(res.data.data);
        }
      } catch (_err) {
        // Access errors are handled via join-document acknowledgement below
      }
    }
    loadMeta();
    return () => {
      active = false;
    };
  }, [id]);

  // Connect Socket.IO, join room, sync changes, presence, and connection status
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) {
      navigate('/login', { replace: true });
      return undefined;
    }

    socketRef.current = socket;
    let active = true;

    const joinRoom = () => {
      socket.emit('join-document', id, (ack) => {
        if (!active) return;
        if (!ack?.ok) {
          toast.error(ack?.message || 'No access');
          navigate('/', { replace: true });
          return;
        }

        const nextTitle = ack.title || 'Untitled Document';
        setTitle(nextTitle);
        lastSavedTitleRef.current = nextTitle;
        setRole(ack.role);
        roleRef.current = ack.role;
        initialContentRef.current = ack.content || { ops: [] };
        hasUnsavedChangesRef.current = false;
        setSaveStatus('saved');
        setLoading(false);

        if (quillRef.current) {
          quillRef.current.setContents(initialContentRef.current, 'silent');
          if (ack.role === 'viewer') {
            quillRef.current.disable();
          } else {
            quillRef.current.enable();
          }
        }
      });
    };

    const handleConnect = () => {
      setIsConnected(true);
      joinRoom();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleConnectError = () => {
      setIsConnected(false);
    };

    const handleReceiveChanges = (delta) => {
      quillRef.current?.updateContents(delta, 'api');
    };

    const handleTitleUpdated = (nextTitle) => {
      setTitle(nextTitle);
      lastSavedTitleRef.current = nextTitle;
      setDocMeta((prev) => (prev ? { ...prev, title: nextTitle } : prev));
    };

    const handlePresence = (users) => {
      setOnlineUsers(Array.isArray(users) ? users : []);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('receive-changes', handleReceiveChanges);
    socket.on('title-updated', handleTitleUpdated);
    socket.on('presence', handlePresence);

    if (socket.connected) {
      setIsConnected(true);
      joinRoom();
    } else {
      setIsConnected(false);
    }

    return () => {
      active = false;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (titleTimerRef.current) {
        clearTimeout(titleTimerRef.current);
        titleTimerRef.current = null;
      }
      if (
        hasUnsavedChangesRef.current &&
        quillRef.current &&
        roleRef.current !== 'viewer'
      ) {
        socket.emit('save-document', quillRef.current.getContents());
        hasUnsavedChangesRef.current = false;
      }
      socket.emit('leave-document');
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('receive-changes', handleReceiveChanges);
      socket.off('title-updated', handleTitleUpdated);
      socket.off('presence', handlePresence);
      socketRef.current = null;
    };
  }, [id, navigate]);

  // Initialize Quill directly with useRef and useEffect after document loads
  useEffect(() => {
    if (loading || !editorHostRef.current) return;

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

    quill.setContents(initialContentRef.current || { ops: [] }, 'silent');
    if (roleRef.current === 'viewer') {
      quill.disable();
    } else {
      quill.enable();
    }

    const handleTextChange = (delta, _oldDelta, source) => {
      if (source !== 'user') return;
      if (roleRef.current === 'viewer') return;

      socketRef.current?.emit('send-changes', delta);
      hasUnsavedChangesRef.current = true;
      setSaveStatus('saving');

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        if (quillRef.current && roleRef.current !== 'viewer') {
          socketRef.current?.emit('save-document', quillRef.current.getContents());
          hasUnsavedChangesRef.current = false;
          setSaveStatus('saved');
        }
      }, 1500);
    };

    quill.on('text-change', handleTextChange);
    quillRef.current = quill;

    return () => {
      quill.off('text-change', handleTextChange);
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      quillRef.current = null;
      host.innerHTML = '';
    };
  }, [loading, id]);

  // Keep Quill enabled/disabled in sync with role
  useEffect(() => {
    if (!quillRef.current) return;
    if (role === 'viewer') {
      quillRef.current.disable();
    } else {
      quillRef.current.enable();
    }
  }, [role]);

  const commitTitle = (rawValue) => {
    const trimmed = (rawValue || '').trim();
    if (!trimmed) {
      setTitle(lastSavedTitleRef.current);
      return;
    }
    const bounded = trimmed.slice(0, 100);
    setTitle(bounded);
    if (bounded === lastSavedTitleRef.current) return;

    lastSavedTitleRef.current = bounded;
    socketRef.current?.emit('title-change', bounded);
    setDocMeta((prev) => (prev ? { ...prev, title: bounded } : prev));
  };

  const handleTitleChange = (e) => {
    const nextValue = e.target.value;
    setTitle(nextValue);

    if (titleTimerRef.current) {
      clearTimeout(titleTimerRef.current);
    }
    const trimmed = nextValue.trim();
    if (trimmed) {
      titleTimerRef.current = setTimeout(() => {
        commitTitle(nextValue);
      }, 600);
    }
  };

  const handleTitleBlur = () => {
    if (titleTimerRef.current) {
      clearTimeout(titleTimerRef.current);
      titleTimerRef.current = null;
    }
    commitTitle(title);
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handleAddCollaborator = async (docId, email, collabRole) => {
    try {
      const res = await api.post(`/documents/${docId}/collaborators`, {
        email: email.trim().toLowerCase(),
        role: collabRole,
      });
      setDocMeta((prev) => (prev ? { ...prev, collaborators: res.data.data } : prev));
      toast.success('Collaborator added');
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || 'Unable to add collaborator',
      };
    }
  };

  const handleUpdateRole = async (docId, userId, nextRole) => {
    try {
      const res = await api.put(`/documents/${docId}/collaborators/${userId}`, {
        role: nextRole,
      });
      setDocMeta((prev) => (prev ? { ...prev, collaborators: res.data.data } : prev));
      toast.success(`Updated role to ${nextRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleRemoveCollaborator = async (docId, userId) => {
    try {
      const res = await api.delete(`/documents/${docId}/collaborators/${userId}`);
      setDocMeta((prev) => (prev ? { ...prev, collaborators: res.data.data } : prev));
      toast.success('Removed collaborator');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove collaborator');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center">
        <Loader message="Loading..." subtitle="Connecting to live document." />
      </div>
    );
  }

  const isViewer = role === 'viewer';
  const isOwner = role === 'owner';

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
                  onBlur={handleTitleBlur}
                  onKeyDown={handleTitleKeyDown}
                  className="w-full bg-light-surface text-light-on-surface font-title text-title-md px-3.5 py-2 rounded border-[3px] border-border shadow-[4px_4px_0_#000] focus:outline-none focus:bg-light-surface-alt"
                />
              </label>
            )}

            <RoleBadge role={role} className="px-3 py-1" />

            {!isViewer && <SaveStatus status={saveStatus} />}
            <ConnectionStatus isConnected={isConnected} />
          </div>

          {/* Right: Presence AvatarStack + NotificationBell + Blue Share Button (Owner only) */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <AvatarStack
              users={onlineUsers}
              currentUserId={user?._id}
              size="md"
              showOnlineDot
              showTooltip
            />

            <NotificationBell />

            {isOwner && (
              <Button variant="blue" onClick={() => setIsShareOpen(true)}>
                <Share2 size={18} aria-hidden="true" />
                <span>SHARE</span>
              </Button>
            )}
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

      {/* Share Modal (Owner only) */}
      {isOwner && (
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          doc={docMeta || { _id: id, title, owner: user, collaborators: [] }}
          onAddCollaborator={handleAddCollaborator}
          onUpdateRole={handleUpdateRole}
          onRemoveCollaborator={handleRemoveCollaborator}
        />
      )}
    </div>
  );
}
