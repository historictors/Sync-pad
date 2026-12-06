import { FileEdit, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import Button from './Button';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-light-surface text-light-on-surface border-b-[3px] border-border sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 bg-primary text-on-primary px-4 py-1.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000]"
        >
          <FileEdit size={22} aria-hidden="true" />
          <span className="font-headline text-headline-md uppercase">SYNCPAD</span>
        </Link>

        {user && (
          <div className="flex items-center gap-3">
            <NotificationBell />

            <div className="inline-flex items-center gap-2 bg-light-background px-3 py-1.5 rounded border-[3px] border-border">
              <Avatar userId={user._id} name={user.name} color={user.color || 'bg-secondary'} size="xs" />
              <span className="font-label text-label-lg uppercase">{user.name}</span>
            </div>

            <Button variant="danger" size="md" onClick={handleLogout} className="px-4 py-2">
              <LogOut size={18} aria-hidden="true" />
              <span>Logout</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
