import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  DollarSign,
  BookOpen,
  ArrowRightLeft,
  Users,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Filter,
  Layers
} from 'lucide-react';

interface LibrarianReportsProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianReports: React.FC<LibrarianReportsProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const [selectedReportTab, setSelectedReportTab] = useState<'daily' | 'circulation' | 'overdue' | 'inventory' | 'eod'>('daily');
  const [reportDate, setReportDate] = useState('2026-02-17');

  const handleExport = (format: 'PDF' | 'CSV' | 'Excel') => {
    onShowToast(`Report exported successfully as ${format} document`, 'success');
  };

  const handlePrint = () => {
    onShowToast('Report sent to printer spooler', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                Operations & Audits
              </span>
              <span className="text-xs text-neutral-500 font-mono">Daily Registers & Logs</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Daily Operational Reports & Audits
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Generate official end-of-day desk registers, circulation audits, overdue defaulter lists, and fine cash summaries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-2 border-2 border-black rounded-xl text-xs font-extrabold hover:bg-neutral-100 flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Report</span>
            </button>
            <button
              onClick={() => handleExport('PDF')}
              className="px-3.5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF / Excel</span>
            </button>
          </div>
        </div>

        {/* Report Selector Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t-2 border-neutral-100">
          {[
            { id: 'daily', label: 'Daily Summary Register' },
            { id: 'circulation', label: 'Circulation & Loan Analytics' },
            { id: 'overdue', label: 'Overdue & Defaulter Audit' },
            { id: 'inventory', label: 'Stock & Shelf Inventory Audit' },
            { id: 'eod', label: 'End-of-Day Cash Reconciliation' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedReportTab(t.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                selectedReportTab === t.id
                  ? 'bg-black text-white border-black shadow-xs'
                  : 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* REPORT CONTENT VIEW */}
      <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-xs space-y-6">
        
        {/* Printable Report Header */}
        <div className="border-b-2 border-dashed border-neutral-300 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-xs">
          <div>
            <h3 className="text-base font-black uppercase text-black font-sans">
              Smart University Library — Desk Report
            </h3>
            <p className="text-neutral-500">Date: {reportDate} • Shift: Morning / Evening Desk</p>
          </div>
          <div className="text-right">
            <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold">
              VERIFIED OFFICIAL REGISTER
            </span>
          </div>
        </div>

        {/* TAB 1: DAILY SUMMARY */}
        {selectedReportTab === 'daily' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
                <p className="text-[10px] font-bold text-neutral-500 uppercase font-mono">Issued Today</p>
                <p className="text-2xl font-black text-black mt-1">28</p>
                <p className="text-[10px] text-emerald-700 font-medium">+14% vs yesterday</p>
              </div>
              <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
                <p className="text-[10px] font-bold text-neutral-500 uppercase font-mono">Returned Today</p>
                <p className="text-2xl font-black text-black mt-1">34</p>
                <p className="text-[10px] text-emerald-700 font-medium">100% processed</p>
              </div>
              <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
                <p className="text-[10px] font-bold text-neutral-500 uppercase font-mono">Fines Collected</p>
                <p className="text-2xl font-black text-emerald-600 mt-1">$48.50</p>
                <p className="text-[10px] text-neutral-500 font-medium">Cash: $25 • UPI: $23.50</p>
              </div>
              <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
                <p className="text-[10px] font-bold text-neutral-500 uppercase font-mono">New Patrons</p>
                <p className="text-2xl font-black text-black mt-1">6</p>
                <p className="text-[10px] text-neutral-500 font-medium">All ID cards issued</p>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl">
              <h4 className="font-extrabold text-xs text-black uppercase mb-3 font-sans">
                Day Shift Operational Highlights
              </h4>
              <ul className="text-xs text-neutral-700 space-y-1.5 list-disc list-inside">
                <li>Peak circulation occurred between 11:30 AM and 01:15 PM (45 transactions).</li>
                <li>All 4 hold shelf reservation books were successfully collected by patrons.</li>
                <li>1 lost book replacement fee processed for <em>Database Management Systems</em> ($45.00).</li>
                <li>Self-checkout kiosk station #2 was rebooted and is 100% operational.</li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: CIRCULATION ANALYTICS */}
        {selectedReportTab === 'circulation' && (
          <div className="space-y-4 text-xs font-medium">
            <h4 className="font-extrabold text-xs text-black uppercase">Top Borrowed Categories This Month</h4>
            <div className="space-y-2">
              {[
                { cat: 'Computer Science & AI', count: 184, pct: 45 },
                { cat: 'Data Science & Analytics', count: 96, pct: 24 },
                { cat: 'Engineering & Robotics', count: 72, pct: 18 },
                { cat: 'Mathematics & Algorithms', count: 52, pct: 13 }
              ].map(c => (
                <div key={c.cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-black">{c.cat}</span>
                    <span className="font-mono text-neutral-600">{c.count} loans ({c.pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden border border-neutral-200">
                    <div className="h-full bg-black rounded-full" style={{ width: `${c.pct * 2}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: OVERDUE DEFAULTER AUDIT */}
        {selectedReportTab === 'overdue' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between text-xs">
              <div>
                <p className="font-extrabold text-rose-900">Total Outstanding Delinquent Loans</p>
                <p className="text-[11px] text-rose-700">12 items overdue &gt; 7 days. Total accumulated fines: $142.50</p>
              </div>
              <button
                onClick={() => onShowToast('Dispatched final legal suspension warnings to top defaulters', 'success')}
                className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold"
              >
                Send Formal Notices
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: INVENTORY AUDIT */}
        {selectedReportTab === 'inventory' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-300">
                <p className="text-[10px] text-neutral-500 font-mono">Audit Status</p>
                <p className="text-sm font-black text-black mt-1">98.6% Matched</p>
              </div>
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-300">
                <p className="text-[10px] text-neutral-500 font-mono">Damaged / Needs Bindery</p>
                <p className="text-sm font-black text-amber-600 mt-1">4 Books</p>
              </div>
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-300">
                <p className="text-[10px] text-neutral-500 font-mono">Missing / Flagged Lost</p>
                <p className="text-sm font-black text-rose-600 mt-1">2 Copies</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: EOD CASH RECONCILIATION */}
        {selectedReportTab === 'eod' && (
          <div className="space-y-4 text-xs font-mono">
            <div className="p-4 bg-neutral-50 border border-neutral-300 rounded-xl space-y-2">
              <div className="flex justify-between border-b pb-1 font-bold">
                <span>Opening Cash Drawer:</span>
                <span>$100.00</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Cash Fine Collections:</span>
                <span className="text-emerald-700">+$25.00</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Digital / UPI Collections:</span>
                <span className="text-emerald-700">+$23.50</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Fee Waivers (Approved):</span>
                <span className="text-neutral-500">-$15.00</span>
              </div>
              <div className="flex justify-between pt-1 font-black text-sm text-black">
                <span>Closing Drawer Cash Expected:</span>
                <span>$125.00</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => onShowToast('End-of-day register closed and locked for audit', 'success')}
                className="px-4 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800"
              >
                Close & Lock Register for Today
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
