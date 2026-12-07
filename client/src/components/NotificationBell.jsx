import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Check, Pencil, Share2, UserMinus, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';

const ICON_META = {
  shared: { Icon: Share2, bg: 'bg-secondary' },
  'role-changed': { Icon: Pencil, bg: 'bg-accent' },
  joined: { Icon: UserPlus, bg: 'bg-success' },
  removed: { Icon: UserMinus, bg: 'bg-danger' },
};

function formatTimeAgo(dateInput) {
  if (!dateInput) return 'Just now';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60 * 1000) return 'Just now';

  const mins = Math.floor(diffMs / (60 * 1000));
  if (mins < 60) return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleItemClick = async (item) => {
    if (!item.read) {
      await markAsRead(item._id);
    }
    setOpen(false);
    if (item.type === 'removed') {
      navigate('/');
      return;
    }
    if (item.document) {
      navigate(`/doc/${item.document}`);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        aria-expanded={open}
        className={`relative inline-flex items-center justify-center w-10 h-10 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000] cursor-pointer ${
          open ? 'bg-primary text-on-primary' : 'bg-light-surface text-light-on-surface'
        }`}
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1 inline-flex items-center justify-center rounded-full bg-danger text-on-danger border-[2px] border-border font-label text-label-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="absolute right-0 mt-3 w-80 sm:w-96 bg-light-surface text-light-on-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] overflow-hidden z-40"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 border-b-[3px] border-border bg-light-surface">
            <div className="flex items-center gap-2">
              <h2 className="font-headline text-title-md uppercase">NOTIFICATIONS</h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-danger text-on-danger border-[2px] border-border rounded font-label text-label-sm">
                  {unreadCount} NEW
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 bg-light-surface-alt text-light-on-surface font-label text-label-sm uppercase px-2.5 py-1 rounded border-[2px] border-border hover:bg-primary cursor-pointer"
              >
                <Check size={13} aria-hidden="true" />
                <span>MARK ALL READ</span>
              </button>
            )}
          </header>

          {notifications.length === 0 ? (
            <div className="p-6 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-muted text-on-muted rounded border-[3px] border-border flex items-center justify-center">
                <BellOff size={22} aria-hidden="true" />
              </div>
              <p className="font-headline text-title-md uppercase">NO NOTIFICATIONS YET</p>
              <p className="font-body text-body-md text-light-on-surface-alt">
                Updates when teammates share pads or change roles appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y-[3px] divide-border max-h-80 overflow-y-auto">
              {notifications.map((item) => {
                const meta = ICON_META[item.type] || ICON_META.shared;
                const Icon = meta.Icon;
                return (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`w-full text-left px-4 py-3 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                        item.read
                          ? 'bg-light-surface hover:bg-light-surface-alt'
                          : 'bg-primary/45 hover:bg-primary/65'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded ${meta.bg} text-border border-[2px] border-border shrink-0 mt-0.5`}
                        >
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-body text-body-md leading-snug">{item.message}</p>
                          <span className="font-label text-label-sm text-light-on-surface-alt uppercase">
                            {formatTimeAgo(item.createdAt)}
                          </span>
                        </div>
                      </div>
                      {!item.read && (
                        <span
                          className="w-3 h-3 rounded-full bg-danger border-[2px] border-border shrink-0 mt-1.5"
                          aria-label="Unread"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
