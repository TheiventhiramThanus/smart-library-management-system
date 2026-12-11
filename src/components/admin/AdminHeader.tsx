import React, { useState, useEffect } from 'react';
import {
  Shield,
  Search,
  Bell,
  Plus,
  Clock,
  Globe,
  LogOut,
  ChevronDown,
  Sparkles,
  Settings,
  BookOpen,
  UserPlus,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Send,
  Layers,
  X,
  ExternalLink,
  Activity,
  Calendar,
  Sun,
  Moon
} from 'lucide-react';
import { User, UserRole } from '../../types';
import { useTheme } from '../../context/ThemeContext';

interface AdminHeaderProps {
  currentUser: User | null;
  currentRole: UserRole;
  onSignOut: () => void;
  onNavigate?: (route: string, param?: string) => void;
  onOpenQuickAction: (actionType: 'add_book' | 'add_author' | 'add_category' | 'add_resource' | 'add_user' | 'send_notification' | 'generate_report') => void;
  onGlobalSearch: (query: string) => void;
  onToggleMobileNav?: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentUser,
  currentRole,
  onSignOut,
  onNavigate,
  onOpenQuickAction,
  onGlobalSearch,
  onToggleMobileNav
}) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Low Inventory Warning',
      message: 'Designing Data-Intensive Applications has 0 available physical copies.',
      time: '12m ago',
      type: 'warning',
      unread: true
    },
    {
      id: 'notif-2',
      title: 'New Scholar Verification',
      message: 'Alex Mercer (CS Department) requested elevated student access.',
      time: '45m ago',
      type: 'info',
      unread: true
    },
    {
      id: 'notif-3',
      title: 'Circulation Fine Notice',
      message: '3 overdue loans flagged for automatic fine schedule calculation.',
      time: '2h ago',
      type: 'alert',
      unread: true
    },
    {
      id: 'notif-4',
      title: 'AI Re-ranking Batch Completed',
      message: 'Semantic vectors updated across 12,400 catalog query associations.',
      time: '5h ago',
      type: 'success',
      unread: false
    }
  ]);

  // Live Digital Clock
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        })
      );
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
      );
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onGlobalSearch(searchQuery.trim());
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-black/10 px-4 sm:px-6 lg:px-8 py-3 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Brand / Admin Identity */}
        <div className="flex items-center gap-3 min-w-0">
          {onToggleMobileNav && (
            <button
              onClick={onToggleMobileNav}
              className="md:hidden p-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white text-slate-900 cursor-pointer shadow-xs"
              aria-label="Toggle navigation"
            >
              <Activity className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black border border-white/20 shrink-0 shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-slate-900 tracking-tight">
                  Admin<span className="underline decoration-2">Console</span>
                </span>
                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-slate-900 text-white uppercase shadow-xs">
                  {currentRole === 'admin' ? 'SUPERUSER' : 'STAFF'}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-semibold truncate">
                Welcome back, <span className="font-black text-slate-900 underline">{currentUser?.name || 'Administrator'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Center: Global Search Bar & Live Clock */}
        <div className="hidden md:flex items-center gap-3 flex-1 max-w-xl mx-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                onGlobalSearch(e.target.value);
              }}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              placeholder="Global Search: books, authors, users, categories, digital DOI..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder:text-slate-400 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onGlobalSearch('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-black hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Current Live Date/Time Badge */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-black bg-slate-50 text-xs font-black text-black shrink-0 font-mono shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-black animate-pulse" />
            <span>{currentTime || '00:00:00'}</span>
            <span className="text-black/30">|</span>
            <Calendar className="w-3.5 h-3.5 text-black" />
            <span className="text-[11px]">{currentDate || 'Today'}</span>
          </div>
        </div>

        {/* Right: Quick Actions, Notifications, Profile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Quick Actions Dropdown Button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowQuickMenu(!showQuickMenu);
                setShowNotifications(false);
                setShowProfileMenu(false);
              }}
              className="px-3 sm:px-4 py-2 rounded-xl bg-black text-white hover:bg-neutral-800 text-xs font-black flex items-center gap-1.5 border-2 border-black transition-all shadow-xs cursor-pointer"
              id="admin-quick-actions-trigger"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Actions</span>
              <ChevronDown className="w-3 h-3 ml-0.5" />
            </button>

            {showQuickMenu && (
              <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-black/10 mb-1">
                  Management Shortcuts
                </div>
                <button
                  onClick={() => {
                    onOpenQuickAction('add_book');
                    setShowQuickMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Add New Book</span>
                </button>
                <button
                  onClick={() => {
                    onOpenQuickAction('add_author');
                    setShowQuickMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Add New Author</span>
                </button>
                <button
                  onClick={() => {
                    onOpenQuickAction('add_category');
                    setShowQuickMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                >
                  <Layers className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
                <button
                  onClick={() => {
                    onOpenQuickAction('add_resource');
                    setShowQuickMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Add Digital Resource</span>
                </button>
                <button
                  onClick={() => {
                    onOpenQuickAction('add_user');
                    setShowQuickMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add User / Scholar</span>
                </button>
                <div className="border-t border-black/10 my-1 pt-1">
                  <button
                    onClick={() => {
                      onOpenQuickAction('send_notification');
                      setShowQuickMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Broadcast Notification</span>
                  </button>
                  <button
                    onClick={() => {
                      onOpenQuickAction('generate_report');
                      setShowQuickMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Generate Analytics Report</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme Option Switcher */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white text-slate-900 text-xs font-black cursor-pointer transition-colors shadow-2xs"
            title={isDarkMode ? 'Switch to Light Theme (Black Borders & Fonts)' : 'Switch to Dark Black Theme (White Borders & Fonts)'}
            id="admin-theme-toggle-btn"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-900" />
                <span className="hidden md:inline">Dark Mode</span>
              </>
            )}
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowQuickMenu(false);
                setShowProfileMenu(false);
              }}
              className="relative p-2.5 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white text-slate-900 cursor-pointer transition-colors shadow-2xs"
              title="System Notifications"
              id="admin-notifications-bell"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-mono font-black flex items-center justify-center border-2 border-white shadow">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white/90 backdrop-blur-2xl border border-white/80 rounded-3xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-3 border-b border-black/10">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-slate-900" />
                    <span className="font-black text-sm text-slate-900">System Notifications</span>
                    <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded-full bg-slate-900 text-white">
                      {unreadCount} New
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[11px] font-black text-slate-900 underline hover:text-slate-600 cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="divide-y divide-black/5 max-h-80 overflow-y-auto my-2 space-y-1">
                  {notifications.map(n => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-2xl transition-colors ${
                        n.unread ? 'bg-indigo-50/60 border border-black/10' : 'bg-white/50 opacity-90'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-black text-xs text-slate-900">
                          {n.type === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                          {n.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                          <span>{n.title}</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium mt-1 leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-black/10 text-center">
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-xs font-black text-slate-900 hover:underline cursor-pointer"
                  >
                    Close Notification Tray
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Public Portal Switcher */}
          {onNavigate && (
            <button
              onClick={() => onNavigate('home')}
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white text-xs font-black text-slate-900 transition-colors cursor-pointer shadow-2xs"
              title="Return to Student Portal"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Public Portal</span>
            </button>
          )}

          {/* Admin Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
                setShowQuickMenu(false);
              }}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white transition-colors cursor-pointer shadow-2xs"
              id="admin-profile-menu-trigger"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={currentUser?.name || 'Admin'}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-black/10"
              />
              <span className="text-xs font-black text-slate-900 hidden sm:inline max-w-[100px] truncate">
                {currentUser?.name || 'Admin'}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-900" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white/90 backdrop-blur-2xl border border-white/80 rounded-3xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-3 pb-3 border-b border-black/10">
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                    alt="Profile"
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-black/10"
                  />
                  <div className="min-w-0">
                    <p className="font-black text-xs text-slate-900 truncate">{currentUser?.name || 'Administrator'}</p>
                    <p className="text-[11px] text-slate-600 font-bold truncate">{currentUser?.email || 'admin@university.edu'}</p>
                    <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-slate-900 text-white mt-1 inline-block">
                      Level 4 Clearance
                    </span>
                  </div>
                </div>

                <div className="py-2 space-y-1">
                  <button
                    onClick={() => {
                      if (onNavigate) onNavigate('user-dashboard');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                  >
                    <span>Scholar Dashboard</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (onNavigate) onNavigate('settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-black/5 text-xs font-black text-slate-900 text-left cursor-pointer transition-colors"
                  >
                    <span>System Settings</span>
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="pt-2 border-t border-black/10">
                  <button
                    onClick={onSignOut}
                    className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-black hover:bg-slate-800 flex items-center justify-center gap-2 border border-slate-900 cursor-pointer shadow-xs"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out Console</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
