import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, History, Printer, Share2 } from 'lucide-react';
import Quill from 'quill';
import QuillCursors from 'quill-cursors';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import AvatarStack from '../components/AvatarStack';
import Button from '../components/Button';
import ConnectionStatus from '../components/ConnectionStatus';
import HistoryDrawer from '../components/HistoryDrawer';
import Loader from '../components/Loader';
import NotificationBell from '../components/NotificationBell';
import RoleBadge from '../components/RoleBadge';
import SaveStatus from '../components/SaveStatus';
import ShareModal from '../components/ShareModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { formatRelativeTime } from '../utils/formatRelativeTime';

function computeDocumentStats(rawText) {
  const normalized = (rawText || '').replace(/\n$/, '');
  const charCount = normalized.length;
  const trimmed = normalized.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, charCount, readingMinutes };
}

function formatTypingText(typingUsers) {
  if (!typingUsers.length) return '';
  if (typingUsers.length === 1) {
    return `${typingUsers[0].name} is typing...`;
  }
  const extraCount = typingUsers.length - 1;
  return `${typingUsers[0].name} and ${extraCount} ${extraCount === 1 ? 'other' : 'others'} are typing...`;
}

// Matches Avatar.jsx PALETTE hex colors
const AVATAR_HEX_PALETTE = [
  '#FFDE59', // primary
  '#FF90E8', // accent
  '#4D96FF', // secondary
  '#6BCB77', // success
  '#C9B6FF', // viewer
  '#FFA94D', // warning
];

function pickUserColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_HEX_PALETTE[hash % AVATAR_HEX_PALETTE.length];
}

if (!Quill.imports['modules/cursors']) {
  Quill.register('modules/cursors', QuillCursors);
}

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
  const { socket, isConnected } = useSocket();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('Untitled Document');
  const [role, setRole] = useState('viewer');
  const [docMeta, setDocMeta] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [stats, setStats] = useState({ wordCount: 0, charCount: 0, readingMinutes: 1 });
  const [lastEditedBy, setLastEditedBy] = useState(null);
  const [lastEditedAt, setLastEditedAt] = useState(null);
  const [, setTimeTick] = useState(0);
  const [typingUsers, setTypingUsers] = useState([]);

  const editorHostRef = useRef(null);
  const quillRef = useRef(null);
  const socketRef = useRef(null);
  const roleRef = useRef('viewer');
  const userIdRef = useRef(user?._id || null);
  userIdRef.current = user?._id || null;
  const userNameRef = useRef(user?.name || null);
  userNameRef.current = user?.name || null;
  const initialContentRef = useRef({ ops: [] });
  const lastSavedTitleRef = useRef('Untitled Document');
  const hasUnsavedChangesRef = useRef(false);
  const saveTimerRef = useRef(null);
  const titleTimerRef = useRef(null);
  const typingTimersRef = useRef(new Map());
  const lastTypingEmitRef = useRef(0);
  const remoteCursorsRef = useRef(new Map());
  const lastCursorEmitRef = useRef(0);
  const cursorThrottleTimerRef = useRef(null);
  const cursorReadTimerRef = useRef(null);
  const pendingCursorPayloadRef = useRef(null);

  // Fetch document metadata (owner + collaborators) for ShareModal
  useEffect(() => {
    let active = true;
    async function loadMeta() {
      try {
        const res = await api.get(`/documents/${id}`);
        if (active) {
          const data = res.data.data;
          setDocMeta(data);
          if (data.lastEditedBy !== undefined) {
            setLastEditedBy(data.lastEditedBy);
          }
          if (data.updatedAt) {
            setLastEditedAt(data.updatedAt);
          }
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

  // Refresh relative "Last edited" display periodically
  useEffect(() => {
    const timer = setInterval(() => setTimeTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  // Reuse shared Socket.IO connection, join room, sync changes, and presence
  useEffect(() => {
    if (!socket) return undefined;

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
        if (ack.lastEditedBy !== undefined) {
          setLastEditedBy(ack.lastEditedBy);
        }
        if (ack.updatedAt) {
          setLastEditedAt(ack.updatedAt);
        }
        initialContentRef.current = ack.content || { ops: [] };
        hasUnsavedChangesRef.current = false;
        setSaveStatus('saved');
        setLoading(false);

        if (quillRef.current) {
          quillRef.current.setContents(initialContentRef.current, 'silent');
          setStats(computeDocumentStats(quillRef.current.getText()));
          if (ack.role === 'viewer') {
            quillRef.current.disable();
          } else {
            quillRef.current.enable();
          }
        }
      });
    };

    const handleConnect = () => {
      joinRoom();
    };

    const handleReceiveChanges = (delta) => {
      quillRef.current?.updateContents(delta, 'api');
      quillRef.current?.getModule('cursors')?.update?.();
    };

    const handleTitleUpdated = (nextTitle) => {
      setTitle(nextTitle);
      lastSavedTitleRef.current = nextTitle;
      setDocMeta((prev) => (prev ? { ...prev, title: nextTitle } : prev));
    };

    const handleDocumentRestored = (content) => {
      const nextContent = content || { ops: [] };
      initialContentRef.current = nextContent;
      hasUnsavedChangesRef.current = false;
      setSaveStatus('saved');
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (quillRef.current) {
        quillRef.current.setContents(nextContent, 'silent');
        quillRef.current.getModule('cursors')?.update?.();
        setStats(computeDocumentStats(quillRef.current.getText()));
      }
      toast.info('Document restored to an earlier version');
    };

    const handlePresence = (users) => {
      const list = Array.isArray(users) ? users : [];
      setOnlineUsers(list);
      const onlineIds = new Set(list.map((u) => u.userId));
      for (const [uid, timer] of typingTimersRef.current.entries()) {
        if (!onlineIds.has(uid)) {
          clearTimeout(timer);
          typingTimersRef.current.delete(uid);
        }
      }
      setTypingUsers((prev) => prev.filter((u) => onlineIds.has(u.userId)));

      const cursors = quillRef.current?.getModule('cursors');
      for (const uid of Array.from(remoteCursorsRef.current.keys())) {
        if (!onlineIds.has(uid)) {
          remoteCursorsRef.current.delete(uid);
          cursors?.removeCursor(uid);
        }
      }
    };

    // Known demo limitation: cursor positions are plain indexes, so during simultaneous edits a remote cursor can be off by a character until the next move.
    const handleCursorUpdate = (payload) => {
      const { userId, name, index, length } = payload || {};
      if (!userId || userId === userIdRef.current) return;

      const range =
        typeof index === 'number' && typeof length === 'number' ? { index, length } : null;
      const color = pickUserColor(String(userId || name));
      remoteCursorsRef.current.set(userId, { name: name || 'Collaborator', color, range });

      const cursors = quillRef.current?.getModule('cursors');
      if (cursors) {
        const existing = cursors.cursors().find((c) => c.id === userId);
        if (!existing) {
          cursors.createCursor(userId, name || 'Collaborator', color);
        }
        cursors.moveCursor(userId, range);
      }
    };

    const handleCursorRemove = (userId) => {
      if (!userId) return;
      remoteCursorsRef.current.delete(userId);
      quillRef.current?.getModule('cursors')?.removeCursor(userId);
    };

    const handleUserTyping = (payload) => {
      const { userId, name } = payload || {};
      if (!userId || !name || userId === userIdRef.current) return;

      const existingTimer = typingTimersRef.current.get(userId);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      setTypingUsers((prev) => {
        if (prev.some((u) => u.userId === userId)) {
          return prev.map((u) => (u.userId === userId ? { userId, name } : u));
        }
        return [...prev, { userId, name }];
      });

      const timer = setTimeout(() => {
        typingTimersRef.current.delete(userId);
        setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      }, 2000);
      typingTimersRef.current.set(userId, timer);
    };

    socket.on('connect', handleConnect);
    socket.on('receive-changes', handleReceiveChanges);
    socket.on('title-updated', handleTitleUpdated);
    socket.on('presence', handlePresence);
    socket.on('user-typing', handleUserTyping);
    socket.on('document-restored', handleDocumentRestored);
    socket.on('cursor-update', handleCursorUpdate);
    socket.on('cursor-remove', handleCursorRemove);

    if (socket.connected) {
      joinRoom();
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
      for (const timer of typingTimersRef.current.values()) {
        clearTimeout(timer);
      }
      typingTimersRef.current.clear();
      setTypingUsers([]);
      lastTypingEmitRef.current = 0;
      if (cursorReadTimerRef.current) {
        clearTimeout(cursorReadTimerRef.current);
        cursorReadTimerRef.current = null;
      }
      if (cursorThrottleTimerRef.current) {
        clearTimeout(cursorThrottleTimerRef.current);
        cursorThrottleTimerRef.current = null;
      }
      lastCursorEmitRef.current = 0;
      remoteCursorsRef.current.clear();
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
      socket.off('receive-changes', handleReceiveChanges);
      socket.off('title-updated', handleTitleUpdated);
      socket.off('presence', handlePresence);
      socket.off('user-typing', handleUserTyping);
      socket.off('document-restored', handleDocumentRestored);
      socket.off('cursor-update', handleCursorUpdate);
      socket.off('cursor-remove', handleCursorRemove);
      socketRef.current = null;
    };
  }, [id, navigate, socket]);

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
        cursors: {
          transformOnTextChange: true,
        },
      },
    });

    quill.setContents(initialContentRef.current || { ops: [] }, 'silent');
    setStats(computeDocumentStats(quill.getText()));
    if (roleRef.current === 'viewer') {
      quill.disable();
    } else {
      quill.enable();
    }

    const cursorsModule = quill.getModule('cursors');
    if (cursorsModule) {
      for (const [uid, info] of remoteCursorsRef.current.entries()) {
        cursorsModule.createCursor(uid, info.name, info.color);
        cursorsModule.moveCursor(uid, info.range);
      }
    }

    // Known demo limitation: cursor positions are plain indexes, so during simultaneous edits a remote cursor can be off by a character until the next move.
    const emitCursorChange = (range) => {
      if (!socketRef.current) return;
      const payload = range ? { index: range.index, length: range.length } : null;
      const now = Date.now();
      const elapsed = now - lastCursorEmitRef.current;

      if (elapsed >= 100) {
        if (cursorThrottleTimerRef.current) {
          clearTimeout(cursorThrottleTimerRef.current);
          cursorThrottleTimerRef.current = null;
        }
        lastCursorEmitRef.current = now;
        socketRef.current.emit('cursor-change', payload);
        return;
      }

      pendingCursorPayloadRef.current = payload;
      if (!cursorThrottleTimerRef.current) {
        cursorThrottleTimerRef.current = setTimeout(() => {
          cursorThrottleTimerRef.current = null;
          lastCursorEmitRef.current = Date.now();
          socketRef.current?.emit('cursor-change', pendingCursorPayloadRef.current);
        }, 100 - elapsed);
      }
    };

    const handleSelectionChange = (range, _oldRange, source) => {
      if (source !== 'user') return;
      emitCursorChange(range);
    };

    const handleTextChange = (delta, _oldDelta, source) => {
      setStats(computeDocumentStats(quill.getText()));
      if (source !== 'user') return;
      if (roleRef.current === 'viewer') return;

      socketRef.current?.emit('send-changes', delta);
      hasUnsavedChangesRef.current = true;
      setSaveStatus('saving');

      // Defer reading selection until after Quill finishes processing DOM mutations and send-changes is queued
      if (cursorReadTimerRef.current) {
        clearTimeout(cursorReadTimerRef.current);
      }
      cursorReadTimerRef.current = setTimeout(() => {
        cursorReadTimerRef.current = null;
        if (quillRef.current === quill) {
          emitCursorChange(quill.getSelection());
        }
      }, 0);

      const now = Date.now();
      if (now - lastTypingEmitRef.current >= 1000) {
        lastTypingEmitRef.current = now;
        socketRef.current?.emit('typing');
      }

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        if (quillRef.current && roleRef.current !== 'viewer') {
          socketRef.current?.emit('save-document', quillRef.current.getContents());
          hasUnsavedChangesRef.current = false;
          setSaveStatus('saved');
          setLastEditedBy(userNameRef.current);
          setLastEditedAt(new Date().toISOString());
        }
      }, 1500);
    };

    quill.on('selection-change', handleSelectionChange);
    quill.on('text-change', handleTextChange);
    quillRef.current = quill;

    return () => {
      quill.off('selection-change', handleSelectionChange);
      quill.off('text-change', handleTextChange);
      if (cursorReadTimerRef.current) {
        clearTimeout(cursorReadTimerRef.current);
        cursorReadTimerRef.current = null;
      }
      if (cursorThrottleTimerRef.current) {
        clearTimeout(cursorThrottleTimerRef.current);
        cursorThrottleTimerRef.current = null;
      }
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      cursorsModule?.destroy?.();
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
  const typingText = formatTypingText(typingUsers);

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
            {typingText && (
              <span
                aria-live="polite"
                data-testid="typing-indicator"
                className="no-print inline-flex items-center bg-primary text-on-primary border-[3px] border-border rounded px-2.5 py-0.5 font-label text-label-sm uppercase"
              >
                {typingText}
              </span>
            )}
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

            <Button variant="secondary" onClick={() => window.print()}>
              <Printer size={18} aria-hidden="true" />
              <span>PRINT / PDF</span>
            </Button>

            {!isViewer && (
              <Button variant="secondary" onClick={() => setIsHistoryOpen(true)}>
                <History size={18} aria-hidden="true" />
                <span>HISTORY</span>
              </Button>
            )}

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
        <h1 className="print-doc-title">{title}</h1>

        <div
          ref={editorHostRef}
          className={`syncpad-quill-wrapper ${isViewer ? 'is-readonly' : ''}`}
        />

        <footer
          aria-label="Document stats"
          className="no-print max-w-4xl w-full mx-auto mt-5 bg-light-surface text-light-on-surface border-[3px] border-border rounded shadow-[4px_4px_0_#000] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-primary text-on-primary border-[3px] border-border rounded px-2.5 py-0.5 font-label text-label-sm uppercase">
              {stats.wordCount} {stats.wordCount === 1 ? 'word' : 'words'}
            </span>
            <span className="bg-light-surface-alt text-light-on-surface border-[3px] border-border rounded px-2.5 py-0.5 font-label text-label-sm uppercase">
              {stats.charCount} {stats.charCount === 1 ? 'char' : 'chars'}
            </span>
            <span className="bg-viewer text-on-viewer border-[3px] border-border rounded px-2.5 py-0.5 font-label text-label-sm uppercase">
              {stats.readingMinutes} min read
            </span>
          </div>

          <p className="font-mono text-mono-md text-light-on-surface-alt">
            Last edited {formatRelativeTime(lastEditedAt || docMeta?.updatedAt)} by{' '}
            <span className="font-bold text-light-on-surface">
              {lastEditedBy || docMeta?.owner?.name || 'Unknown'}
            </span>
          </p>
        </footer>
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

      {/* Version History Side Panel (Owner and Editor only) */}
      {!isViewer && (
        <HistoryDrawer
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          documentId={id}
        />
      )}
    </div>
  );
}
