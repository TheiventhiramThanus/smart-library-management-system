import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Bell,
  Sparkles,
  Plus,
  ArrowRightLeft,
  DollarSign,
  QrCode,
  UserPlus,
  Send,
  LogOut,
  ChevronDown,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ShieldAlert,
  UserCheck,
  Menu,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import logoImg from '../../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';

interface LibrarianHeaderProps {
  onQuickAction: (action: string) => void;
  onSearchQuery?: (query: string) => void;
  navigate?: (route: string, param?: string) => void;
  activeSection?: string;
  onNavigateSection?: (section: any) => void;
  onSwitchRole?: (role: 'user' | 'admin' | 'librarian') => void;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onToggleMobileNav?: () => void;
}

export const LibrarianHeader: React.FC<LibrarianHeaderProps> = ({
  onQuickAction,
  onSearchQuery,
  navigate,
  activeSection,
  onNavigateSection,
  onSwitchRole,
  onShowToast,
  onToggleMobileNav
}) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { currentUser, currentRole, logout, switchRole } = useAuth();
  const { notifications = [], unreadCount = 0, markAsRead, markAllAsRead } = useNotification();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [searchVal, setSearchVal] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showQuickActionMenu, setShowQuickActionMenu] = useState(false);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateDateTime();
    const timer = setInterval(updateDateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      if (onSearchQuery) {
        onSearchQuery(searchVal.trim());
      } else if (onNavigateSection) {
        onNavigateSection('books');
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b-2 border-black shadow-xs">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Left: Brand / Librarian Portal Indicator & Mobile Menu Toggle */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2">
              {onToggleMobileNav && (
                <button
                  type="button"
                  onClick={onToggleMobileNav}
                  className="md:hidden p-2 rounded-xl border-2 border-black bg-white hover:bg-neutral-100 text-black shadow-xs cursor-pointer"
                  title="Open Navigation Menu"
                  id="librarian-mobile-menu-toggle"
                >
                  <Menu className="w-4 h-4" />
                </button>
              )}
              <div
                onClick={() => navigate?.('home')}
                className="flex items-center gap-2.5 cursor-pointer group"
                id="librarian-header-logo"
              >
                <div className="w-9 h-9 rounded-xl bg-white border-2 border-black p-1 shadow-xs flex items-center justify-center">
                  <img src={logoImg} alt="SmartLibrary" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-black text-base tracking-tight">Smart<span className="underline">Library</span></span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-black border border-black shadow-xs">
                      Librarian Desk
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-600 font-medium">Daily Operations & Circulation</p>
                </div>
              </div>
            </div>

            {/* Live Clock & Date Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-neutral-300 bg-neutral-50 text-xs font-mono">
              <Calendar className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-semibold text-black">{currentDate}</span>
              <span className="text-neutral-300">|</span>
              <Clock className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-bold text-black">{currentTime}</span>
            </div>
          </div>

          {/* Center: Global Search Bar (Books & Members) */}
          <div className="w-full md:max-w-md lg:max-w-lg">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Lookup ISBN, Barcode, Book Title, Member ID or Name..."
                value={searchVal}
                onChange={(e) => {
                  setSearchVal(e.target.value);
                  onSearchQuery(e.target.value);
                }}
                className="w-full pl-9 pr-24 py-2 text-xs rounded-xl border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-black placeholder:text-neutral-500 font-medium shadow-xs"
                id="librarian-global-search-input"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-bold bg-black text-white rounded-lg hover:bg-neutral-800 transition-colors"
              >
                Lookup
              </button>
            </form>
          </div>

          {/* Right: Quick Action Launcher, Notifications, Profile */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            
            {/* Quick Actions Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowQuickActionMenu(!showQuickActionMenu)}
                className="px-3 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all border border-black"
                id="librarian-quick-action-launcher"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick Action</span>
                <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
              </button>

              {showQuickActionMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border-2 border-black rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95">
                  <p className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-neutral-600 border-b border-neutral-200 mb-1">
                    Front-Desk Operations
                  </p>
                  <div className="space-y-0.5 text-xs font-bold">
                    <button
                      onClick={() => { onQuickAction('issue_book'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-emerald-600" />
                      <span>Issue Book (Loan)</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('return_book'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-blue-600 rotate-180" />
                      <span>Return Book & Condition</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('add_book'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-purple-600" />
                      <span>Add New Book to Catalog</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('add_member'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-amber-600" />
                      <span>Register New Member</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('collect_fine'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span>Collect Fine Payment</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('barcode_scan'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-neutral-700" />
                      <span>Scan Barcode / RFID Tag</span>
                    </button>
                    <button
                      onClick={() => { onQuickAction('send_reminder'); setShowQuickActionMenu(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <Send className="w-4 h-4 text-rose-600" />
                      <span>Send Overdue Reminders</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Option Switcher */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black bg-white hover:bg-neutral-100 text-black text-xs font-black cursor-pointer transition-colors shadow-2xs"
              title={isDarkMode ? 'Switch to Light Theme (Black Borders & Fonts)' : 'Switch to Dark Black Theme (White Borders & Fonts)'}
              id="librarian-theme-toggle-btn"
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
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="p-2 rounded-xl text-black hover:bg-neutral-100 border border-black relative transition-colors"
                title="Librarian Alerts"
                id="librarian-notif-bell"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white border-2 border-black rounded-2xl shadow-xl overflow-hidden z-50">
                  <div className="p-3 border-b-2 border-black flex items-center justify-between bg-neutral-50">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-black uppercase tracking-wider">Alerts & Notices</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-black text-white">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs font-bold text-black underline">
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 5).map(n => (
                        <div key={n.id} onClick={() => markAsRead(n.id)} className="p-3 text-xs hover:bg-neutral-50 cursor-pointer">
                          <p className="font-extrabold text-black">{n.title}</p>
                          <p className="text-neutral-600 text-[11px] mt-0.5">{n.message}</p>
                          <span className="text-[9px] text-neutral-400 mt-1 block">{n.date}</span>
                        </div>
                      ))
                    ) : (
                      <p className="p-4 text-center text-xs text-neutral-500">No operational alerts.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

              {/* Librarian Profile & Portal Switch */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-black hover:bg-neutral-100 transition-colors"
                id="librarian-profile-menu-button"
              >
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'}
                  alt={currentUser?.name || 'Staff Librarian'}
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-black"
                />
                <div className="hidden lg:block text-left">
                  <p className="font-extrabold text-xs text-black leading-none">{currentUser?.name || 'Staff Librarian'}</p>
                  <p className="text-[10px] text-neutral-500 font-mono mt-0.5">Staff Librarian</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-600" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white border-2 border-black rounded-2xl shadow-xl p-2 z-50">
                  <div className="p-2.5 border-b border-neutral-200 mb-1">
                    <p className="font-extrabold text-xs text-black">{currentUser?.name || 'Staff Librarian'}</p>
                    <p className="text-[11px] text-neutral-500 truncate">{currentUser?.email || 'librarian@university.edu'}</p>
                    <span className="inline-block mt-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900">
                      ID: {currentUser?.membershipId || 'LIB-2026-001'}
                    </span>
                  </div>

                  <div className="space-y-0.5 text-xs font-bold">
                    <button
                      onClick={() => {
                        if (onSwitchRole) onSwitchRole('admin');
                        else switchRole('admin');
                        navigate?.('admin');
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4 text-purple-600" />
                      <span>Switch to Admin Portal</span>
                    </button>
                    <button
                      onClick={() => {
                        if (onSwitchRole) onSwitchRole('user');
                        else switchRole('student');
                        navigate?.('dashboard');
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <UserCheck className="w-4 h-4 text-blue-600" />
                      <span>Switch to Member View</span>
                    </button>
                    <button
                      onClick={() => { navigate?.('home'); setShowUserDropdown(false); }}
                      className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-black transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-neutral-600" />
                      <span>Public Library Home</span>
                    </button>
                    <div className="border-t border-neutral-200 my-1 pt-1">
                      <button
                        onClick={() => { logout(); navigate?.('login-librarian'); setShowUserDropdown(false); }}
                        className="w-full text-left p-2 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out Desk</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
