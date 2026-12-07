import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, token } = useAuth();

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sharedRefreshKey, setSharedRefreshKey] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.get('/notifications');
      const data = res.data.data || {};
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (_err) {
      // Ignore transient fetch errors
    }
  }, [token, user]);

  useEffect(() => {
    if (!user || !token) {
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }

    const activeSocket = connectSocket();
    setSocket(activeSocket);
    refreshNotifications();

    if (!activeSocket) return undefined;

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleConnectError = () => {
      setIsConnected(false);
    };

    const handleNotification = (notif) => {
      if (!notif) return;

      setNotifications((prev) => {
        if (prev.some((item) => item._id === notif._id)) {
          return prev;
        }
        return [notif, ...prev].slice(0, 30);
      });
      setUnreadCount((prev) => prev + 1);

      toast(notif.message || 'New notification', {
        icon: <Bell size={16} aria-hidden="true" />,
        style: {
          background: '#FFDE59',
          color: '#000000',
        },
      });

      if (notif.type === 'shared' || notif.type === 'removed') {
        setSharedRefreshKey((prev) => prev + 1);
      }
    };

    setIsConnected(activeSocket.connected);
    activeSocket.on('connect', handleConnect);
    activeSocket.on('disconnect', handleDisconnect);
    activeSocket.on('connect_error', handleConnectError);
    activeSocket.on('notification', handleNotification);

    return () => {
      activeSocket.off('connect', handleConnect);
      activeSocket.off('disconnect', handleDisconnect);
      activeSocket.off('connect_error', handleConnectError);
      activeSocket.off('notification', handleNotification);
    };
  }, [user, token, refreshNotifications]);

  const markAsRead = async (notificationId) => {
    try {
      const res = await api.put(`/notifications/${notificationId}/read`);
      const nextUnread = res.data.data?.unreadCount;
      setNotifications((prev) =>
        prev.map((item) => (item._id === notificationId ? { ...item, read: true } : item))
      );
      if (typeof nextUnread === 'number') {
        setUnreadCount(nextUnread);
      } else {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (_err) {
      // Ignore error
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch (_err) {
      // Ignore error
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        notifications,
        unreadCount,
        sharedRefreshKey,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used inside SocketProvider');
  }
  return ctx;
}
