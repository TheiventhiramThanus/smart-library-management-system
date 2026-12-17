import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Bookmark,
  Clock,
  Users,
  Calendar,
  RotateCcw,
  ArrowUpRight,
  FileText,
  DollarSign,
  Plus,
  ArrowRightLeft,
  QrCode,
  UserPlus,
  Send,
  Search,
  AlertTriangle,
  TrendingUp,
  BarChart2,
  Layers,
  ChevronRight,
  ExternalLink,
  Phone,
  Mail,
  ShieldCheck,
  Zap,
  Activity,
  Check
} from 'lucide-react';
import {
  MOCK_LIBRARIAN_MEMBERS,
  MOCK_LIBRARIAN_CIRCULATION,
  MOCK_LIBRARIAN_RESERVATIONS,
  MOCK_LIBRARIAN_FINES,
  MOCK_LIBRARIAN_ALERTS,
  MOCK_LIBRARIAN_TODAY_ACTIVITIES,
  LibrarianOperationalAlert,
  LibrarianMember
} from '../../data/mockLibrarianModulesData';
import { Book, DigitalResource } from '../../types';
import {
  PencilStampBadge,
  PencilCornerFlourish,
  PencilDraftingTools
} from '../common/PencilArtDecorations';
import { DigitalLibraryPassCard } from '../common/DigitalLibraryPassCard';
import { useAuth } from '../../context/AuthContext';

interface LibrarianOverviewProps {
  books?: Book[];
  digitalResources?: DigitalResource[];
  onNavigateSection: (section: string) => void;
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianOverview: React.FC<LibrarianOverviewProps> = ({
  books = [],
  digitalResources = [],
  onNavigateSection,
  onQuickAction,
  onShowToast
}) => {
  const { currentUser } = useAuth();
  // Quick Search States
  const [quickBookQuery, setQuickBookQuery] = useState('');
  const [quickMemberQuery, setQuickMemberQuery] = useState('');
  const [foundBook, setFoundBook] = useState<Book | null>(null);
  const [foundMember, setFoundMember] = useState<LibrarianMember | null>(null);
  const [hasSearchedBook, setHasSearchedBook] = useState(false);
  const [hasSearchedMember, setHasSearchedMember] = useState(false);

  // Operational Alerts state
  const [alerts, setAlerts] = useState<LibrarianOperationalAlert[]>(MOCK_LIBRARIAN_ALERTS);

  // Calculated KPIs
  const safeBooks = books || [];
  const safeDigital = digitalResources || [];
  const totalBooksCount = safeBooks.reduce((acc, b) => acc + (b.totalCopies || 1), 0);
  const availableBooksCount = safeBooks.reduce((acc, b) => acc + (b.availableCopies || 0), 0);
  const borrowedBooksCount = totalBooksCount - availableBooksCount;
  const overdueCount = MOCK_LIBRARIAN_CIRCULATION.filter(c => c.status === 'overdue').length;
  const activeMembersCount = MOCK_LIBRARIAN_MEMBERS.filter(m => m.status === 'active').length;
  const pendingReservationsCount = MOCK_LIBRARIAN_RESERVATIONS.filter(r => r.status === 'waiting' || r.status === 'available_for_pickup').length;
  const booksReturnedTodayCount = 14;
  const booksIssuedTodayCount = 19;
  const digitalResourcesCount = safeDigital.length || 24;
  const totalPendingFines = MOCK_LIBRARIAN_FINES
    .filter(f => f.status === 'unpaid' || f.status === 'partially_paid')
    .reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);

  // Quick Book Search Handler
  const handleQuickBookSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearchedBook(true);
    const q = quickBookQuery.toLowerCase().trim();
    if (!q) {
      setFoundBook(null);
      return;
    }
    const matched = safeBooks.find(b =>
      b.title.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.id.toLowerCase() === q
    );
    setFoundBook(matched || null);
  };

  // Quick Member Search Handler
  const handleQuickMemberSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearchedMember(true);
    const q = quickMemberQuery.toLowerCase().trim();
    if (!q) {
      setFoundMember(null);
      return;
    }
    const matched = MOCK_LIBRARIAN_MEMBERS.find(m =>
      m.name.toLowerCase().includes(q) ||
      m.membershipId.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.barcode.toLowerCase() === q
    );
    setFoundMember(matched || null);
  };

  // Resolve Alert Handler
  const handleResolveAlert = (id: string, actionLabel: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    onShowToast(`Action executed: "${actionLabel}". Operational ticket resolved.`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner & Desk Status */}
      <div className="bg-white border-2 border-black rounded-3xl p-4 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden paper-grid">
        <div className="absolute top-2 right-2 hidden sm:block opacity-40">
          <PencilCornerFlourish position="top-right" className="w-5 h-5 text-black" />
        </div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-black text-white flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                DESK ACTIVE
              </span>
              <PencilStampBadge text="AUTHENTICATED TERMINAL #04" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-black tracking-tight font-serif-scholarly">
              Librarian Operations Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-800 font-medium mt-1 max-w-2xl">
              Monitor daily loans, issue and return items, process reservations, collect fines, and assist library patrons in real time.
            </p>
          </div>

          {/* Quick Action Buttons Array */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <button
              onClick={() => onQuickAction('issue_book')}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              id="kpi-quick-issue"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
              <span>Issue Book</span>
            </button>
            <button
              onClick={() => onQuickAction('return_book')}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-white hover:bg-amber-50 text-black rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              id="kpi-quick-return"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
              <span>Return Book</span>
            </button>
            <button
              onClick={() => onQuickAction('add_member')}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-white hover:bg-amber-50 text-black rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              id="kpi-quick-add-member"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-600" />
              <span>Add Member</span>
            </button>
            <button
              onClick={() => onQuickAction('barcode_scan')}
              className="flex-1 sm:flex-none px-3.5 py-2 bg-amber-300 hover:bg-amber-400 text-black rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              id="kpi-quick-scan"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan Barcode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official Librarian Staff QR Pass */}
      <DigitalLibraryPassCard
        name={currentUser?.name || 'Elena Vance'}
        memberId={currentUser?.membershipId || 'LIB-LIB-2024-0412'}
        role="librarian"
        department={currentUser?.department || 'Circulation & Archival Services'}
        email={currentUser?.email || 'librarian@smartlib.edu'}
        avatarUrl={currentUser?.avatar}
        compact
      />

      {/* 10 Operational KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Total Books */}
        <div
          onClick={() => onNavigateSection('books')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-total-books"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-black">Total Books</span>
            <BookOpen className="w-4 h-4 text-black group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-black">{totalBooksCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Cataloged physical & digital</p>
        </div>

        {/* Available Books */}
        <div
          onClick={() => onNavigateSection('books')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-available-books"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800">Available Books</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-800">{availableBooksCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Ready for on-shelf issue</p>
        </div>

        {/* Borrowed Books */}
        <div
          onClick={() => onNavigateSection('circulation')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-borrowed-books"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-900">Borrowed Books</span>
            <ArrowRightLeft className="w-4 h-4 text-blue-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-blue-900">{borrowedBooksCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Currently on active loan</p>
        </div>

        {/* Overdue Books */}
        <div
          onClick={() => onNavigateSection('circulation')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-overdue-books"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-800">Overdue Books</span>
            <Clock className="w-4 h-4 text-rose-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-800">{overdueCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Requires return notice</p>
        </div>

        {/* Active Members */}
        <div
          onClick={() => onNavigateSection('members')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-active-members"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-900">Active Members</span>
            <Users className="w-4 h-4 text-purple-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-900">{activeMembersCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Enrolled & verified</p>
        </div>

        {/* Pending Reservations */}
        <div
          onClick={() => onNavigateSection('reservations')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-pending-reservations"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-900">Reservations</span>
            <Bookmark className="w-4 h-4 text-amber-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-900">{pendingReservationsCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Hold queue waiting</p>
        </div>

        {/* Returned Today */}
        <div
          onClick={() => onNavigateSection('circulation')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-returned-today"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-900">Returned Today</span>
            <RotateCcw className="w-4 h-4 text-teal-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-teal-900">{booksReturnedTodayCount}</p>
          <p className="text-[10px] text-slate-600 font-medium mt-1">Checked in at drop box</p>
        </div>

        {/* Issued Today */}
        <div
          onClick={() => onNavigateSection('circulation')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          id="kpi-issued-today"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900">Issued Today</span>
            <ArrowUpRight className="w-4 h-4 text-indigo-700 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-indigo-900">{booksIssuedTodayCount}</p>
          <p className="text-[10px] text-neutral-500 font-medium mt-1">Loans processed today</p>
        </div>

        {/* Digital Resources */}
        <div
          onClick={() => onNavigateSection('digital_resources')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-xs hover:shadow-md transition-all cursor-pointer group"
          id="kpi-digital-resources"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700">Digital Assets</span>
            <FileText className="w-4 h-4 text-cyan-600 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-cyan-700">{digitalResourcesCount}</p>
          <p className="text-[10px] text-neutral-500 font-medium mt-1">Papers, e-books, media</p>
        </div>

        {/* Pending Fines */}
        <div
          onClick={() => onNavigateSection('fines')}
          className="p-3.5 sm:p-4 bg-white border-2 border-black rounded-2xl shadow-xs hover:shadow-md transition-all cursor-pointer group"
          id="kpi-pending-fines"
        >
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Pending Fines</span>
            <DollarSign className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-600">${totalPendingFines.toFixed(2)}</p>
          <p className="text-[10px] text-neutral-500 font-medium mt-1">Overdue & damages</p>
        </div>

      </div>

      {/* Dual Quick Lookup Modules: Quick Book & Quick Member */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Quick Book Lookup */}
        <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-black" />
              <h3 className="font-extrabold text-sm text-black">Quick Book / Barcode Lookup</h3>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">ISBN • Barcode • Title</span>
          </div>

          <form onSubmit={handleQuickBookSearch} className="flex gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Scan or enter ISBN, Barcode, or Book Title..."
                value={quickBookQuery}
                onChange={(e) => setQuickBookQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-black focus:outline-none focus:ring-1 focus:ring-black font-medium"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-extrabold bg-black text-white rounded-xl hover:bg-neutral-800 transition-colors"
            >
              Lookup
            </button>
          </form>

          {/* Result card */}
          {foundBook ? (
            <div className="p-3 bg-neutral-50 border border-neutral-300 rounded-xl flex items-start gap-3">
              <img
                src={foundBook.coverUrl}
                alt={foundBook.title}
                className="w-12 h-16 object-cover rounded-lg border border-black shadow-xs shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-extrabold text-xs text-black truncate">{foundBook.title}</h4>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    foundBook.availableCopies > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {foundBook.availableCopies > 0 ? `${foundBook.availableCopies} in stock` : 'Checked Out'}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-600 font-medium truncate">{foundBook.author}</p>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-neutral-500 mt-1">
                  <span>ISBN: {foundBook.isbn}</span>
                  <span>•</span>
                  <span>Shelf: {foundBook.locationShelf || 'Floor 2 • Aisle 4'}</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => onQuickAction('issue_book', { bookId: foundBook.id })}
                    disabled={foundBook.availableCopies <= 0}
                    className="px-2 py-1 text-[10px] font-extrabold bg-black text-white rounded-lg hover:bg-neutral-800 disabled:opacity-50"
                  >
                    Issue This Copy
                  </button>
                  <button
                    onClick={() => onQuickAction('view_book_details', { bookId: foundBook.id })}
                    className="px-2 py-1 text-[10px] font-bold border border-black rounded-lg hover:bg-white text-black"
                  >
                    Full Details
                  </button>
                </div>
              </div>
            </div>
          ) : hasSearchedBook ? (
            <div className="p-3 text-center text-xs text-neutral-500 bg-neutral-50 rounded-xl border border-neutral-200">
              No book matched "{quickBookQuery}". Try searching by full ISBN or partial title.
            </div>
          ) : (
            <p className="text-[11px] text-neutral-500 italic">Enter a book identifier above to view shelf location and issue status immediately.</p>
          )}
        </div>

        {/* Quick Member Lookup */}
        <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-black" />
              <h3 className="font-extrabold text-sm text-black">Quick Member / ID Card Lookup</h3>
            </div>
            <span className="text-[10px] font-mono text-neutral-500">Member ID • Email • Phone</span>
          </div>

          <form onSubmit={handleQuickMemberSearch} className="flex gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Scan Member Card or enter Name / Email / Phone..."
                value={quickMemberQuery}
                onChange={(e) => setQuickMemberQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-black focus:outline-none focus:ring-1 focus:ring-black font-medium"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-extrabold bg-black text-white rounded-xl hover:bg-neutral-800 transition-colors"
            >
              Lookup
            </button>
          </form>

          {/* Member result card */}
          {foundMember ? (
            <div className="p-3 bg-neutral-50 border border-neutral-300 rounded-xl flex items-start gap-3">
              <img
                src={foundMember.avatar}
                alt={foundMember.name}
                className="w-11 h-11 object-cover rounded-xl border border-black shadow-xs shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-extrabold text-xs text-black truncate">{foundMember.name}</h4>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                    foundMember.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {foundMember.status}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-600 font-medium">{foundMember.department} ({foundMember.memberType})</p>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-neutral-500 mt-1">
                  <span>ID: {foundMember.membershipId}</span>
                  <span>•</span>
                  <span>Active Loans: {foundMember.activeLoansCount}/{foundMember.maxLoanLimit}</span>
                  <span>•</span>
                  <span>Fines: ${foundMember.unpaidFines.toFixed(2)}</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => onQuickAction('issue_book', { memberId: foundMember.id })}
                    disabled={foundMember.status !== 'active' || foundMember.activeLoansCount >= foundMember.maxLoanLimit}
                    className="px-2 py-1 text-[10px] font-extrabold bg-black text-white rounded-lg hover:bg-neutral-800 disabled:opacity-50"
                  >
                    Issue Book to Member
                  </button>
                  <button
                    onClick={() => onQuickAction('view_member_profile', { memberId: foundMember.id })}
                    className="px-2 py-1 text-[10px] font-bold border border-black rounded-lg hover:bg-white text-black"
                  >
                    View Record
                  </button>
                </div>
              </div>
            </div>
          ) : hasSearchedMember ? (
            <div className="p-3 text-center text-xs text-neutral-500 bg-neutral-50 rounded-xl border border-neutral-200">
              No member record matched "{quickMemberQuery}". Check card barcode or email spelling.
            </div>
          ) : (
            <p className="text-[11px] text-neutral-500 italic">Scan a student/faculty card or enter an ID to review borrowing privileges & fines instantly.</p>
          )}
        </div>

      </div>

      {/* Main Operational Split: Alerts & Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Operational Alerts & Tasks + Daily Circulation Trends */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Operational Alerts & Actionable Tasks */}
          <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h3 className="font-extrabold text-sm text-black">Operational Alerts & Priority Tasks</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                {alerts.filter(a => !a.resolved).length} Pending
              </span>
            </div>

            <div className="space-y-2.5">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    alert.resolved
                      ? 'bg-neutral-50 border-neutral-200 opacity-60'
                      : alert.severity === 'high'
                      ? 'bg-rose-50/70 border-rose-300'
                      : alert.severity === 'medium'
                      ? 'bg-amber-50/70 border-amber-300'
                      : 'bg-blue-50/70 border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      alert.severity === 'high' ? 'bg-rose-100 text-rose-700' : alert.severity === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {alert.resolved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Zap className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-xs text-black">{alert.title}</h4>
                        <span className="text-[9px] font-mono text-neutral-500">{alert.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">{alert.description}</p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
                    {!alert.resolved ? (
                      <button
                        onClick={() => handleResolveAlert(alert.id, alert.actionLabel)}
                        className="px-2.5 py-1 text-[11px] font-extrabold bg-black text-white rounded-lg hover:bg-neutral-800 shadow-xs transition-colors"
                      >
                        {alert.actionLabel}
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Resolved
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Activity Visualizations & Circulation Statistics */}
          <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-black" />
                <h3 className="font-extrabold text-sm text-black">Today's Circulation & Traffic Trends</h3>
              </div>
              <span className="text-[10px] font-mono text-neutral-500">Hourly breakdown</span>
            </div>

            {/* Visual Bar Graph Simulation */}
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 items-end h-36 pt-4 pb-2 px-2 bg-neutral-50 rounded-xl border border-neutral-200">
              {[
                { time: '8 AM', issues: 3, returns: 1 },
                { time: '10 AM', issues: 8, returns: 5 },
                { time: '12 PM', issues: 14, returns: 9 },
                { time: '2 PM', issues: 11, returns: 12 },
                { time: '4 PM', issues: 9, returns: 6 },
                { time: '6 PM', issues: 6, returns: 4 },
                { time: '8 PM', issues: 4, returns: 2 },
                { time: 'Now', issues: 2, returns: 1 }
              ].map((slot, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1 h-24">
                    <div
                      style={{ height: `${(slot.issues / 16) * 100}%` }}
                      className="w-2.5 sm:w-3.5 bg-black rounded-t-sm"
                      title={`Issues: ${slot.issues}`}
                    ></div>
                    <div
                      style={{ height: `${(slot.returns / 16) * 100}%` }}
                      className="w-2.5 sm:w-3.5 bg-neutral-400 rounded-t-sm"
                      title={`Returns: ${slot.returns}`}
                    ></div>
                  </div>
                  <span className="text-[9px] font-mono text-neutral-600 font-semibold">{slot.time}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-6 mt-3 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-black rounded-xs"></span>
                <span>Books Issued (Total: 57)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-neutral-400 rounded-xs"></span>
                <span>Books Returned (Total: 40)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Col: Live Today's Activity Feed */}
        <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-sm text-black">Today's Activity Stream</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
              Live Feed
            </span>
          </div>

          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {MOCK_LIBRARIAN_TODAY_ACTIVITIES.map((act) => (
              <div key={act.id} className="p-3 bg-neutral-50 hover:bg-neutral-100/80 transition-colors rounded-xl border border-neutral-200 text-xs">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                    act.type === 'issue'
                      ? 'bg-black text-white'
                      : act.type === 'return'
                      ? 'bg-blue-600 text-white'
                      : act.type === 'fine_collected'
                      ? 'bg-emerald-600 text-white'
                      : act.type === 'new_member'
                      ? 'bg-purple-600 text-white'
                      : 'bg-amber-600 text-white'
                  }`}>
                    {act.badge}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">{act.time}</span>
                </div>
                <p className="font-extrabold text-black leading-snug">{act.title}</p>
                <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">{act.description}</p>
                <div className="mt-2 pt-1.5 border-t border-neutral-200 flex items-center justify-between text-[10px] text-neutral-500 font-mono">
                  <span>Operator: {act.user}</span>
                  <ChevronRight className="w-3 h-3 text-neutral-400" />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigateSection('circulation')}
            className="w-full mt-4 py-2 text-xs font-extrabold border-2 border-black rounded-xl hover:bg-black hover:text-white transition-colors text-center"
          >
            View Complete Circulation Audit Log →
          </button>
        </div>

      </div>

    </div>
  );
};
