import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Activity,
  Search,
  Filter,
  Download,
  Eye,
  Edit3,
  Calendar,
  UserX,
  PlusCircle,
  TrendingUp,
  Bookmark,
  Highlighter,
  Zap,
  ChevronRight,
  X,
  FileSpreadsheet,
  RefreshCw,
  Award,
  Sparkles
} from 'lucide-react';
import { AdminReadingSession, MOCK_ADMIN_READING_SESSIONS } from '../../data/mockAdminModulesData';

interface AdminReadingManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminReadingManagement: React.FC<AdminReadingManagementProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [sessions, setSessions] = useState<AdminReadingSession[]>(MOCK_ADMIN_READING_SESSIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [activeSessionOnly, setActiveSessionOnly] = useState(false);

  // Selected session for viewing/editing
  const [viewingSession, setViewingSession] = useState<AdminReadingSession | null>(null);
  const [updatingSession, setUpdatingSession] = useState<AdminReadingSession | null>(null);
  const [extendingSession, setExtendingSession] = useState<AdminReadingSession | null>(null);
  const [revokingSession, setRevokingSession] = useState<AdminReadingSession | null>(null);

  // Form states
  const [newStatus, setNewStatus] = useState<'reading' | 'completed' | 'overdue' | 'on_hold' | 'access_revoked'>('reading');
  const [extendDays, setExtendDays] = useState(14);
  const [revokeReason, setRevokeReason] = useState('Loan policy violation or manual administrative revocation');

  // KPI Computations
  const currentlyReadingCount = sessions.filter(s => s.status === 'reading').length;
  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const overdueCount = sessions.filter(s => s.status === 'overdue').length;
  const activeLiveSessions = sessions.filter(s => s.activeSession).length;
  const totalReadingHours = Math.round(sessions.reduce((acc, s) => acc + s.readingTimeMinutes, 0) / 60);

  // Filtered Sessions
  const filteredSessions = sessions.filter(s => {
    const matchesSearch =
      s.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.bookAuthor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesFormat = formatFilter === 'all' || s.format === formatFilter;
    const matchesActive = !activeSessionOnly || s.activeSession;
    return matchesSearch && matchesStatus && matchesFormat && matchesActive;
  });

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingSession) return;

    setSessions(prev =>
      prev.map(s =>
        s.id === updatingSession.id
          ? {
              ...s,
              status: newStatus,
              completionDate: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : s.completionDate,
              completionPercentage: newStatus === 'completed' ? 100 : s.completionPercentage
            }
          : s
      )
    );

    onShowToast('Session Status Updated', `Session for "${updatingSession.bookTitle}" marked as ${newStatus.toUpperCase()}.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Reading Session Status Update', `${updatingSession.userName} - ${updatingSession.bookTitle} -> ${newStatus}`);
    }
    setUpdatingSession(null);
  };

  const handleExtendAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendingSession) return;

    const currentDue = new Date(extendingSession.dueDate || Date.now());
    currentDue.setDate(currentDue.getDate() + extendDays);
    const newDueDateStr = currentDue.toISOString().split('T')[0];

    setSessions(prev =>
      prev.map(s =>
        s.id === extendingSession.id
          ? {
              ...s,
              dueDate: newDueDateStr,
              status: s.status === 'overdue' ? 'reading' : s.status
            }
          : s
      )
    );

    onShowToast('Access Extended', `Extended access for "${extendingSession.userName}" by +${extendDays} days (New Due: ${newDueDateStr}).`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Reading Loan Access Extension', `${extendingSession.userName} - ${extendingSession.bookTitle} (+${extendDays} days)`);
    }
    setExtendingSession(null);
  };

  const handleRevokeAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokingSession) return;

    setSessions(prev =>
      prev.map(s =>
        s.id === revokingSession.id
          ? {
              ...s,
              status: 'access_revoked',
              activeSession: false
            }
          : s
      )
    );

    onShowToast('Access Revoked', `Access to "${revokingSession.bookTitle}" revoked for ${revokingSession.userName}.`, 'warning');
    if (onAddAuditLog) {
      onAddAuditLog('Reading License Revocation', `${revokingSession.userName} - ${revokingSession.bookTitle} (Reason: ${revokeReason})`, 'warning');
    }
    setRevokingSession(null);
  };

  const handleExportCSV = () => {
    const headers = 'Session ID,User Name,User Email,Book Title,Author,Format,Start Date,Last Accessed,Progress %,Current Page,Total Pages,Reading Time (Mins),Status,Due Date\n';
    const rows = filteredSessions
      .map(s =>
        `"${s.id}","${s.userName}","${s.userEmail}","${s.bookTitle}","${s.bookAuthor}","${s.format}","${s.startDate}","${s.lastAccessed}",${s.completionPercentage},${s.currentPage},${s.totalPages},${s.readingTimeMinutes},"${s.status}","${s.dueDate}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reading_Borrowing_Records_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    onShowToast('Export Complete', 'Exported reading session records to CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* KPI Reading Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Currently Reading</p>
            <h4 className="text-2xl font-black text-black mt-1">{currentlyReadingCount}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <Activity className="w-3 h-3 text-black" />
              Active learning scholars
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-black text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Completed Books</p>
            <h4 className="text-2xl font-black text-black mt-1">{completedCount}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3 h-3 text-black" />
              Syllabus completions
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-black border-2 border-black flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Overdue Loans</p>
            <h4 className="text-2xl font-black text-black mt-1">{overdueCount}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <AlertTriangle className="w-3 h-3 text-black" />
              Require automated reminders
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-black text-white flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Live Active Readers</p>
            <h4 className="text-2xl font-black text-black mt-1">{activeLiveSessions}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <Zap className="w-3 h-3 text-black" />
              {totalReadingHours} hrs total read time
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-white border-2 border-black flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Borrowing & Digital Reading Management Desk
            </h3>
            <p className="text-xs text-black font-medium">
              Monitor active reading progress, chapter bookmarks, loan extensions, and revoke scholar licenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => onShowToast('Telemetry Synced', 'Refreshed live scholar reading streams.', 'info')}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search scholar, email, book or author..."
                className="w-full pl-10 pr-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="reading">Currently Reading</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
              <option value="on_hold">On Hold</option>
              <option value="access_revoked">Access Revoked</option>
            </select>

            <select
              value={formatFilter}
              onChange={e => setFormatFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Formats</option>
              <option value="ebook">E-Book</option>
              <option value="pdf">PDF Research</option>
              <option value="physical">Physical Loan</option>
            </select>

            <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black cursor-pointer">
              <input
                type="checkbox"
                checked={activeSessionOnly}
                onChange={e => setActiveSessionOnly(e.target.checked)}
                className="accent-black rounded"
              />
              <span>Live Active Only</span>
            </label>
          </div>

          <span className="text-xs font-mono font-black text-black">
            Showing {filteredSessions.length} of {sessions.length} records
          </span>
        </div>

        {/* Sessions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                <th className="pb-3 pl-2">Scholar & Book</th>
                <th className="pb-3">Format</th>
                <th className="pb-3">Reading Progress</th>
                <th className="pb-3">Time & Speed</th>
                <th className="pb-3">Dates (Start / Due)</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10">
              {filteredSessions.map(session => (
                <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                  {/* Scholar & Book */}
                  <td className="py-3.5 pl-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={session.bookCover}
                        alt={session.bookTitle}
                        className="w-10 h-14 rounded-lg object-cover border-2 border-black flex-shrink-0"
                      />
                      <div className="space-y-0.5">
                        <div className="font-black text-black text-sm line-clamp-1">{session.bookTitle}</div>
                        <div className="text-[11px] font-bold text-black/70">{session.bookAuthor}</div>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-black">
                          <span className="font-bold">{session.userName}</span>
                          <span className="text-black/40">•</span>
                          <span>{session.userEmail}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Format */}
                  <td className="py-3.5">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase border-2 border-black bg-white">
                      {session.format}
                    </span>
                  </td>

                  {/* Progress */}
                  <td className="py-3.5">
                    <div className="w-36 space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono font-black text-black">
                        <span>{session.completionPercentage}%</span>
                        <span>{session.currentPage} / {session.totalPages} p.</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 border border-black overflow-hidden">
                        <div
                          className="h-full bg-black"
                          style={{ width: `${session.completionPercentage}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-black/60">
                        <span className="flex items-center gap-0.5">
                          <Bookmark className="w-2.5 h-2.5" /> {session.bookmarksCount}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Highlighter className="w-2.5 h-2.5" /> {session.highlightsCount}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Time & Speed */}
                  <td className="py-3.5">
                    <div className="font-mono text-black space-y-0.5">
                      <div className="font-black text-xs">{Math.round(session.readingTimeMinutes / 60)}h {session.readingTimeMinutes % 60}m</div>
                      <div className="text-[11px] text-black/70 font-bold">{session.readingSpeedWpm} WPM</div>
                      {session.activeSession && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black text-white text-[9px] font-black uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Live
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Dates */}
                  <td className="py-3.5 font-mono text-[11px] text-black space-y-0.5">
                    <div><span className="font-bold text-black/60">Start:</span> {session.startDate}</div>
                    <div><span className="font-bold text-black/60">Due:</span> {session.dueDate}</div>
                    {session.completionDate && (
                      <div className="text-black font-black"><span className="text-black/60">Done:</span> {session.completionDate}</div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase border-2 border-black ${
                        session.status === 'completed'
                          ? 'bg-slate-100 text-black'
                          : session.status === 'overdue'
                          ? 'bg-black text-white'
                          : session.status === 'access_revoked'
                          ? 'bg-slate-200 text-black line-through'
                          : 'bg-white text-black'
                      }`}
                    >
                      {session.status.replace('_', ' ')}
                    </span>
                  </td>

                  {/* Admin Actions */}
                  <td className="py-3.5 pr-2 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewingSession(session)}
                        title="View Session Details"
                        className="p-2 rounded-lg border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setUpdatingSession(session);
                          setNewStatus(session.status);
                        }}
                        title="Update Status"
                        className="p-2 rounded-lg border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setExtendingSession(session);
                          setExtendDays(14);
                        }}
                        title="Extend Loan / Access"
                        className="p-2 rounded-lg border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setRevokingSession(session);
                          setRevokeReason('Manual administrative revocation');
                        }}
                        title="Revoke Access License"
                        className="p-2 rounded-lg border-2 border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                      >
                        <UserX className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW SESSION MODAL */}
      {viewingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 text-black max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-black">Scholar Reading Session Telemetry</h3>
                  <p className="text-xs font-mono text-black/70">Session Reference #{viewingSession.id}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingSession(null)}
                className="p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 border-2 border-black">
              <img
                src={viewingSession.bookCover}
                alt={viewingSession.bookTitle}
                className="w-20 h-28 rounded-xl object-cover border-2 border-black flex-shrink-0"
              />
              <div className="space-y-1 text-xs">
                <h4 className="text-base font-black text-black">{viewingSession.bookTitle}</h4>
                <p className="font-bold text-black/70">By {viewingSession.bookAuthor}</p>
                <div className="flex items-center gap-2 pt-1 font-mono">
                  <span className="px-2 py-0.5 rounded bg-white border border-black text-[10px] font-black uppercase">
                    {viewingSession.format}
                  </span>
                  <span>{viewingSession.totalPages} total pages</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl border-2 border-black bg-white">
                <span className="text-[10px] font-black uppercase text-black/60 block">Completion</span>
                <span className="text-base font-black text-black">{viewingSession.completionPercentage}%</span>
              </div>
              <div className="p-3 rounded-xl border-2 border-black bg-white">
                <span className="text-[10px] font-black uppercase text-black/60 block">Current Page</span>
                <span className="text-base font-black text-black">p. {viewingSession.currentPage}</span>
              </div>
              <div className="p-3 rounded-xl border-2 border-black bg-white">
                <span className="text-[10px] font-black uppercase text-black/60 block">Total Read Time</span>
                <span className="text-base font-black text-black">{Math.round(viewingSession.readingTimeMinutes / 60)}h {viewingSession.readingTimeMinutes % 60}m</span>
              </div>
              <div className="p-3 rounded-xl border-2 border-black bg-white">
                <span className="text-[10px] font-black uppercase text-black/60 block">Pace Speed</span>
                <span className="text-base font-black text-black">{viewingSession.readingSpeedWpm} WPM</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 space-y-2 text-xs font-black">
              <span className="text-[11px] uppercase tracking-wider text-black/60">Scholar Profile & Timeline</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                <div>Scholar: <span className="font-bold text-black">{viewingSession.userName}</span></div>
                <div>Email: <span className="font-bold text-black">{viewingSession.userEmail}</span></div>
                <div>Started: <span className="font-bold text-black">{viewingSession.startDate}</span></div>
                <div>Last Accessed: <span className="font-bold text-black">{viewingSession.lastAccessed}</span></div>
                <div>Due Date: <span className="font-bold text-black">{viewingSession.dueDate}</span></div>
                <div>Live Active: <span className="font-bold text-black">{viewingSession.activeSession ? 'YES' : 'NO'}</span></div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                onClick={() => setViewingSession(null)}
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black cursor-pointer"
              >
                Close Telemetry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {updatingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-lg font-black text-black">Update Reading Status</h3>
              <button onClick={() => setUpdatingSession(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-black">
              <p className="text-xs text-black/70 font-medium">
                Changing reading status for scholar <strong className="text-black">{updatingSession.userName}</strong> on monograph <strong className="text-black">"{updatingSession.bookTitle}"</strong>.
              </p>

              <div className="space-y-1">
                <label className="block text-black">New Status</label>
                <select
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value="reading">Currently Reading</option>
                  <option value="completed">Completed (100% Progress)</option>
                  <option value="overdue">Overdue Deadlines</option>
                  <option value="on_hold">On Hold</option>
                  <option value="access_revoked">Access Revoked</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setUpdatingSession(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXTEND ACCESS MODAL */}
      {extendingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-lg font-black text-black">Extend Loan Access</h3>
              <button onClick={() => setExtendingSession(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExtendAccess} className="space-y-4 text-xs font-black">
              <p className="text-xs text-black/70 font-medium">
                Current Due Date: <strong className="text-black font-mono">{extendingSession.dueDate}</strong>
              </p>

              <div className="space-y-1">
                <label className="block text-black">Extension Period (Days)</label>
                <select
                  value={extendDays}
                  onChange={e => setExtendDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value={7}>+7 Days (1 Week Extension)</option>
                  <option value={14}>+14 Days (Standard 2-Week Extension)</option>
                  <option value={30}>+30 Days (Full Month Extension)</option>
                  <option value={60}>+60 Days (Semester Research Extension)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setExtendingSession(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <Calendar className="w-4 h-4" />
                  Confirm Extension
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REVOKE ACCESS MODAL */}
      {revokingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-lg font-black text-black">Revoke Access License</h3>
              <button onClick={() => setRevokingSession(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRevokeAccess} className="space-y-4 text-xs font-black">
              <p className="text-xs text-black/70 font-medium">
                Are you sure you want to revoke scholar <strong className="text-black">{revokingSession.userName}</strong>'s access to <strong className="text-black">"{revokingSession.bookTitle}"</strong>?
              </p>

              <div className="space-y-1">
                <label className="block text-black">Reason for Revocation</label>
                <textarea
                  value={revokeReason}
                  onChange={e => setRevokeReason(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setRevokingSession(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <UserX className="w-4 h-4" />
                  Confirm Revocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
