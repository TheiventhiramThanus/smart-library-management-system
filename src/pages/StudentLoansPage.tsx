import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';
import {
  BookOpen,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Download,
  Calendar,
  Layers,
  Search,
  Filter,
  ShieldCheck,
  Building,
  QrCode,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

interface StudentLoansPageProps {
  navigate: (route: string, param?: string) => void;
}

interface LoanItem {
  id: string;
  bookId: string;
  title: string;
  author: string;
  coverUrl: string;
  category: string;
  borrowDate: string;
  dueDate: string;
  renewCount: number;
  maxRenews: number;
  status: 'active' | 'overdue' | 'returned' | 'reserved';
  callNumber: string;
  accessType: 'Physical Copy' | 'Digital Lending (30d)';
  pickupLocation?: string;
  returnDate?: string;
  fineAmount?: number;
}

const INITIAL_LOANS: LoanItem[] = [
  {
    id: 'loan-1',
    bookId: 'book-1',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    category: 'Computer Science',
    borrowDate: '2026-08-01',
    dueDate: '2026-08-22',
    renewCount: 1,
    maxRenews: 3,
    status: 'active',
    callNumber: 'QA76.9.D3 K54 2017',
    accessType: 'Physical Copy',
    pickupLocation: 'Main Library - Floor 3 (Shelf C-12)'
  },
  {
    id: 'loan-2',
    bookId: 'book-2',
    title: 'Clean Architecture: A Craftsman\'s Guide',
    author: 'Robert C. Martin',
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=400&q=80',
    category: 'Software Engineering',
    borrowDate: '2026-08-05',
    dueDate: '2026-08-26',
    renewCount: 0,
    maxRenews: 3,
    status: 'active',
    callNumber: 'QA76.76.D47 M37 2018',
    accessType: 'Physical Copy',
    pickupLocation: 'Engineering Library - Desk 2'
  },
  {
    id: 'loan-3',
    bookId: 'book-3',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    coverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=400&q=80',
    category: 'Psychology',
    borrowDate: '2026-08-10',
    dueDate: '2026-09-09',
    renewCount: 0,
    maxRenews: 2,
    status: 'active',
    callNumber: 'BF441 .K238 2011',
    accessType: 'Digital Lending (30d)'
  },
  {
    id: 'loan-4',
    bookId: 'book-4',
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell & Peter Norvig',
    coverUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
    category: 'Artificial Intelligence',
    borrowDate: '2026-08-14',
    dueDate: '2026-08-20',
    renewCount: 0,
    maxRenews: 2,
    status: 'reserved',
    callNumber: 'Q335 .R87 2020',
    accessType: 'Physical Copy',
    pickupLocation: 'Main Circulation Desk (Hold Shelf Slot #18)'
  },
  {
    id: 'loan-5',
    bookId: 'book-5',
    title: 'Introduction to Algorithms (CLRS)',
    author: 'Thomas H. Cormen et al.',
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80',
    category: 'Computer Science',
    borrowDate: '2026-06-10',
    dueDate: '2026-07-01',
    returnDate: '2026-06-28',
    renewCount: 1,
    maxRenews: 3,
    status: 'returned',
    callNumber: 'QA76.6 .C662 2009',
    accessType: 'Physical Copy'
  },
  {
    id: 'loan-6',
    bookId: 'book-6',
    title: 'Atomic Habits',
    author: 'James Clear',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
    category: 'Self-Growth',
    borrowDate: '2026-05-12',
    dueDate: '2026-06-02',
    returnDate: '2026-05-30',
    renewCount: 0,
    maxRenews: 3,
    status: 'returned',
    callNumber: 'BF637.B4 C58 2018',
    accessType: 'Physical Copy'
  }
];

export const StudentLoansPage: React.FC<StudentLoansPageProps> = ({ navigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [loans, setLoans] = useState<LoanItem[]>(INITIAL_LOANS);
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'reserved' | 'returned'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSlipModal, setShowSlipModal] = useState<LoanItem | null>(null);

  // Calculate stats
  const activeLoans = loans.filter(l => l.status === 'active');
  const reservedLoans = loans.filter(l => l.status === 'reserved');
  const returnedLoans = loans.filter(l => l.status === 'returned');

  // Handle renewal
  const handleRenewBook = (loanId: string) => {
    setLoans(prev => prev.map(loan => {
      if (loan.id === loanId) {
        if (loan.renewCount >= loan.maxRenews) {
          showToast('Renewal Limit Reached', 'This volume has reached maximum allowed renewals (3x).', 'error');
          return loan;
        }
        // Add 14 days to due date
        const currentDue = new Date(loan.dueDate);
        currentDue.setDate(currentDue.getDate() + 14);
        const newDueStr = currentDue.toISOString().split('T')[0];

        showToast('Loan Extended', `"${loan.title}" due date extended to ${newDueStr}.`, 'success');
        return {
          ...loan,
          dueDate: newDueStr,
          renewCount: loan.renewCount + 1
        };
      }
      return loan;
    }));
  };

  // Filtered loans
  const filteredLoans = loans.filter(loan => {
    if (filterTab === 'active' && loan.status !== 'active') return false;
    if (filterTab === 'reserved' && loan.status !== 'reserved') return false;
    if (filterTab === 'returned' && loan.status !== 'returned') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return loan.title.toLowerCase().includes(q) ||
             loan.author.toLowerCase().includes(q) ||
             loan.callNumber.toLowerCase().includes(q);
    }
    return true;
  });

  // Calculate days remaining
  const getDaysRemaining = (dueDateStr: string) => {
    const due = new Date(dueDateStr).getTime();
    const now = new Date('2026-08-16').getTime();
    const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <DashboardWrapper currentView="loans" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Clock className="w-3.5 h-3.5" />
              University Circulation & Borrowing Services
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Borrowed Books & Due Dates
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Manage active physical checkouts, digital lending licenses, renewal requests, and return receipts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                showToast('Clearance Verified', 'Your student library standing is 100% in good standing with zero fines.', 'success');
              }}
              className="px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-black" />
              Standing: Good ($0.00 Fines)
            </button>

            <button
              onClick={() => navigate('library')}
              className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Reserve More Books
            </button>
          </div>
        </div>

        {/* Stats Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Active Loans</span>
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {activeLoans.length}
            </div>
            <p className="text-[11px] text-black font-medium">3 physical • 1 digital</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Holds Ready</span>
              <Building className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {reservedLoans.length}
            </div>
            <p className="text-[11px] text-black font-bold">Ready at Main Desk</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Past Returned</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {returnedLoans.length}
            </div>
            <p className="text-[11px] text-black font-medium">Returned on time</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Accrued Fines</span>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              $0.00
            </div>
            <p className="text-[11px] text-black font-bold">100% Clean Account</p>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-black absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, author, or Call Number (e.g. QA76.9)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-black text-xs sm:text-sm text-black font-bold placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
              <button
                onClick={() => setFilterTab('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 border-black cursor-pointer ${
                  filterTab === 'all'
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                All Volumes ({loans.length})
              </button>

              <button
                onClick={() => setFilterTab('active')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black cursor-pointer ${
                  filterTab === 'active'
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Active Loans ({activeLoans.length})
              </button>

              <button
                onClick={() => setFilterTab('reserved')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black cursor-pointer ${
                  filterTab === 'reserved'
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                Ready for Pickup ({reservedLoans.length})
              </button>

              <button
                onClick={() => setFilterTab('returned')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black cursor-pointer ${
                  filterTab === 'returned'
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                History ({returnedLoans.length})
              </button>
            </div>
          </div>
        </div>

        {/* Loans Table / Cards */}
        <div className="space-y-4">
          {filteredLoans.map(loan => {
            const daysLeft = getDaysRemaining(loan.dueDate);
            const isNearDue = loan.status === 'active' && daysLeft <= 7;
            const canRenew = loan.status === 'active' && loan.renewCount < loan.maxRenews;

            return (
              <div
                key={loan.id}
                className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-black shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-all"
              >
                {/* Left: Book Cover & Details */}
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <img
                    src={loan.coverUrl}
                    alt={loan.title}
                    onClick={() => navigate('book', loan.bookId)}
                    className="w-16 h-24 object-cover rounded-xl border-2 border-black shadow-sm shrink-0 cursor-pointer hover:scale-105 transition-transform"
                  />

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black text-white">
                        {loan.category}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded border border-black bg-white text-black">
                        {loan.accessType}
                      </span>
                      {loan.status === 'active' && (
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border-2 border-black ${
                          isNearDue ? 'bg-black text-white' : 'bg-white text-black'
                        }`}>
                          {daysLeft > 0 ? `⏳ Due in ${daysLeft} days` : '⚠️ Due Today'}
                        </span>
                      )}
                      {loan.status === 'reserved' && (
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-black text-white border-2 border-black">
                          📌 Ready for Pickup
                        </span>
                      )}
                      {loan.status === 'returned' && (
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-white text-black border-2 border-black">
                          ✓ Returned & Checked In
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => navigate('book', loan.bookId)}
                      className="text-base sm:text-lg font-black text-black hover:underline cursor-pointer truncate"
                    >
                      {loan.title}
                    </h3>
                    <p className="text-xs text-black font-medium">by {loan.author}</p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-black font-bold">
                      <span className="font-mono">Call #: {loan.callNumber}</span>
                      <span>•</span>
                      <span>Borrowed: {loan.borrowDate}</span>
                      <span>•</span>
                      {loan.status === 'returned' ? (
                        <span className="font-black">Returned on: {loan.returnDate}</span>
                      ) : (
                        <span className="font-black underline">Due Date: {loan.dueDate}</span>
                      )}
                    </div>

                    {loan.pickupLocation && (
                      <p className="text-xs text-black font-semibold flex items-center gap-1.5 pt-0.5">
                        <Building className="w-3.5 h-3.5 shrink-0" />
                        <span>Location: {loan.pickupLocation}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end border-t-2 md:border-t-0 border-black/10 pt-4 md:pt-0">
                  {loan.status === 'active' && (
                    <button
                      onClick={() => handleRenewBook(loan.id)}
                      disabled={!canRenew}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border-2 border-black cursor-pointer ${
                        canRenew
                          ? 'bg-black text-white hover:bg-slate-800 shadow-sm'
                          : 'bg-slate-100 text-black/40 cursor-not-allowed'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Renew (14 Days)</span>
                      <span className="text-[10px] opacity-80">({loan.renewCount}/{loan.maxRenews})</span>
                    </button>
                  )}

                  <button
                    onClick={() => setShowSlipModal(loan)}
                    className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 border-2 border-black transition-colors cursor-pointer"
                    title="View & Download Official Checkout Receipt"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Receipt Slip</span>
                  </button>

                  <button
                    onClick={() => navigate('book', loan.bookId)}
                    className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 border-2 border-black transition-colors cursor-pointer"
                  >
                    <span>View Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Official Circulation Rules Banner */}
        <div className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase text-black">
            <Info className="w-4 h-4" />
            University Circulation & Academic Loan Guidelines
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium text-black">
            <div className="space-y-1">
              <strong className="block text-black font-black">Standard Loan Period:</strong>
              <p>Undergraduates receive 21-day loan periods; Graduate and Faculty scholars receive 60-day terms with unlimited digital lending renewals.</p>
            </div>
            <div className="space-y-1">
              <strong className="block text-black font-black">Self-Service Renewals:</strong>
              <p>Volumes can be renewed up to 3 times online provided no hold requests are queued by other scholars.</p>
            </div>
            <div className="space-y-1">
              <strong className="block text-black font-black">Hold Pickup Window:</strong>
              <p>Reserved items are retained at Circulation Desk B for 5 business days before returning to the general stacks.</p>
            </div>
          </div>
        </div>

        {/* Digital Slip Modal */}
        {showSlipModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-black">
              {/* Slip Header */}
              <div className="flex items-start justify-between border-b-2 border-black pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span className="font-black text-sm uppercase tracking-tight">Smart Library Systems</span>
                  </div>
                  <h4 className="text-xl font-black mt-1">Official Circulation Slip</h4>
                  <p className="text-xs font-mono font-bold">Transaction #: TXN-2026-{showSlipModal.id.toUpperCase()}</p>
                </div>
                <div className="p-2 border-2 border-black rounded-xl">
                  <QrCode className="w-10 h-10" />
                </div>
              </div>

              {/* Scholar & Book Details */}
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3.5 rounded-2xl border-2 border-black font-bold">
                  <div>
                    <span className="text-[10px] text-black/60 uppercase block">Borrower</span>
                    <span>{currentUser.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-black/60 uppercase block">Scholar ID</span>
                    <span className="font-mono">{currentUser.membershipId}</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-[10px] text-black/60 uppercase block">Department</span>
                    <span>{currentUser.department}</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-[10px] text-black/60 uppercase block">Loan Status</span>
                    <span className="uppercase font-black">{showSlipModal.status}</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="text-[10px] text-black/60 uppercase block font-bold">Item Description</span>
                  <p className="font-black text-sm">{showSlipModal.title}</p>
                  <p className="text-xs font-medium">Author: {showSlipModal.author}</p>
                  <p className="text-xs font-mono font-bold">Call Number: {showSlipModal.callNumber}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/10 font-bold">
                  <div>
                    <span className="text-[10px] text-black/60 uppercase block">Date Borrowed</span>
                    <span>{showSlipModal.borrowDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-black/60 uppercase block">Due Date</span>
                    <span className="font-black text-sm underline">{showSlipModal.dueDate}</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowSlipModal(null)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast('Slip Downloaded', 'PDF Circulation Slip saved to your downloads.', 'success');
                    setShowSlipModal(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Slip</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
};
