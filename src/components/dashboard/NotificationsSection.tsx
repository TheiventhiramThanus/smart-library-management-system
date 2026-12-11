import React, { useState, useMemo } from 'react';
import { useNotification } from '../../context/NotificationContext';
import {
  Bell,
  CheckCircle2,
  Clock,
  BookOpen,
  Trophy,
  Target,
  Sparkles,
  Search,
  Filter,
  Trash2,
  Settings,
  X,
  AlertCircle
} from 'lucide-react';

interface NotificationsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const NotificationsSection: React.FC<NotificationsSectionProps> = ({ navigate }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications, showToast } = useNotification();

  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | 'reminder' | 'goal' | 'task' | 'availability' | 'recommendation' | 'system' | 'achievement'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Extended mock notification items for rich presentation
  const [notificationList, setNotificationList] = useState([
    {
      id: 'notif-1',
      title: 'Reading Task Deadline Approaching',
      message: 'Chapter 5 of "Designing Data-Intensive Applications" is due tomorrow at 18:00.',
      type: 'task',
      read: false,
      timestamp: '10 minutes ago'
    },
    {
      id: 'notif-2',
      title: 'Achievement Unlocked: Marathon Reader!',
      message: 'You have read over 2,500 total pages. Claim your Level 7 Scholar honor badge.',
      type: 'achievement',
      read: false,
      timestamp: '2 hours ago'
    },
    {
      id: 'notif-3',
      title: 'Goal Progress Update',
      message: 'You are 72% complete with your 2026 Academic Reading Goal (18/25 books).',
      type: 'goal',
      read: true,
      timestamp: '1 day ago'
    },
    {
      id: 'notif-4',
      title: 'Book Availability Alert',
      message: 'Physical Hardcover edition of "Computer Networks" is now checked back into the main library.',
      type: 'availability',
      read: true,
      timestamp: '2 days ago'
    },
    {
      id: 'notif-5',
      title: 'New AI Recommendations Available',
      message: 'Based on your interest in distributed consensus, 4 new systems design monographs were curated.',
      type: 'recommendation',
      read: true,
      timestamp: '3 days ago'
    },
    {
      id: 'notif-6',
      title: 'Daily Reading Reminder',
      message: 'Keep your 14-day reading streak alive! Spend 20 minutes with your current book.',
      type: 'reminder',
      read: true,
      timestamp: '4 days ago'
    }
  ]);

  const handleMarkRead = (id: string) => {
    setNotificationList(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    markAsRead(id);
    showToast('Marked as Read', 'Notification status updated.', 'info');
  };

  const handleMarkAllRead = () => {
    setNotificationList(prev => prev.map(n => ({ ...n, read: true })));
    markAllAsRead();
    showToast('All Read', 'All notifications marked as read.', 'success');
  };

  const handleDelete = (id: string) => {
    setNotificationList(prev => prev.filter(n => n.id !== id));
    showToast('Removed', 'Notification dismissed.', 'info');
  };

  const handleClearAll = () => {
    setNotificationList([]);
    clearNotifications();
    showToast('Cleared', 'Notification inbox cleared.', 'info');
  };

  const filteredNotifications = useMemo(() => {
    return notificationList.filter(n => {
      if (activeTypeFilter !== 'all' && n.type !== activeTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!n.title.toLowerCase().includes(q) && !n.message.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [notificationList, activeTypeFilter, searchQuery]);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'achievement': return Trophy;
      case 'goal': return Target;
      case 'task': return Clock;
      case 'availability': return BookOpen;
      case 'recommendation': return Sparkles;
      case 'reminder': return Bell;
      default: return AlertCircle;
    }
  };

  const currentUnread = notificationList.filter(n => !n.read).length;

  return (
    <div className="space-y-6" id="notifications-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Bell className="w-4 h-4 text-white" />
              26. User Notification Center & Telemetry Alerts
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Notification Inbox ({currentUnread} Unread)</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Real-time notices for study reminders, task deadlines, reservation alerts, and milestone honors.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark All as Read</span>
            </button>
            <button
              onClick={handleClearAll}
              className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Clear Inbox"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Type Filter Buttons */}
        <div className="pt-2 border-t border-neutral-800 flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Alerts' },
            { id: 'task', label: 'Task Deadlines' },
            { id: 'achievement', label: 'Achievements' },
            { id: 'goal', label: 'Goal Updates' },
            { id: 'availability', label: 'Availability' },
            { id: 'recommendation', label: 'Recommendations' },
            { id: 'reminder', label: 'Reminders' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTypeFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                activeTypeFilter === tab.id
                  ? 'bg-white text-black border-white'
                  : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex items-center gap-3 shadow-xs">
        <Search className="w-4 h-4 text-black" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search notifications by keywords..."
          className="w-full text-xs font-bold text-black focus:outline-hidden"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="text-black">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map(n => {
            const Icon = getIconForType(n.type);

            return (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all shadow-xs ${
                  n.read ? 'bg-white hover:bg-neutral-50' : 'bg-neutral-50 border-black'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className={`p-2.5 rounded-xl border-2 border-black shrink-0 ${
                    n.read ? 'bg-neutral-100 text-black' : 'bg-black text-white'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-sm text-black truncate">{n.title}</h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-black shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed font-medium">{n.message}</p>
                    <span className="text-[10px] font-mono font-bold text-neutral-500 block pt-0.5">
                      {n.timestamp}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0">
                  {!n.read && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors cursor-pointer border border-black"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Dismiss Notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <Bell className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">Inbox is clean</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            You are caught up with all reading alerts, task milestones, and notifications.
          </p>
        </div>
      )}
    </div>
  );
};
