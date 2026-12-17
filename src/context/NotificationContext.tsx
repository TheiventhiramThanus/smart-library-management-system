import React, { createContext, useContext, useState, useEffect } from 'react';
import { LibraryNotification } from '../types';
import { INITIAL_NOTIFICATIONS } from '../data/mockReadingData';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface NotificationContextType {
  notifications: LibraryNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  addNotification: (notification: Omit<LibraryNotification, 'id' | 'date' | 'read'>) => void;
  toasts: ToastMessage[];
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const uid = currentUser?.id || 'guest';
  const role = currentUser?.role || 'guest';

  const getDefaultNotificationsForUser = (): LibraryNotification[] => {
    const isDemoAlex =
      currentUser?.email?.toLowerCase() === 'alex.morgan@university.edu' ||
      uid === 'user-student-1';

    if (isDemoAlex) {
      return INITIAL_NOTIFICATIONS;
    }

    if (role === 'admin') {
      return [
        {
          id: `notif-admin-1-${uid}`,
          title: 'Admin Console Active',
          message: `Welcome ${currentUser?.name || 'Administrator'}. Supabase PostgreSQL & ML Chatbot (45 docs, 823 vocab) are online.`,
          type: 'system',
          date: 'Just now',
          read: false,
        },
        {
          id: `notif-admin-2-${uid}`,
          title: 'Admin Master QR Pass Ready',
          message: `Your cryptographic Master Pass (${currentUser?.membershipId || 'LIB-ADM-0001'}) is active for staff verification.`,
          type: 'system',
          date: 'Today',
          read: false,
        },
      ];
    }

    if (role === 'librarian') {
      return [
        {
          id: `notif-lib-1-${uid}`,
          title: 'Circulation Desk Ready',
          message: `Welcome ${currentUser?.name || 'Librarian'}. QR Pass verification, ISBN auto-fetch & issue/return desk are active.`,
          type: 'system',
          date: 'Just now',
          read: false,
        },
        {
          id: `notif-lib-2-${uid}`,
          title: 'Overdue & Study Room Monitor',
          message: 'Automated 15-minute study room check-in sweep and 2-day due reminders are enabled.',
          type: 'task_deadline',
          date: 'Today',
          read: false,
        },
      ];
    }

    if (role === 'guest') {
      return [];
    }

    // Newly registered or logged-in student starts with ONLY their own personalized welcome notice
    return [
      {
        id: `notif-welcome-${uid}`,
        title: `Welcome to SmartLib AI, ${currentUser?.name || 'Scholar'}!`,
        message: `Your student account and Digital Library Pass (${currentUser?.membershipId || 'LIB-STU'}) are active. Explore 20 real books, Ask AI ML Chatbot, live voice reader & PDF downloads.`,
        type: 'system',
        date: 'Just now',
        read: false,
      },
    ];
  };

  const [notifications, setNotifications] = useState<LibraryNotification[]>(() => {
    const saved = localStorage.getItem(`smart_library_notifications_${uid}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return getDefaultNotificationsForUser();
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(`smart_library_notifications_${uid}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setNotifications(parsed);
          return;
        }
      } catch {}
    }
    setNotifications(getDefaultNotificationsForUser());
  }, [uid, role, currentUser?.name, currentUser?.membershipId]);

  useEffect(() => {
    localStorage.setItem(`smart_library_notifications_${uid}`, JSON.stringify(notifications));
  }, [notifications, uid]);

  const showToast = (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = `toast-${Date.now()}`;
    const newToast: ToastMessage = { id, title, message, type };
    setToasts(prev => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('Notifications Updated', 'All notices marked as read.', 'success');
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const addNotification = (notifData: Omit<LibraryNotification, 'id' | 'date' | 'read'>) => {
    const newNotif: LibraryNotification = {
      ...notifData,
      id: `notif-${Date.now()}`,
      date: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    showToast(notifData.title, notifData.message, 'info');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        removeNotification,
        addNotification,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
