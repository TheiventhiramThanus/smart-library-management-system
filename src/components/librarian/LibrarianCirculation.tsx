import React, { useState, useMemo } from 'react';
import {
  ArrowRightLeft,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Plus,
  RefreshCw,
  Printer,
  Download,
  Calendar,
  DollarSign,
  User,
  BookOpen,
  Filter,
  Send,
  ShieldAlert,
  HelpCircle,
  QrCode,
  X,
  FileText,
  Bookmark
} from 'lucide-react';
import {
  LibrarianCirculationRecord,
  LibrarianMember,
  MOCK_LIBRARIAN_MEMBERS
} from '../../data/mockLibrarianModulesData';
import { Book } from '../../types';
import { useLibrary } from '../../context/LibraryContext';

interface LibrarianCirculationProps {
  books?: Book[];
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianCirculation: React.FC<LibrarianCirculationProps> = ({
  books: propBooks,
  onQuickAction,
  onShowToast
}) => {
  const {
    books: contextBooks,
    borrowRecords,
    members: contextMembers,
    issueLoanToMember,
    returnPhysicalBook,
    renewPhysicalBook
  } = useLibrary();

  const books = propBooks && propBooks.length > 0 ? propBooks : contextBooks;
  const members = contextMembers;

  const [activeTab, setActiveTab] = useState<'active_loans' | 'issue_wizard' | 'return_wizard' | 'overdue' | 'history'>('active_loans');
  
  // Transform borrowRecords into LibrarianCirculationRecord format
  const records = useMemo<LibrarianCirculationRecord[]>(() => {
    return borrowRecords.map(b => ({
      id: b.id,
      transactionType: (b.transactionType as any) || (b.status === 'returned' ? 'return' : 'issue'),
      bookId: b.bookId,
      bookTitle: b.bookTitle,
      bookAuthor: b.bookAuthor,
      bookCover: b.bookCover,
      bookBarcode: b.bookBarcode || `BC-${b.bookId.toUpperCase()}`,
      bookCallNumber: b.bookCallNumber || 'QA 76.5 .K2025',
      memberId: b.userId,
      memberName: b.userName,
      memberEmail: b.userEmail,
      memberType: b.memberType || 'Student',
      issueDate: b.issueDate || b.borrowDate,
      dueDate: b.dueDate,
      returnDate: b.returnDate,
      status: b.status as any,
      renewalsCount: b.renewalsCount || b.renewalCount || 0,
      maxRenewals: b.maxRenewals || 3,
      conditionOnReturn: b.conditionOnReturn,
      calculatedFine: b.calculatedFine || b.fineAmount || 0,
      fineStatus: b.fineStatus || 'none',
      processedBy: b.processedBy || 'Circulation Desk',
      shelfLocation: b.shelfLocation || 'Floor 2 • Aisle 4'
    }));
  }, [borrowRecords]);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [overdueDaysFilter, setOverdueDaysFilter] = useState<'All' | '1-7' | '8-14' | '15-30' | '30+'>('All');
  const [historyTypeFilter, setHistoryTypeFilter] = useState('All');

  // ISSUE BOOK WIZARD STATE
  const [issueMemberQuery, setIssueMemberQuery] = useState('');
  const [issueBookQuery, setIssueBookQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<LibrarianMember | null>(members[0] || null);
  const [selectedBook, setSelectedBook] = useState<Book | null>((books && books.length > 0) ? books[0] : null);
  const [loanPeriodDays, setLoanPeriodDays] = useState(14);
  const [maxRenewals, setMaxRenewals] = useState(2);

  // RETURN BOOK WIZARD STATE
  const [returnBarcodeQuery, setReturnBarcodeQuery] = useState('');
  const [selectedReturnRecord, setSelectedReturnRecord] = useState<LibrarianCirculationRecord | null>(records[0] || null);
  const [bookCondition, setBookCondition] = useState<'Good' | 'Damaged' | 'Pages Missing' | 'Water Damaged'>('Good');
  const [waiveOverdueFine, setWaiveOverdueFine] = useState(false);

  // RECEIPT MODAL STATE
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Active loans list
  const activeLoans = useMemo(() => {
    return records.filter(r => r.status === 'active' || r.status === 'overdue' || r.status === 'renewed');
  }, [records]);

  // Overdue records
  const overdueRecords = useMemo(() => {
    return records.filter(r => r.status === 'overdue');
  }, [records]);

  // History records
  const historyRecords = useMemo(() => {
    return records.filter(r => {
      const matchSearch =
        r.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.bookBarcode.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = historyTypeFilter === 'All' || r.transactionType === historyTypeFilter;
      return matchSearch && matchType;
    });
  }, [records, searchQuery, historyTypeFilter]);

  // ISSUE BOOK SUBMIT
  const handleExecuteIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !selectedBook) return;

    if (selectedMember.status !== 'active') {
      onShowToast(`Cannot issue book: Member account is ${selectedMember.status.toUpperCase()}`, 'error');
      return;
    }

    if (selectedBook.availableCopies <= 0) {
      onShowToast(`No physical copies available for "${selectedBook.title}"`, 'error');
      return;
    }

    const createdRecord = issueLoanToMember(selectedBook.id, selectedMember, loanPeriodDays);
    if (!createdRecord) {
      onShowToast(`Failed to issue loan. Check book stock.`, 'error');
      return;
    }

    setReceiptData({
      type: 'ISSUE RECEIPT',
      recordId: createdRecord.id,
      title: selectedBook.title,
      member: selectedMember.name,
      memberId: selectedMember.membershipId,
      issueDate: createdRecord.issueDate,
      dueDate: createdRecord.dueDate,
      barcode: createdRecord.bookBarcode
    });
    setShowReceiptModal(true);
    onShowToast(`Book "${selectedBook.title}" successfully issued to ${selectedMember.name}`, 'success');
    setActiveTab('active_loans');
  };

  // RETURN BOOK SUBMIT
  const handleExecuteReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReturnRecord) return;

    let fine = 0;
    if (selectedReturnRecord.status === 'overdue' && !waiveOverdueFine) {
      fine = 3.50; // Daily fine rate
    }
    if (bookCondition === 'Damaged') fine += 15.00;
    else if (bookCondition === 'Water Damaged') fine += 25.00;
    else if (bookCondition === 'Pages Missing') fine += 20.00;

    returnPhysicalBook(selectedReturnRecord.id, bookCondition, fine);

    setReceiptData({
      type: 'RETURN CONFIRMATION RECEIPT',
      recordId: selectedReturnRecord.id,
      title: selectedReturnRecord.bookTitle,
      member: selectedReturnRecord.memberName,
      returnDate: new Date().toISOString().split('T')[0],
      condition: bookCondition,
      fineAssessed: fine > 0 ? `$${fine.toFixed(2)}` : 'None ($0.00)'
    });
    setShowReceiptModal(true);
    onShowToast(`Book "${selectedReturnRecord.bookTitle}" returned in ${bookCondition} condition`, 'success');
    setActiveTab('active_loans');
  };

  // RENEW BOOK
  const handleRenewLoan = (rec: LibrarianCirculationRecord) => {
    const success = renewPhysicalBook(rec.id);
    if (success) {
      onShowToast(`Loan extended 14 days for "${rec.bookTitle}".`, 'success');
    } else {
      onShowToast(`Maximum renewal limit reached or book not found.`, 'error');
    }
  };

  // SEND OVERDUE REMINDER
  const handleSendReminder = (rec: LibrarianCirculationRecord, noticeType: string) => {
    onShowToast(`${noticeType} dispatched to ${rec.memberName} (${rec.memberEmail})`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Tabs */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                Front-Desk Circulation Desk
              </span>
              <span className="text-xs text-neutral-500 font-mono">Loan & Check-in Control</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Circulation Desk: Borrowing & Returns
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Issue books, process returns with condition inspection, compute fines, manage renewals, and handle overdues.
            </p>
          </div>

          {/* Tab buttons */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-neutral-100 rounded-xl border border-neutral-300">
            <button
              onClick={() => setActiveTab('active_loans')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                activeTab === 'active_loans' ? 'bg-white text-black shadow-xs border border-black' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Active Loans ({activeLoans.length})
            </button>
            <button
              onClick={() => setActiveTab('issue_wizard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1 ${
                activeTab === 'issue_wizard' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              <ArrowRightLeft className="w-3 h-3 text-emerald-400" />
              <span>Issue Book</span>
            </button>
            <button
              onClick={() => setActiveTab('return_wizard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1 ${
                activeTab === 'return_wizard' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              <RotateCcw className="w-3 h-3 text-blue-400" />
              <span>Return Book</span>
            </button>
            <button
              onClick={() => setActiveTab('overdue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                activeTab === 'overdue' ? 'bg-rose-600 text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Overdue ({overdueRecords.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                activeTab === 'history' ? 'bg-white text-black shadow-xs border border-black' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Transaction Log
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ACTIVE LOANS */}
      {activeTab === 'active_loans' && (
        <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs uppercase tracking-wider text-black">Active Lending Registry</span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                {activeLoans.length} Loans
              </span>
            </div>
            <p className="text-xs text-neutral-500 font-mono">Extend loan / return directly</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Book & Barcode</th>
                  <th className="p-3.5">Borrower</th>
                  <th className="p-3.5">Issue Date</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5 text-center">Renewals</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Desk Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {activeLoans.map((loan) => {
                  const isOverdue = loan.status === 'overdue';
                  return (
                    <tr key={loan.id} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={loan.bookCover}
                            alt={loan.bookTitle}
                            className="w-10 h-14 object-cover rounded-lg border border-black shadow-xs shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-extrabold text-black truncate">{loan.bookTitle}</p>
                            <p className="text-[11px] text-neutral-600 font-medium truncate">{loan.bookAuthor}</p>
                            <span className="text-[10px] text-neutral-500 font-mono block mt-0.5">{loan.bookBarcode}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <p className="font-extrabold text-black">{loan.memberName}</p>
                        <p className="text-[10px] text-neutral-500 font-mono">{loan.memberType} • {loan.memberEmail}</p>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-neutral-600">{loan.issueDate}</td>

                      <td className="p-3.5 font-mono text-[11px]">
                        <span className={isOverdue ? 'font-black text-rose-600' : 'font-bold text-black'}>
                          {loan.dueDate}
                        </span>
                        {isOverdue && (
                          <span className="block text-[9px] font-bold text-rose-600 uppercase">Late Return</span>
                        )}
                      </td>

                      <td className="p-3.5 text-center font-mono font-bold">
                        {loan.renewalsCount} / {loan.maxRenewals}
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                          isOverdue
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : loan.status === 'renewed'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}>
                          {loan.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedReturnRecord(loan);
                              setActiveTab('return_wizard');
                            }}
                            className="px-2 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg hover:bg-neutral-800 transition-colors"
                          >
                            Return
                          </button>
                          <button
                            onClick={() => handleRenewLoan(loan)}
                            disabled={loan.renewalsCount >= loan.maxRenewals}
                            className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black disabled:opacity-40"
                            title="Extend Due Date (Renew 14 Days)"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ISSUE BOOK WIZARD */}
      {activeTab === 'issue_wizard' && (
        <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-xs max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-neutral-100">
            <div>
              <h3 className="text-lg font-black text-black">Issue Book (Loan Processing Wizard)</h3>
              <p className="text-xs text-neutral-600">Select borrower and target book copy, verify eligibility, and confirm loan terms.</p>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-black text-white">
              Step 1 of 1
            </span>
          </div>

          <form onSubmit={handleExecuteIssue} className="space-y-6 text-xs font-medium">
            
            {/* Step A: Borrower Selection */}
            <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-black uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-4 h-4 text-black" />
                  1. Select Library Patron
                </span>
                <span className="text-[11px] font-mono text-neutral-500">Limits & Fines Check</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOCK_LIBRARIAN_MEMBERS.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMember(m)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                      selectedMember.id === m.id
                        ? 'border-black bg-white shadow-xs'
                        : 'border-neutral-200 bg-white hover:border-neutral-400'
                    }`}
                  >
                    <img src={m.avatar} alt={m.name} className="w-10 h-10 rounded-xl object-cover border border-black shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-black truncate">{m.name}</p>
                      <p className="text-[10px] text-neutral-500 font-mono">{m.membershipId} • {m.memberType}</p>
                      <div className="flex items-center gap-2 text-[10px] font-mono mt-1">
                        <span className={m.activeLoansCount >= m.maxLoanLimit ? 'text-rose-600 font-bold' : 'text-emerald-700'}>
                          Loans: {m.activeLoansCount}/{m.maxLoanLimit}
                        </span>
                        <span>•</span>
                        <span className={m.unpaidFines > 0 ? 'text-rose-600 font-bold' : 'text-neutral-500'}>
                          Fines: ${m.unpaidFines.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step B: Book Selection */}
            <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-black uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-black" />
                  2. Select Book to Issue
                </span>
                <span className="text-[11px] font-mono text-neutral-500">Scan barcode or pick from catalog</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {books.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBook(b)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                      selectedBook.id === b.id
                        ? 'border-black bg-white shadow-xs'
                        : 'border-neutral-200 bg-white hover:border-neutral-400'
                    }`}
                  >
                    <img src={b.coverUrl} alt={b.title} className="w-10 h-14 object-cover rounded border border-black shrink-0" />
                    <div className="min-w-0">
                      <p className="font-extrabold text-black truncate">{b.title}</p>
                      <p className="text-[10px] text-neutral-500 truncate">{b.author}</p>
                      <span className={`inline-block mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        b.availableCopies > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {b.availableCopies > 0 ? `${b.availableCopies} available` : 'None in stock'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step C: Loan Terms & Calculations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Loan Period (Days)</label>
                <select
                  value={loanPeriodDays}
                  onChange={(e) => setLoanPeriodDays(parseInt(e.target.value))}
                  className="w-full p-2 border border-black rounded-xl bg-white font-bold"
                >
                  <option value={7}>7 Days (Short Term)</option>
                  <option value={14}>14 Days (Standard Academic Loan)</option>
                  <option value={30}>30 Days (Faculty / Research Extended)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Max Allowed Renewals</label>
                <select
                  value={maxRenewals}
                  onChange={(e) => setMaxRenewals(parseInt(e.target.value))}
                  className="w-full p-2 border border-black rounded-xl bg-white font-bold"
                >
                  <option value={1}>1 Renewal Allowed</option>
                  <option value={2}>2 Renewals Allowed (Default)</option>
                  <option value={3}>3 Renewals Allowed</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setActiveTab('active_loans')}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!selectedBook || selectedBook.availableCopies <= 0 || selectedMember.status !== 'active'}
                className="px-6 py-2.5 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800 disabled:opacity-40 shadow-xs flex items-center gap-2"
              >
                <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
                <span>Confirm & Issue Book Copy</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* TAB 3: RETURN BOOK WIZARD */}
      {activeTab === 'return_wizard' && (
        <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-xs max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-neutral-100">
            <div>
              <h3 className="text-lg font-black text-black">Return Book & Condition Inspection</h3>
              <p className="text-xs text-neutral-600">Scan book barcode, inspect physical condition, compute fines, and route holds.</p>
            </div>
          </div>

          <form onSubmit={handleExecuteReturn} className="space-y-4 text-xs font-medium">
            
            <div>
              <label className="block text-[11px] font-bold text-neutral-700 mb-1">Select / Scan Checked-out Item</label>
              <select
                value={selectedReturnRecord?.id || ''}
                onChange={(e) => {
                  const r = records.find(item => item.id === e.target.value);
                  if (r) setSelectedReturnRecord(r);
                }}
                className="w-full p-2 border border-black rounded-xl bg-white font-bold"
              >
                {activeLoans.map(loan => (
                  <option key={loan.id} value={loan.id}>
                    {loan.bookTitle} (Borrower: {loan.memberName} • Due: {loan.dueDate})
                  </option>
                ))}
              </select>
            </div>

            {selectedReturnRecord && (
              <div className="p-3.5 bg-neutral-50 border border-neutral-300 rounded-xl flex items-start gap-3">
                <img
                  src={selectedReturnRecord.bookCover}
                  alt={selectedReturnRecord.bookTitle}
                  className="w-12 h-16 object-cover rounded-lg border border-black shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="font-extrabold text-xs text-black">{selectedReturnRecord.bookTitle}</h4>
                  <p className="text-[11px] text-neutral-600">{selectedReturnRecord.bookAuthor}</p>
                  <p className="text-[10px] text-neutral-500 font-mono mt-1">
                    Borrower: {selectedReturnRecord.memberName} ({selectedReturnRecord.memberEmail})
                  </p>
                  <p className="text-[10px] font-mono text-neutral-500">
                    Issued: {selectedReturnRecord.issueDate} • Due Date: {selectedReturnRecord.dueDate}
                  </p>
                </div>
              </div>
            )}

            {/* Condition Check */}
            <div>
              <label className="block text-[11px] font-bold text-neutral-700 mb-1">Physical Condition on Return</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Good', fee: '$0' },
                  { label: 'Damaged', fee: '+$15' },
                  { label: 'Pages Missing', fee: '+$20' },
                  { label: 'Water Damaged', fee: '+$25' }
                ].map((cond) => (
                  <button
                    type="button"
                    key={cond.label}
                    onClick={() => setBookCondition(cond.label as any)}
                    className={`p-2.5 rounded-xl border text-center font-bold ${
                      bookCondition === cond.label
                        ? 'bg-black text-white border-black shadow-xs'
                        : 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:bg-white'
                    }`}
                  >
                    <span className="block text-xs">{cond.label}</span>
                    <span className="block text-[10px] opacity-80">{cond.fee}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Reservation Hold Check notice */}
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2.5">
              <Bookmark className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-xs text-amber-900">Hold Routing Active</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  If this title has waiting reservations, returning it will automatically alert the next queued member and designate Hold Shelf 04.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setActiveTab('active_loans')}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800 shadow-xs flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-blue-400" />
                <span>Complete Return & Check-in</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* TAB 4: OVERDUE MANAGEMENT */}
      {activeTab === 'overdue' && (
        <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b-2 border-black bg-rose-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-700" />
              <span className="font-extrabold text-xs uppercase tracking-wider text-rose-900">Overdue Items & Defaulters</span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                {overdueRecords.length} Items Late
              </span>
            </div>
            <button
              onClick={() => onShowToast('Automated batch overdue reminders dispatched to all late borrowers', 'success')}
              className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-extrabold hover:bg-rose-700 flex items-center gap-1.5"
            >
              <Send className="w-3 h-3" />
              <span>Send Batch Reminders</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Borrower Contact</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5 text-center">Days Overdue</th>
                  <th className="p-3.5 text-right">Accrued Fine</th>
                  <th className="p-3.5 text-right">Notice Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {overdueRecords.map((ov) => (
                  <tr key={ov.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5">
                      <p className="font-extrabold text-black">{ov.bookTitle}</p>
                      <p className="text-[10px] text-neutral-500 font-mono">{ov.bookBarcode} • {ov.bookCallNumber}</p>
                    </td>

                    <td className="p-3.5">
                      <p className="font-extrabold text-black">{ov.memberName}</p>
                      <p className="text-[11px] text-neutral-600">{ov.memberEmail}</p>
                    </td>

                    <td className="p-3.5 font-mono text-[11px] font-bold text-rose-600">{ov.dueDate}</td>

                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">
                        14 Days
                      </span>
                    </td>

                    <td className="p-3.5 text-right font-mono font-bold text-rose-600">
                      ${ov.calculatedFine.toFixed(2)}
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleSendReminder(ov, '1st Gentle Reminder')}
                          className="px-2 py-1 border border-black rounded-lg hover:bg-neutral-100 text-[10px] font-bold"
                        >
                          1st Notice
                        </button>
                        <button
                          onClick={() => handleSendReminder(ov, 'Final Notice & Suspension Warning')}
                          className="px-2 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 text-[10px] font-extrabold"
                        >
                          Final Notice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: TRANSACTION HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs uppercase tracking-wider text-black">Circulation Ledger & Audit History</span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
                {historyRecords.length} Transactions
              </span>
            </div>
            <button
              onClick={() => onShowToast('Exported complete transaction ledger as CSV', 'success')}
              className="px-3 py-1.5 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Transaction ID</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Member</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Processed By</th>
                  <th className="p-3.5 text-right">Fine Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {historyRecords.map((h) => (
                  <tr key={h.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5 font-mono text-[11px] font-bold text-neutral-600">{h.id}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                        h.transactionType === 'issue'
                          ? 'bg-black text-white'
                          : h.transactionType === 'return'
                          ? 'bg-blue-600 text-white'
                          : h.transactionType === 'lost'
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}>
                        {h.transactionType}
                      </span>
                    </td>
                    <td className="p-3.5 font-extrabold text-black">{h.bookTitle}</td>
                    <td className="p-3.5 font-medium text-neutral-700">{h.memberName}</td>
                    <td className="p-3.5 font-mono text-[11px] text-neutral-600">{h.issueDate}</td>
                    <td className="p-3.5 text-neutral-600">{h.processedBy}</td>
                    <td className="p-3.5 text-right font-mono font-bold">
                      {h.calculatedFine > 0 ? `$${h.calculatedFine.toFixed(2)}` : '$0.00'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RECEIPT MODAL */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1 text-center">Circulation Receipt</h3>

            {/* Thermal Receipt Visual */}
            <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl font-mono text-xs space-y-2 mt-3">
              <div className="text-center pb-2 border-b border-dashed border-neutral-400">
                <p className="font-extrabold text-black">SMART UNIVERSITY LIBRARY</p>
                <p className="text-[10px] text-neutral-500">CIRCULATION TERMINAL #04</p>
                <p className="text-[10px] font-bold mt-1 text-black">{receiptData.type}</p>
              </div>

              <div className="space-y-1 text-[11px]">
                <p><span className="text-neutral-500">REF:</span> {receiptData.recordId}</p>
                <p><span className="text-neutral-500">ITEM:</span> {receiptData.title}</p>
                <p><span className="text-neutral-500">PATRON:</span> {receiptData.member}</p>
                {receiptData.dueDate && <p><span className="text-neutral-500">DUE DATE:</span> <strong className="text-black">{receiptData.dueDate}</strong></p>}
                {receiptData.returnDate && <p><span className="text-neutral-500">RETURNED:</span> {receiptData.returnDate}</p>}
                {receiptData.condition && <p><span className="text-neutral-500">CONDITION:</span> {receiptData.condition}</p>}
                {receiptData.fineAssessed && <p><span className="text-neutral-500">FINE:</span> {receiptData.fineAssessed}</p>}
              </div>

              <div className="text-center pt-2 border-t border-dashed border-neutral-400 text-[10px] text-neutral-500">
                Thank you for using the Smart Library!
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowReceiptModal(false)}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  onShowToast('Receipt printed to desk thermal printer', 'success');
                }}
                className="px-5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
