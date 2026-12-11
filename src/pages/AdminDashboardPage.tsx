import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  Shield,
  BookOpen,
  Users,
  Repeat,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Settings,
  Sparkles,
  Download,
  Filter,
  BarChart3,
  Sliders,
  DollarSign,
  FileSpreadsheet,
  Activity,
  UserCheck,
  Key,
  Database,
  ArrowRight,
  RefreshCw,
  X,
  Menu,
  ChevronRight,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Globe,
  ExternalLink,
  PenTool,
  FolderTree,
  Bell,
  Award,
  TrendingUp
} from 'lucide-react';
import { Book, UserRole } from '../types';
import { CATEGORIES } from '../data/mockBooks';
import { FEATURED_CATEGORIES } from '../data/mockCategories';
import { MOCK_AUTHORS } from '../data/mockAuthors';
import { MOCK_DIGITAL_RESOURCES } from '../data/mockDigitalResources';
import { MOCK_USERS } from '../data/mockUsers';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminQuickActionModals, QuickActionType } from '../components/admin/AdminQuickActionModals';
import { AdminUserManagement } from '../components/admin/AdminUserManagement';
import { AdminBookManagement } from '../components/admin/AdminBookManagement';
import { AdminAuthorManagement } from '../components/admin/AdminAuthorManagement';
import { AdminCategoryManagement } from '../components/admin/AdminCategoryManagement';
import { AdminDigitalResourcesManagement } from '../components/admin/AdminDigitalResourcesManagement';
import { AdminReadingManagement } from '../components/admin/AdminReadingManagement';
import { AdminAiRecommendations } from '../components/admin/AdminAiRecommendations';
import { AdminTasksGoalsManagement } from '../components/admin/AdminTasksGoalsManagement';
import { AdminReportsManagement } from '../components/admin/AdminReportsManagement';
import { AdminAnalyticsDashboard } from '../components/admin/AdminAnalyticsDashboard';
import { AdminNotificationsCenter } from '../components/admin/AdminNotificationsCenter';
import { AdminActivityLogs } from '../components/admin/AdminActivityLogs';
import { AdminRolesPermissions } from '../components/admin/AdminRolesPermissions';
import { AdminSystemSettings } from '../components/admin/AdminSystemSettings';

interface AdminDashboardPageProps {
  navigate?: (route: string, param?: string) => void;
}

type AdminSection =
  | 'overview'
  | 'catalog'
  | 'categories'
  | 'digital_resources'
  | 'circulation'
  | 'reading_management'
  | 'ai_recommendations'
  | 'tasks_goals'
  | 'reports'
  | 'analytics'
  | 'notifications'
  | 'authors'
  | 'users'
  | 'roles_permissions'
  | 'settings'
  | 'audit_logs'
  | 'ai_config';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ navigate }) => {
  const { books, authors, categories, digitalResources, borrowRecords, addBook, updateBook, deleteBook, returnPhysicalBook } = useLibrary();
  const { currentUser, currentRole, logout } = useAuth();
  const { showToast } = useNotification();

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [activeQuickModal, setActiveQuickModal] = useState<QuickActionType>(null);

  // Catalog CRUD State
  const [catalogSearch, setCatalogSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // New / Edit Book Form State
  const [bookForm, setBookForm] = useState<Partial<Book>>({
    title: '',
    author: '',
    isbn: '',
    category: 'Computer Science',
    publisher: 'University Press',
    publishYear: 2025,
    pages: 350,
    availableCopies: 5,
    totalCopies: 5,
    description: '',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    tags: ['Academic', 'Research'],
    difficulty: 'Intermediate',
    format: 'ebook',
    rating: 5.0,
    reviewCount: 1
  });

  // Circulation State
  const [loanSearch, setLoanSearch] = useState('');
  const [loanStatusFilter, setLoanStatusFilter] = useState<'all' | 'borrowed' | 'overdue' | 'returned'>('all');

  // AI Configuration State
  const [aiSimilarityWeight, setAiSimilarityWeight] = useState(75);
  const [aiRatingBias, setAiRatingBias] = useState(25);
  const [maxLoanDays, setMaxLoanDays] = useState(14);
  const [dailyFineAmount, setDailyFineAmount] = useState(0.50);
  const [enableSemanticReranking, setEnableSemanticReranking] = useState(true);
  const [autoApproveReservations, setAutoApproveReservations] = useState(true);

  // User Management State
  const [usersList, setUsersList] = useState(MOCK_USERS);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');

  // System Audit Logs State
  const [auditLogs, setAuditLogs] = useState([
    { id: 'LOG-881', event: 'Catalog Title Created', target: 'Clean Architecture (Martin)', actor: 'admin@university.edu', time: '10 mins ago', status: 'success' },
    { id: 'LOG-880', event: 'Circulation Return Processed', target: 'Design Patterns (GoF)', actor: 'elena.rostova@university.edu', time: '35 mins ago', status: 'success' },
    { id: 'LOG-879', event: 'User Role Elevated', target: 'Marcus Thorne (student -> librarian)', actor: 'admin@university.edu', time: '2 hours ago', status: 'success' },
    { id: 'LOG-878', event: 'AI Weight Vector Calibration', target: 'Semantic Vector +5%', actor: 'admin@university.edu', time: '5 hours ago', status: 'success' },
    { id: 'LOG-877', event: 'Overdue Fine Notice Dispatched', target: 'User #SCH-99120', actor: 'System Daemon', time: '1 day ago', status: 'warning' }
  ]);

  // Calculations
  const totalBooksCount = books.length;
  const activeLoans = borrowRecords.filter(r => r.status === 'borrowed' || r.status === 'overdue');
  const overdueLoans = borrowRecords.filter(r => r.status === 'overdue');
  const returnedLoans = borrowRecords.filter(r => r.status === 'returned');
  const totalCopiesInventory = books.reduce((acc, b) => acc + b.totalCopies, 0);
  const totalAvailableCopies = books.reduce((acc, b) => acc + b.availableCopies, 0);

  // Filtered Books
  const filteredBooks = books.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      b.author.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      b.isbn.includes(catalogSearch);
    const matchesCat = categoryFilter === 'All' || b.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Filtered Loans
  const filteredLoans = borrowRecords.filter(l => {
    const matchesSearch =
      l.userName.toLowerCase().includes(loanSearch.toLowerCase()) ||
      l.bookTitle.toLowerCase().includes(loanSearch.toLowerCase());
    const matchesStatus = loanStatusFilter === 'all' || l.status === loanStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Users
  const filteredUsers = usersList.filter(u => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.membershipId.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const handleOpenAdd = () => {
    setBookForm({
      title: '',
      author: '',
      isbn: `978-0${Math.floor(100000000 + Math.random() * 900000000)}`,
      category: 'Computer Science',
      publisher: 'University Press',
      publishYear: 2025,
      pages: 400,
      availableCopies: 6,
      totalCopies: 6,
      description: 'Comprehensive academic reference with theoretical foundations and applied empirical proofs.',
      coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
      tags: ['Academic', 'Research', 'CS'],
      difficulty: 'Intermediate',
      format: 'ebook',
      rating: 5.0,
      reviewCount: 1
    });
    setEditingBook(null);
    setShowAddBookModal(true);
  };

  const handleOpenEdit = (book: Book) => {
    setEditingBook(book);
    setBookForm(book);
    setShowAddBookModal(true);
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.title || !bookForm.author) return;

    if (editingBook) {
      updateBook(editingBook.id, bookForm);
      showToast('Book Updated', `"${bookForm.title}" metadata saved successfully.`, 'success');
      setAuditLogs(prev => [
        { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Catalog Title Updated', target: bookForm.title || '', actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
        ...prev
      ]);
    } else {
      addBook(bookForm as any);
      showToast('Book Added', `"${bookForm.title}" added to library catalog.`, 'success');
      setAuditLogs(prev => [
        { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'New Title Registered', target: bookForm.title || '', actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
        ...prev
      ]);
    }

    setShowAddBookModal(false);
  };

  const handleDeleteBook = (id: string, title: string) => {
    if (confirm(`Are you sure you want to remove "${title}" from the catalog?`)) {
      deleteBook(id);
      showToast('Book Deleted', `"${title}" removed from catalog.`);
      setAuditLogs(prev => [
        { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Catalog Title Deleted', target: title, actor: currentUser?.email || 'admin', time: 'Just now', status: 'warning' },
        ...prev
      ]);
    }
  };

  const handleUserRoleChange = (userId: string, newRole: UserRole) => {
    setUsersList(prev =>
      prev.map(u => (u.id === userId ? { ...u, role: newRole } : u))
    );
    showToast('Role Updated', `Scholar permissions updated to ${newRole.toUpperCase()}.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'User Role Modified', target: `ID: ${userId} -> ${newRole}`, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleExportCSV = () => {
    const headers = 'ID,Title,Author,Category,ISBN,Total Copies,Available\n';
    const rows = books
      .map(b => `"${b.id}","${b.title}","${b.author}","${b.category}","${b.isbn}",${b.totalCopies},${b.availableCopies}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartLibrary_Catalog_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Export Complete', 'Catalog CSV generated successfully.', 'success');
  };

  const sidebarNavItems = [
    { id: 'overview', label: 'Overview & Metrics', icon: LayoutDashboard, badge: '' },
    { id: 'catalog', label: 'Book Management', icon: BookOpen, badge: `${books.length}` },
    { id: 'categories', label: 'Category Management', icon: FolderTree, badge: `${categories.length}` },
    { id: 'authors', label: 'Author Management', icon: PenTool, badge: `${authors.length}` },
    { id: 'users', label: 'User Management', icon: Users, badge: `${usersList.length}` },
    { id: 'digital_resources', label: 'Digital Resources', icon: FileText, badge: `${digitalResources.length}` },
    { id: 'reading_management', label: 'Reading & Loans', icon: Repeat, badge: `${activeLoans.length}` },
    { id: 'ai_recommendations', label: 'AI Recommendations', icon: Sparkles, badge: 'AI' },
    { id: 'tasks_goals', label: 'Tasks & Goals', icon: Award, badge: '4' },
    { id: 'reports', label: 'Executive Reports', icon: FileSpreadsheet, badge: '' },
    { id: 'analytics', label: 'Analytics Dashboard', icon: TrendingUp, badge: '' },
    { id: 'notifications', label: 'Notifications Center', icon: Bell, badge: 'Live' },
    { id: 'roles_permissions', label: 'Roles & RBAC', icon: Key, badge: 'RBAC' },
    { id: 'audit_logs', label: 'Activity Logs', icon: Shield, badge: 'LIVE' },
    { id: 'settings', label: 'System Settings', icon: Settings, badge: '' },
  ];

  const handleSignOut = () => {
    logout();
    showToast('Signed Out', 'You have been logged out of the institutional console.', 'info');
    if (navigate) navigate('home');
  };

  // Global Quick Action Handlers
  const handleGlobalSearch = (query: string) => {
    if (!query) return;
    const lower = query.toLowerCase();
    // If it looks like a user search
    if (lower.startsWith('user:') || lower.startsWith('sch-')) {
      setActiveSection('users');
      setUserSearch(query.replace('user:', '').trim());
    } else if (lower.startsWith('loan:') || lower.startsWith('circulation:')) {
      setActiveSection('circulation');
      setLoanSearch(query.replace(/loan:|circulation:/, '').trim());
    } else {
      setCatalogSearch(query);
      if (activeSection === 'overview') {
        // Find if matches catalog
        const match = (books || []).some(b => (b.title || '').toLowerCase().includes(lower) || (b.author || '').toLowerCase().includes(lower));
        if (match) {
          setActiveSection('catalog');
        }
      }
    }
  };

  const handleQuickAddAuthor = (newAuthor: any) => {
    showToast('Author Registered', `${newAuthor.name} added to verified faculty database.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Faculty Author Registered', target: newAuthor.name, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleQuickAddCategory = (newCat: any) => {
    showToast('Category Created', `Domain "${newCat.name}" registered in taxonomy.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Taxonomy Category Added', target: newCat.name, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleQuickAddResource = (resource: any) => {
    showToast('Resource Cataloged', `"${resource.title}" uploaded to digital library.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Digital Resource Cataloged', target: resource.title, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleQuickAddUser = (newUser: any) => {
    const createdUser = {
      id: `usr-${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role || 'student',
      membershipId: newUser.membershipId || `SCH-${Math.floor(10000 + Math.random() * 90000)}`,
      joinedDate: '2026-08-17',
      booksBorrowed: 0,
      status: 'active' as const,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      department: newUser.department || 'Computer Science'
    };
    setUsersList(prev => [createdUser, ...prev]);
    showToast('User Registered', `${newUser.name} account created with ${newUser.role.toUpperCase()} role.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Scholar Account Created', target: newUser.name, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleQuickSendNotification = (notif: { title: string; message: string; target: string; priority: string }) => {
    showToast('Broadcast Sent', `Notification "${notif.title}" broadcast to ${notif.target.toUpperCase()}.`, 'info');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'System Broadcast Dispatched', target: `[${notif.priority.toUpperCase()}] ${notif.title}`, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  const handleQuickGenerateReport = (repType: string, repFormat: string, repRange: string) => {
    const reportData = {
      title: `SmartLibrary Institutional Report - ${repType}`,
      generatedAt: new Date().toISOString(),
      timeframe: repRange,
      totalCatalogBooks: books.length,
      totalRegisteredScholars: usersList.length,
      activeLoansCount: activeLoans.length,
      summary: 'All telemetry metrics and circulation logs verified.'
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartLibrary_Report_${repType}_${new Date().toISOString().split('T')[0]}.${repFormat === 'csv' ? 'csv' : 'json'}`;
    a.click();

    showToast('Report Generated', `${repType.toUpperCase()} report exported in ${repFormat.toUpperCase()} format.`, 'success');
    setAuditLogs(prev => [
      { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Analytics Report Exported', target: `${repType} (${repFormat})`, actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
      ...prev
    ]);
  };

  return (
    <div className="flex flex-col w-full h-screen bg-white text-black overflow-hidden">
      {/* Top Standalone Admin / Staff Console Header with Live Time, Search, Notifications & Quick Actions */}
      <AdminHeader
        currentUser={currentUser}
        currentRole={currentRole}
        onSignOut={handleSignOut}
        onNavigate={navigate}
        onOpenQuickAction={(action) => setActiveQuickModal(action)}
        onGlobalSearch={handleGlobalSearch}
        onToggleMobileNav={() => setIsMobileNavOpen(!isMobileNavOpen)}
      />

      {/* Main App Body with Sidebar & Content */}
      <div className="flex flex-col md:flex-row flex-1 w-full overflow-hidden">
        {/* Mobile Sidebar Overlay Drawer */}
        {isMobileNavOpen && (
          <div className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex pt-16">
            <div className="w-72 bg-white h-full border-r-2 border-black shadow-2xl overflow-y-auto p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="px-2 pt-1 pb-3 border-b-2 border-black">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-black text-sm uppercase">Administration</span>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-black text-white">
                      {currentRole === 'admin' ? 'ROOT' : 'STAFF'}
                    </span>
                  </div>
                </div>

                <nav className="space-y-1.5">
                  {sidebarNavItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveSection(item.id as AdminSection);
                          setIsMobileNavOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-black transition-all border-2 cursor-pointer ${
                          isActive
                            ? 'bg-black text-white border-black'
                            : 'text-black bg-white border-transparent hover:border-black hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full border ${
                            isActive ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t-2 border-black">
                <button
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout Console</span>
                </button>
              </div>
            </div>
            <div className="flex-1" onClick={() => setIsMobileNavOpen(false)} />
          </div>
        )}

        {/* Desktop Persistent Admin Sidebar - Fixed to screen, completely non-scrollable */}
        <aside className="hidden md:flex w-72 lg:w-80 shrink-0 bg-white/75 backdrop-blur-xl border-r border-black/10 flex-col justify-between p-3.5 sm:p-4 h-full overflow-hidden select-none z-20">
          <div className="space-y-4">
            {/* Header Title */}
            <div className="px-2 pt-1 pb-2.5 border-b border-black/10">
              <div className="flex items-center justify-between">
                <span className="font-black text-slate-900 text-sm sm:text-base tracking-tight uppercase">
                  Navigation
                </span>
                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-slate-900 text-white">
                  {currentRole === 'admin' ? 'ROOT' : 'STAFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                Operations & Governance
              </p>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1" aria-label="Admin Navigation">
              {sidebarNavItems.map(item => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id as AdminSection)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md backdrop-blur-md'
                        : 'text-slate-800 bg-white/50 border-white/60 hover:border-black/20 hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full border ${
                          isActive
                            ? 'bg-white/20 text-white border-white/30'
                            : 'bg-slate-900 text-white border-transparent'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Administrator Badge Card */}
          <div className="pt-3 border-t border-black/10">
            <div className="p-2.5 rounded-2xl border border-white/80 bg-white/70 backdrop-blur-md flex items-center gap-3 shadow-xs">
              <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-xs shrink-0">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-slate-900 truncate">{currentUser?.name || 'Administrator'}</div>
                <div className="text-[10px] text-slate-500 font-bold truncate">
                  Clearance: {currentRole === 'admin' ? 'Level 4 Superuser' : 'Circulation Officer'}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Pane - Full Screen Width, Only this area scrolls! */}
        <main className="flex-1 h-full min-w-0 p-4 sm:p-6 lg:p-8 xl:p-10 overflow-y-auto overflow-x-hidden w-full scroll-smooth">
          <div className="w-full space-y-8">
          
          {/* Top Actions & Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
                <Shield className="w-3.5 h-3.5" />
                {currentRole === 'admin' ? 'Institutional Administration' : 'Staff Librarian Circulation'}
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
                {activeSection === 'overview' && 'System Overview & Telemetry'}
                {activeSection === 'catalog' && 'Catalog Inventory & CRUD Studio'}
                {activeSection === 'categories' && 'Taxonomy & Category Management Hub'}
                {activeSection === 'digital_resources' && 'Digital Resources Management Hub'}
                {activeSection === 'circulation' && 'Physical Circulation & Loan Desk'}
                {activeSection === 'authors' && 'Faculty & Author Management Hub'}
                {activeSection === 'users' && 'Scholar & Faculty Role Directory'}
                {activeSection === 'ai_config' && 'AI Recommendation Engine & Rules'}
                {activeSection === 'audit_logs' && 'Security & Transaction Audit Logs'}
              </h1>
              <p className="text-xs sm:text-sm text-black font-medium mt-1">
                Centralized management for digital assets, circulation desk returns, algorithmic weights, and scholar permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="px-4 py-2.5 rounded-xl border-2 border-black hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={handleOpenAdd}
                className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-all border-2 border-black cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Title</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: OVERVIEW & METRICS */}
          {activeSection === 'overview' && (
            <AdminOverview
              books={books}
              categories={FEATURED_CATEGORIES}
              totalAuthorsCount={authors.length}
              totalDigitalResourcesCount={MOCK_DIGITAL_RESOURCES.length}
              onSelectBook={(bookId) => {
                if (navigate) navigate('book-details', bookId);
              }}
              onSelectCategory={(catId) => {
                setActiveSection('catalog');
                const matchedCat = CATEGORIES.find(c => c.toLowerCase() === catId.toLowerCase() || catId.toLowerCase().includes(c.toLowerCase()));
                if (matchedCat) setCategoryFilter(matchedCat);
              }}
              onSelectKpi={(kpiKey) => {
                if (kpiKey === 'totalBooks') setActiveSection('catalog');
                else if (kpiKey === 'totalUsers' || kpiKey === 'activeUsers' || kpiKey === 'newUsers') setActiveSection('users');
                else if (kpiKey === 'booksCurrentlyReading') setActiveSection('circulation');
                else if (kpiKey === 'digitalResources') {
                  setActiveSection('digital_resources');
                } else if (kpiKey === 'totalAuthors') {
                  setActiveSection('authors');
                } else if (kpiKey === 'totalCategories') {
                  setActiveSection('categories');
                }
              }}
              onRefreshActivities={() => {
                showToast('Activities Synchronized', 'Real-time telemetry events refreshed.', 'info');
              }}
            />
          )}

          {/* SECTION 2: CATALOG INVENTORY & CRUD */}
          {activeSection === 'catalog' && (
            <AdminBookManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION: CATEGORY & TAXONOMY MANAGEMENT */}
          {activeSection === 'categories' && (
            <AdminCategoryManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
              onSelectCategoryInCatalog={(categoryName) => {
                setActiveSection('catalog');
                setCategoryFilter(categoryName);
                showToast('Filter Applied', `Filtering catalog for category "${categoryName}".`, 'info');
              }}
            />
          )}

          {/* SECTION 9: DIGITAL RESOURCES MANAGEMENT */}
          {activeSection === 'digital_resources' && (
            <AdminDigitalResourcesManagement onShowToast={showToast} />
          )}

          {/* SECTION 10: READING & BORROWING MANAGEMENT */}
          {activeSection === 'reading_management' && (
            <AdminReadingManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 11: AI RECOMMENDATIONS MANAGEMENT */}
          {(activeSection === 'ai_recommendations' || activeSection === 'ai_config') && (
            <AdminAiRecommendations
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 12: TASKS & GOALS MANAGEMENT */}
          {activeSection === 'tasks_goals' && (
            <AdminTasksGoalsManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 13: REPORTS & COMPLIANCE */}
          {activeSection === 'reports' && (
            <AdminReportsManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 14: ADVANCED ANALYTICS DASHBOARD */}
          {activeSection === 'analytics' && (
            <AdminAnalyticsDashboard onShowToast={showToast} />
          )}

          {/* SECTION 15: NOTIFICATIONS & BROADCAST CENTER */}
          {activeSection === 'notifications' && (
            <AdminNotificationsCenter
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION: AUTHOR MANAGEMENT */}
          {activeSection === 'authors' && (
            <AdminAuthorManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
              onSelectBook={(bookId) => {
                if (navigate) navigate('book-details', bookId);
              }}
              onOpenAddBookWithAuthor={(authorName) => {
                setActiveSection('catalog');
                showToast('Add Book', `Open Add Book modal in Catalog to register work for ${authorName}.`, 'info');
              }}
            />
          )}

          {/* SECTION 4: USER MANAGEMENT */}
          {activeSection === 'users' && (
            <AdminUserManagement
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 17: ROLES & PERMISSIONS (RBAC) */}
          {activeSection === 'roles_permissions' && (
            <AdminRolesPermissions
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}

          {/* SECTION 16: IMMUTABLE AUDIT LOGS */}
          {activeSection === 'audit_logs' && (
            <AdminActivityLogs onShowToast={showToast} />
          )}

          {/* SECTION 18: SYSTEM SETTINGS */}
          {activeSection === 'settings' && (
            <AdminSystemSettings
              onShowToast={showToast}
              onAddAuditLog={(event, target, status) => {
                setAuditLogs(prev => [
                  {
                    id: `LOG-${Date.now().toString().slice(-3)}`,
                    event,
                    target,
                    actor: currentUser?.email || 'admin',
                    time: 'Just now',
                    status: status || 'success'
                  },
                  ...prev
                ]);
              }}
            />
          )}
        </div>
      </main>
    </div>

    {/* Add / Edit Book Modal */}
    {showAddBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 text-black max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="text-xl font-black text-black">
                  {editingBook ? 'Edit Book Metadata' : 'Add New Book to Catalog'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddBookModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="space-y-4 text-xs font-black">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-black">Book Title</label>
                  <input
                    type="text"
                    value={bookForm.title || ''}
                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Author Name</label>
                  <input
                    type="text"
                    value={bookForm.author || ''}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-black">Academic Category</label>
                  <select
                    value={bookForm.category || 'Computer Science'}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black">ISBN Code</label>
                  <input
                    type="text"
                    value={bookForm.isbn || ''}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Total Physical Copies</label>
                  <input
                    type="number"
                    value={bookForm.totalCopies || 5}
                    onChange={(e) => {
                      const num = Number(e.target.value);
                      setBookForm({ ...bookForm, totalCopies: num, availableCopies: num });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Cover Image URL</label>
                <input
                  type="text"
                  value={bookForm.coverUrl || ''}
                  onChange={(e) => setBookForm({ ...bookForm, coverUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Synopsis & Academic Overview</label>
                <textarea
                  value={bookForm.description || ''}
                  onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowAddBookModal(false)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Book Metadata</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Quick Action Modal Suite */}
      <AdminQuickActionModals
        activeModal={activeQuickModal}
        onClose={() => setActiveQuickModal(null)}
        onAddBook={(book) => {
          addBook(book as any);
          showToast('Book Added', `"${book.title}" cataloged successfully.`, 'success');
          setAuditLogs(prev => [
            { id: `LOG-${Date.now().toString().slice(-3)}`, event: 'Catalog Title Created', target: book.title || 'Untitled', actor: currentUser?.email || 'admin', time: 'Just now', status: 'success' },
            ...prev
          ]);
        }}
        onAddAuthor={handleQuickAddAuthor}
        onAddCategory={handleQuickAddCategory}
        onAddResource={handleQuickAddResource}
        onAddUser={handleQuickAddUser}
        onSendNotification={handleQuickSendNotification}
        onGenerateReport={handleQuickGenerateReport}
      />
    </div>
  );
};
