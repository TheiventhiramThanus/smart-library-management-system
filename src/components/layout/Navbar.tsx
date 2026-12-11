import React, { useState } from 'react';
import logoImg from '../../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';
import {
  BookOpen,
  Sparkles,
  Search,
  Bell,
  User as UserIcon,
  Moon,
  Sun,
  Menu,
  X,
  Bookmark,
  Shield,
  Layers,
  Check,
  ChevronDown,
  LogOut,
  Sliders,
  BarChart3,
  Calendar,
  Award,
  Globe,
  Users,
  FileText,
  Info,
  Mail,
  UserPlus,
  LogIn
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useLibrary } from '../../context/LibraryContext';
import { UserRole } from '../../types';
import { NavbarModals } from './NavbarModals';

interface NavbarProps {
  currentRoute: string;
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
];

const NAV_CATEGORIES = [
  'All Categories',
  'Technology',
  'Programming',
  'Science',
  'Business',
  'Education',
  'Literature',
  'Fiction',
  'History',
  'Psychology',
  'Engineering'
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  navigate,
  onOpenAISearch,
  isDarkMode,
  toggleDarkMode
}) => {
  const { currentUser, currentRole, logout, isAuthenticated } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();
  const { myLibrary } = useLibrary();

  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showCategoriesMenu, setShowCategoriesMenu] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active modal state: 'about' | 'contact' | 'authors' | 'resources' | null
  const [activeModal, setActiveModal] = useState<'about' | 'contact' | 'authors' | 'resources' | null>(null);

  const currentlyReadingCount = myLibrary.filter(item => item.shelf === 'reading').length;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/75 backdrop-blur-xl border-b border-black/10 transition-colors w-full shadow-xs">
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between h-16 sm:h-18 gap-2 sm:gap-4">
            {/* Brand Logo */}
            <div
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0"
              id="navbar-brand-logo"
            >
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/80 backdrop-blur-md p-1.5 border border-black/15 shadow-sm group-hover:scale-105 transition-all flex items-center justify-center overflow-hidden">
                <img
                  src={logoImg}
                  alt="Smart Library Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-black text-base sm:text-lg tracking-tight">
                    Smart<span className="text-black underline decoration-2">Library</span>
                  </span>
                  <span className="flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-black text-white border border-black">
                    <Sparkles className="w-2.5 h-2.5" /> AI
                  </span>
                </div>
                <p className="text-[10px] text-black font-semibold hidden md:block">Digital Academic & Research Platform</p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-1 font-bold text-xs lg:text-sm text-black">
              <button
                onClick={() => navigate('home')}
                className={`px-3 py-2 rounded-xl transition-colors ${currentRoute === 'home' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
              >
                Home
              </button>

              <button
                onClick={() => navigate('library')}
                className={`px-3 py-2 rounded-xl transition-colors ${currentRoute === 'library' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
              >
                Library
              </button>

              {/* Categories Navigation & Dropdown */}
              <div className="relative">
                <div className="flex items-center">
                  <button
                    onClick={() => navigate('categories')}
                    className={`px-3 py-2 rounded-l-xl transition-colors font-bold ${currentRoute === 'categories' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
                  >
                    Categories
                  </button>
                  <button
                    onClick={() => setShowCategoriesMenu(!showCategoriesMenu)}
                    className={`px-1.5 py-2 rounded-r-xl transition-colors ${currentRoute === 'categories' ? 'text-white bg-black' : 'text-black hover:bg-slate-100'}`}
                    title="Category list"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {showCategoriesMenu && (
                  <div className="absolute left-0 mt-2 w-56 bg-white border-2 border-black rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-1">
                    <button
                      onClick={() => {
                        navigate('categories');
                        setShowCategoriesMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs rounded-xl bg-black text-white font-black mb-1 flex items-center justify-between"
                    >
                      <span>Explore All 10 Categories</span>
                      <span>→</span>
                    </button>
                    <div className="border-t border-black/20 my-1" />
                    {NAV_CATEGORIES.slice(1).map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          navigate('categories', cat.toLowerCase());
                          setShowCategoriesMenu(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs rounded-xl hover:bg-black hover:text-white text-black font-semibold transition-colors"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Authors Link */}
              <button
                onClick={() => navigate('authors')}
                className={`px-3 py-2 rounded-xl transition-colors font-bold ${currentRoute === 'authors' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
              >
                Authors
              </button>

              {/* Digital Resources (Dedicated Page) */}
              <button
                onClick={() => navigate('digital-resources')}
                className={`px-3 py-2 rounded-xl transition-colors font-bold ${currentRoute === 'digital-resources' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
                id="navbar-digital-resources-link"
              >
                Digital Resources
              </button>

              {/* Contact Help Desk */}
              <button
                onClick={() => navigate('contact')}
                className={`px-3 py-2 rounded-xl transition-colors font-bold ${
                  currentRoute === 'contact'
                    ? 'text-white font-bold bg-black shadow-sm'
                    : 'text-black hover:bg-slate-100'
                }`}
                id="navbar-contact-link"
              >
                Contact
              </button>

              {/* FAQ Knowledge Base */}
              <button
                onClick={() => navigate('faq')}
                className={`px-3 py-2 rounded-xl transition-colors font-bold ${
                  currentRoute === 'faq'
                    ? 'text-white font-bold bg-black shadow-sm'
                    : 'text-black hover:bg-slate-100'
                }`}
                id="navbar-faq-link"
              >
                FAQ
              </button>

              {/* Authenticated Student/User extra links */}
              {isAuthenticated && (
                <button
                  onClick={() => navigate('my-library')}
                  className={`px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 ${currentRoute === 'my-library' ? 'text-white font-bold bg-black shadow-sm' : 'text-black hover:bg-slate-100'}`}
                >
                  My Books
                  {currentlyReadingCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-black text-white text-[10px] font-extrabold flex items-center justify-center border border-white">
                      {currentlyReadingCount}
                    </span>
                  )}
                </button>
              )}

              {/* Librarian / Admin Center link */}
              {currentRole === 'admin' && (
                <button
                  onClick={() => navigate('admin')}
                  className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors text-xs border-2 border-black ${
                    currentRoute.startsWith('admin')
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin
                </button>
              )}

              {currentRole === 'librarian' && (
                <button
                  onClick={() => navigate('librarian')}
                  className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors text-xs border-2 border-black ${
                    currentRoute === 'librarian'
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Librarian Desk
                </button>
              )}
            </nav>

            {/* Right Action Icons & Auth Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* AI Smart Search Trigger */}
              <button
                onClick={onOpenAISearch}
                className="flex items-center gap-2 px-2.5 sm:px-3 py-2 bg-white/70 hover:bg-slate-900 text-slate-900 hover:text-white rounded-xl text-xs font-bold border border-black/15 transition-all shadow-xs backdrop-blur-md"
                title="Smart Search (Cmd+K)"
                id="nav-btn-ai-search"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline text-xs font-bold">Smart Search</span>
                <kbd className="hidden 2xl:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white/80 border border-black/20 rounded text-slate-900 font-bold">
                  ⌘K
                </kbd>
              </button>

              {/* Language Selector Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md text-xs font-bold text-slate-900 hover:bg-white transition-colors shadow-xs"
                  title="Select Language"
                  id="language-selector-btn"
                >
                  <Globe className="w-3.5 h-3.5 text-slate-900" />
                  <span className="hidden sm:inline">{selectedLang.code.toUpperCase()}</span>
                  <span className="sm:hidden">{selectedLang.flag}</span>
                  <ChevronDown className="w-3 h-3 text-slate-900" />
                </button>

                {showLangMenu && (
                  <div className="absolute right-0 mt-2 w-44 bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-1">
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
                      Select Language
                    </p>
                    {LANGUAGES.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setSelectedLang(lang);
                          setShowLangMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs rounded-xl flex items-center justify-between transition-colors ${
                          selectedLang.code === lang.code
                            ? 'bg-slate-900 text-white font-bold'
                            : 'hover:bg-black/5 text-slate-900 font-semibold'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{lang.flag}</span>
                          <span>{lang.label}</span>
                        </span>
                        {selectedLang.code === lang.code && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifPanel(!showNotifPanel)}
                  className="p-2 rounded-xl text-slate-900 hover:bg-white/90 bg-white/70 backdrop-blur-md border border-black/15 relative transition-colors"
                  title="Notifications"
                  id="navbar-notification-btn"
                >
                  <Bell className="w-4 h-4 text-slate-900" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-slate-900 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown Panel */}
                {showNotifPanel && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-2xl overflow-hidden z-50">
                    <div className="p-3.5 border-b border-black/10 flex items-center justify-between bg-white/60">
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                          Notifications
                        </h4>
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-900 text-white">
                            {unreadCount} unread
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs font-bold text-slate-900 underline hover:text-slate-700"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-black/5">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              markAsRead(notif.id);
                              if (notif.link) {
                                navigate(notif.link.replace('/', ''));
                                setShowNotifPanel(false);
                              }
                            }}
                            className={`p-3.5 text-xs transition-colors cursor-pointer hover:bg-black/5 ${
                              !notif.read ? 'bg-indigo-50/60 font-bold' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="font-extrabold text-slate-900 leading-tight">
                                {notif.title}
                              </h5>
                              <span className="text-[10px] text-slate-900 font-semibold shrink-0">{notif.date}</span>
                            </div>
                            <p className="text-slate-900 text-xs mt-1 leading-relaxed">
                              {notif.message}
                            </p>
                            {notif.actionLabel && (
                              <span className="inline-block mt-2 text-[11px] font-extrabold text-slate-900 hover:underline">
                                {notif.actionLabel} →
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="p-6 text-center text-xs text-slate-900 font-semibold">No notifications at this time.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Option Switcher */}
              <button
                onClick={toggleDarkMode}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md text-xs font-bold text-slate-900 hover:bg-white transition-colors shadow-xs cursor-pointer"
                title={isDarkMode ? 'Switch to Light Theme (Black Borders & Fonts)' : 'Switch to Dark Black Theme (White Borders & Fonts)'}
                id="navbar-theme-toggle-btn"
              >
                {isDarkMode ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span className="hidden xl:inline text-xs font-black">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-900" />
                    <span className="hidden xl:inline text-xs font-black">Dark</span>
                  </>
                )}
              </button>

              {/* User Profile Dropdown OR Login & Register Buttons */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white transition-colors"
                    id="user-profile-menu-btn"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-xl object-cover ring-2 ring-slate-900"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-slate-900 hidden sm:block" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-white/90 backdrop-blur-2xl border border-white/80 rounded-2xl shadow-2xl p-2 z-50">
                      <div className="p-3 border-b border-black/10">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <p className="font-extrabold text-sm text-slate-900 truncate">
                            {currentUser.name}
                          </p>
                          <span className="text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white shrink-0">
                            {currentRole}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600 font-medium truncate">{currentUser.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/80 border border-black/10 text-slate-900">
                          {currentUser.membershipId}
                        </span>
                      </div>

                      <div className="py-1 text-xs space-y-0.5">
                        {currentRole === 'admin' && (
                          <button
                            onClick={() => {
                              navigate('admin');
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white flex items-center gap-2 font-bold text-black transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                            Admin Console
                          </button>
                        )}

                        {currentRole === 'librarian' && (
                          <button
                            onClick={() => {
                              navigate('librarian');
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white flex items-center gap-2 font-bold text-black transition-colors"
                          >
                            <BookOpen className="w-4 h-4" />
                            Librarian Desk
                          </button>
                        )}

                        <button
                          onClick={() => {
                            navigate('dashboard');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white flex items-center gap-2 font-bold text-black transition-colors"
                        >
                          <UserIcon className="w-4 h-4" />
                          Dashboard & Profile
                        </button>
                        <button
                          onClick={() => {
                            navigate('my-library');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white flex items-center gap-2 font-bold text-black transition-colors"
                        >
                          <Bookmark className="w-4 h-4" />
                          My Books & Shelves
                        </button>
                        <button
                          onClick={() => {
                            navigate('preferences');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white flex items-center gap-2 font-bold text-black transition-colors"
                        >
                          <Sliders className="w-4 h-4" />
                          Reading Preferences
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-black hover:text-white text-black flex items-center gap-2 font-bold transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={() => navigate('login')}
                    className="px-3 py-2 rounded-xl border-2 border-black hover:bg-slate-100 text-black text-xs font-extrabold transition-colors flex items-center gap-1.5 shadow-xs"
                    id="nav-btn-login"
                  >
                    <LogIn className="w-3.5 h-3.5 text-black" />
                    <span>Login</span>
                  </button>

                  <button
                    onClick={() => navigate('register')}
                    className="px-3.5 py-2 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 border-2 border-black"
                    id="nav-btn-register"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Get Started</span>
                    <span className="sm:hidden">Join</span>
                  </button>
                </div>
              )}

              {/* Mobile Hamburger Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 rounded-xl text-black hover:bg-slate-100 border border-black"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-black" /> : <Menu className="w-5 h-5 text-black" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t-2 border-black bg-white p-4 space-y-3 animate-in slide-in-from-top-2">
            {/* Mobile Theme Toggle Button */}
            <div className="flex items-center justify-between p-3 rounded-2xl border-2 border-black bg-slate-50">
              <div className="flex items-center gap-2">
                {isDarkMode ? <Moon className="w-4 h-4 text-white" /> : <Sun className="w-4 h-4 text-slate-900" />}
                <span className="text-xs font-black">
                  {isDarkMode ? 'Dark Black Theme (White Borders)' : 'Light Theme (Black Borders)'}
                </span>
              </div>
              <button
                onClick={toggleDarkMode}
                className="px-3 py-1.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black cursor-pointer shadow-xs"
              >
                {isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pb-2 border-b-2 border-black">
              <button
                onClick={() => {
                  navigate('home');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-extrabold text-xs text-left border-2 border-black ${currentRoute === 'home' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
              >
                🏠 Home
              </button>
              <button
                onClick={() => {
                  navigate('categories');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-extrabold text-xs text-left border-2 border-black ${currentRoute === 'categories' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
              >
                🗂️ Categories
              </button>
              <button
                onClick={() => {
                  navigate('authors');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-extrabold text-xs text-left border-2 border-black ${currentRoute === 'authors' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
              >
                ✍️ Authors
              </button>
              <button
                onClick={() => {
                  navigate('library');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-bold text-xs text-left border-2 border-black ${currentRoute === 'library' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
              >
                📚 Full Catalog
              </button>
              <button
                onClick={() => {
                  navigate('digital-resources');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-bold text-xs text-left border-2 border-black ${currentRoute === 'digital-resources' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
                id="mobile-nav-digital-resources-link"
              >
                📑 Digital Resources
              </button>
              <button
                onClick={() => {
                  navigate('contact');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-bold text-xs text-left border-2 border-black ${currentRoute === 'contact' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
                id="mobile-nav-contact-link"
              >
                📞 Contact Help Desk
              </button>
              <button
                onClick={() => {
                  navigate('faq');
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl font-bold text-xs text-left border-2 border-black ${currentRoute === 'faq' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'}`}
                id="mobile-nav-faq-link"
              >
                ❓ FAQ Center
              </button>
            </div>

            {/* Quick Category Jump in Mobile */}
            <div className="py-2">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-black">
                  Categories
                </p>
                <button
                  onClick={() => {
                    navigate('categories');
                    setMobileMenuOpen(false);
                  }}
                  className="text-[10px] font-black text-black hover:underline"
                >
                  Explore All →
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {NAV_CATEGORIES.slice(1).map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      navigate('categories', cat.toLowerCase());
                      setMobileMenuOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-black bg-white text-[11px] font-bold text-black hover:bg-black hover:text-white transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Pop-up Modals for About, Contact, Authors, and Digital Resources */}
      <NavbarModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        navigate={navigate}
      />
    </>
  );
};
