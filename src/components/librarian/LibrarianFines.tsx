import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Printer,
  Download,
  CreditCard,
  Wallet,
  Coins,
  Send,
  X,
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import {
  LibrarianFine,
  MOCK_LIBRARIAN_MEMBERS
} from '../../data/mockLibrarianModulesData';
import { useLibrary } from '../../context/LibraryContext';
import { openPrintablePdfReceipt } from '../../utils/receiptPdf';

interface LibrarianFinesProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianFines: React.FC<LibrarianFinesProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const {
    fineRecords: fines,
    payFine,
    waiveFine,
    addFineRecord,
    members,
    borrowRecords
  } = useLibrary();

  const [isRunningAutomation, setIsRunningAutomation] = useState(false);

  const handleRunAutomationCron = async () => {
    setIsRunningAutomation(true);
    try {
      const res = await fetch('/api/automation/run-checks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrowRecords }),
      });
      const data = await res.json();
      const remCount = data.reminders?.length || 0;
      onShowToast(
        `Daily Fine & 2-Day Reminder Cron Complete: ${remCount} due/overdue alerts dispatched.`,
        'success'
      );
    } catch {
      onShowToast('Could not trigger server automation sweep.', 'error');
    } finally {
      setIsRunningAutomation(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'unpaid' | 'paid' | 'waived'>('All');

  // Modals
  const [showCollectModal, setShowCollectModal] = useState(false);
  const [showWaiveModal, setShowWaiveModal] = useState(false);
  const [showCustomFineModal, setShowCustomFineModal] = useState(false);
  const [selectedFine, setSelectedFine] = useState<LibrarianFine | null>(null);

  // Collect form
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Online/UPI' | 'Library Wallet'>('Cash');
  const [collectAmount, setCollectAmount] = useState<number>(0);

  // Waive form
  const [waiveReason, setWaiveReason] = useState('');

  // Custom fine form
  const [customFineForm, setCustomFineForm] = useState({
    memberId: members[0]?.id || 'mem-1',
    reason: 'Damaged Book' as const,
    amount: 15.00,
    notes: ''
  });

  // Calculate fine metrics
  const totalUnpaid = useMemo(() => {
    return fines
      .filter(f => f.status === 'unpaid' || f.status === 'partially_paid')
      .reduce((sum, f) => sum + (f.amount - (f.paidAmount || 0)), 0);
  }, [fines]);

  const totalCollected = useMemo(() => {
    return fines
      .filter(f => f.status === 'paid' || f.status === 'partially_paid')
      .reduce((sum, f) => sum + (f.paidAmount || 0), 0);
  }, [fines]);

  const totalWaived = useMemo(() => {
    return fines
      .filter(f => f.status === 'waived')
      .reduce((sum, f) => sum + f.amount, 0);
  }, [fines]);

  // Filtered fines
  const filteredFines = useMemo(() => {
    return fines.filter(f => {
      const matchSearch =
        f.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.bookTitle && f.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchStatus = statusFilter === 'All' || f.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [fines, searchQuery, statusFilter]);

  // Collect payment handler
  const handleOpenCollect = (fine: LibrarianFine) => {
    setSelectedFine(fine);
    setCollectAmount(fine.amount - (fine.paidAmount || 0));
    setShowCollectModal(true);
  };

  const handleOpenWaive = (fine: LibrarianFine) => {
    setSelectedFine(fine);
    setWaiveReason('');
    setShowWaiveModal(true);
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFine) return;
    payFine(selectedFine.id, collectAmount, paymentMethod);
    setShowCollectModal(false);
    onShowToast(`Collected $${collectAmount.toFixed(2)} via ${paymentMethod} for Receipt #${selectedFine.receiptNumber}`, 'success');
  };

  const handleExecuteWaive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFine || !waiveReason) return;
    waiveFine(selectedFine.id, waiveReason, 'Chief Librarian');
    setShowWaiveModal(false);
    onShowToast(`Fine of $${selectedFine.amount.toFixed(2)} waived for ${selectedFine.memberName}`, 'success');
  };

  const handleCreateCustomFine = (e: React.FormEvent) => {
    e.preventDefault();
    const mem = members.find(m => m.id === customFineForm.memberId) || members[0];
    if (!mem) return;
    addFineRecord({
      receiptNumber: `RCP-${Math.floor(9000 + Math.random() * 900)}`,
      memberId: mem.id,
      memberName: mem.name,
      memberEmail: mem.email,
      memberPhone: mem.phone,
      reason: customFineForm.reason,
      amount: customFineForm.amount,
      status: 'unpaid',
      paidAmount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    });
    setShowCustomFineModal(false);
    onShowToast(`Fine of $${customFineForm.amount.toFixed(2)} assessed to ${mem.name}`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Metrics */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                Fines & Fee Collection
              </span>
              <span className="text-xs text-neutral-500 font-mono">Cash & Digital Register</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Fines, Penalties & Payment Desk
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Collect overdue fines, process replacement costs for lost/damaged books, issue receipts, and waive penalties.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleRunAutomationCron}
              disabled={isRunningAutomation}
              className="px-3.5 py-2 border-2 border-black bg-white text-black rounded-xl text-xs font-extrabold hover:bg-neutral-100 flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isRunningAutomation ? 'Running Cron...' : 'Run Overdue & Reminder Cron'}</span>
            </button>
            <button
              onClick={() => setShowCustomFineModal(true)}
              className="px-4 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assess Custom Penalty</span>
            </button>
          </div>
        </div>

        {/* 3 Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="p-3.5 bg-rose-50 border-2 border-rose-300 rounded-xl">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-800">Total Unpaid Fines</p>
            <p className="text-2xl font-black text-rose-600 mt-1">${totalUnpaid.toFixed(2)}</p>
            <p className="text-[10px] text-rose-700 font-medium mt-0.5">Outstanding patron balances</p>
          </div>

          <div className="p-3.5 bg-emerald-50 border-2 border-emerald-300 rounded-xl">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">Collected Payments</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">${totalCollected.toFixed(2)}</p>
            <p className="text-[10px] text-emerald-700 font-medium mt-0.5">Cash, UPI & library wallet</p>
          </div>

          <div className="p-3.5 bg-neutral-50 border-2 border-neutral-300 rounded-xl">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-700">Waived / Forgiven</p>
            <p className="text-2xl font-black text-neutral-800 mt-1">${totalWaived.toFixed(2)}</p>
            <p className="text-[10px] text-neutral-500 font-medium mt-0.5">Approved library exemptions</p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-neutral-200">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by patron name, receipt #, or book..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black focus:outline-none font-medium"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Fine Statuses</option>
              <option value="unpaid">Unpaid / Outstanding</option>
              <option value="paid">Paid & Cleared</option>
              <option value="waived">Waived / Exempt</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fines Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Fine Register</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {filteredFines.length} Entries
            </span>
          </div>
          <button
            onClick={() => onShowToast('Exported Fine Register to CSV / Excel', 'success')}
            className="px-3 py-1 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Register</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Receipt #</th>
                <th className="p-3.5">Patron</th>
                <th className="p-3.5">Reason & Item</th>
                <th className="p-3.5 text-right">Fine Amount</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Desk Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredFines.map((fine) => {
                const isUnpaid = fine.status === 'unpaid';
                return (
                  <tr key={fine.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5 font-mono text-[11px] font-bold text-neutral-600">
                      {fine.receiptNumber}
                    </td>

                    <td className="p-3.5">
                      <p className="font-extrabold text-black">{fine.memberName}</p>
                      <p className="text-[10px] text-neutral-500 font-mono">{fine.memberEmail}</p>
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        fine.reason === 'Lost Book'
                          ? 'bg-rose-100 text-rose-800'
                          : fine.reason === 'Damaged Book'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-neutral-100 text-neutral-800'
                      }`}>
                        {fine.reason}
                      </span>
                      {fine.bookTitle && (
                        <p className="text-[11px] text-neutral-600 font-medium mt-0.5 truncate max-w-xs">{fine.bookTitle}</p>
                      )}
                    </td>

                    <td className="p-3.5 text-right font-mono font-black text-sm text-black">
                      ${fine.amount.toFixed(2)}
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                        isUnpaid
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : fine.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-neutral-200 text-neutral-800'
                      }`}>
                        {fine.status}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isUnpaid ? (
                          <>
                            <button
                              onClick={() => handleOpenCollect(fine)}
                              className="px-2.5 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg hover:bg-neutral-800 shadow-xs"
                            >
                              Collect Payment
                            </button>
                            <button
                              onClick={() => handleOpenWaive(fine)}
                              className="px-2 py-1 border border-black text-[10px] font-bold rounded-lg hover:bg-neutral-100"
                            >
                              Waive
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => {
                              openPrintablePdfReceipt({
                                title: 'Library Fine Payment Receipt',
                                receiptNumber: fine.receiptNumber,
                                memberName: fine.memberName,
                                memberId: fine.memberId,
                                itemLabel: fine.bookTitle ? `${fine.reason}: ${fine.bookTitle}` : fine.reason,
                                amount: `$${(fine.paidAmount || fine.amount).toFixed(2)} USD`,
                                gateway: fine.paymentMethod || 'Library Desk',
                                status: fine.status.toUpperCase(),
                                dateStr: fine.paymentDate || fine.createdAt,
                              });
                              onShowToast(`Receipt #${fine.receiptNumber} opened for PDF/print`, 'success');
                            }}
                            className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black"
                            title="Print / Download PDF Receipt"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* COLLECT PAYMENT MODAL */}
      {showCollectModal && selectedFine && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCollectModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Collect Fine Payment</h3>
            <p className="text-xs text-neutral-600 mb-4">Patron: {selectedFine.memberName} • Amount Due: ${selectedFine.amount.toFixed(2)}</p>

            <form onSubmit={handleExecutePayment} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Cash', icon: Coins },
                    { id: 'Card', icon: CreditCard },
                    { id: 'Online/UPI', icon: DollarSign },
                    { id: 'Library Wallet', icon: Wallet }
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold ${
                          paymentMethod === m.id
                            ? 'bg-black text-white border-black'
                            : 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:bg-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{m.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Amount Tendered ($)</label>
                <input
                  type="number"
                  step="0.50"
                  min="0.50"
                  max={selectedFine.amount}
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(parseFloat(e.target.value) || 0)}
                  className="w-full p-2 border border-black rounded-xl text-base font-mono font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowCollectModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Confirm & Print Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WAIVE FINE MODAL */}
      {showWaiveModal && selectedFine && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowWaiveModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Waive Fine Penalty</h3>
            <p className="text-xs text-neutral-600 mb-4">Waiving ${selectedFine.amount.toFixed(2)} for {selectedFine.memberName}. Reason is logged for audit.</p>

            <form onSubmit={handleExecuteWaive} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Administrative Justification / Reason *</label>
                <textarea
                  rows={3}
                  required
                  value={waiveReason}
                  onChange={(e) => setWaiveReason(e.target.value)}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="e.g. Official medical leave documented; system error during dropbox return..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowWaiveModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 text-white rounded-xl font-extrabold hover:bg-rose-700"
                >
                  Approve Fee Waiver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSESS CUSTOM PENALTY MODAL */}
      {showCustomFineModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCustomFineModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Assess Custom Library Fine</h3>
            <p className="text-xs text-neutral-600 mb-4">Charge a patron for lost book replacement, damaged binding, or card reissuance.</p>

            <form onSubmit={handleCreateCustomFine} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Target Patron</label>
                <select
                  value={customFineForm.memberId}
                  onChange={(e) => setCustomFineForm({ ...customFineForm, memberId: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl bg-white font-bold"
                >
                  {MOCK_LIBRARIAN_MEMBERS.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.membershipId})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Reason</label>
                  <select
                    value={customFineForm.reason}
                    onChange={(e) => setCustomFineForm({ ...customFineForm, reason: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="Damaged Book">Damaged Book</option>
                    <option value="Lost Book">Lost Book</option>
                    <option value="Card Replacement">Card Replacement</option>
                    <option value="Late Return Penalty">Late Return Penalty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="1.00"
                    min="1.00"
                    value={customFineForm.amount}
                    onChange={(e) => setCustomFineForm({ ...customFineForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 border border-black rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowCustomFineModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Add Fine Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
