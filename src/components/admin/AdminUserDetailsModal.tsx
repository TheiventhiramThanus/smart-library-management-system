import React, { useState } from 'react';
import {
  X,
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  Shield,
  BookOpen,
  Clock,
  Flame,
  Award,
  Search,
  Key,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Edit3,
  Trash2,
  Send,
  Sparkles,
  Layers,
  Heart,
  Bookmark,
  TrendingUp,
  History,
  Star,
  CheckSquare,
  Square,
  Copy,
  Check,
  ExternalLink,
  Laptop
} from 'lucide-react';
import { AdminUserRecord } from '../../data/mockAdminUserData';

interface AdminUserDetailsModalProps {
  user: AdminUserRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onEditUser: (user: AdminUserRecord) => void;
  onToggleStatus: (userId: string, newStatus: 'active' | 'inactive' | 'suspended' | 'pending') => void;
  onChangeRole: (userId: string, newRole: 'student' | 'librarian' | 'admin' | 'faculty') => void;
  onResetPassword: (user: AdminUserRecord) => void;
  onSendMessage: (user: AdminUserRecord) => void;
  onDeleteUser: (userId: string) => void;
}

type DetailTab = 'overview' | 'reading_stats' | 'activity' | 'goals_tasks' | 'admin_security';

export const AdminUserDetailsModal: React.FC<AdminUserDetailsModalProps> = ({
  user,
  isOpen,
  onClose,
  onEditUser,
  onToggleStatus,
  onChangeRole,
  onResetPassword,
  onSendMessage,
  onDeleteUser
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [newAdminNote, setNewAdminNote] = useState('');
  const [notesList, setNotesList] = useState(user?.adminNotes || []);
  const [copiedId, setCopiedId] = useState(false);

  if (!isOpen || !user) return null;

  const handleAddNote = () => {
    if (!newAdminNote.trim()) return;
    const note = {
      id: `an-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      author: 'Console Administrator',
      note: newAdminNote.trim()
    };
    setNotesList([note, ...notesList]);
    setNewAdminNote('');
  };

  const handleCopyMembershipId = () => {
    navigator.clipboard.writeText(user.membershipId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const getStatusBadge = (status: AdminUserRecord['status']) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-100 text-emerald-950 border border-emerald-500">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            Active Standing
          </span>
        );
      case 'suspended':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-rose-100 text-rose-950 border border-rose-500">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            Account Suspended
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-amber-100 text-amber-950 border border-amber-500">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            Verification Pending
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-slate-100 text-slate-800 border border-slate-400">
            <span className="w-2 h-2 rounded-full bg-slate-500" />
            Dormant / Inactive
          </span>
        );
    }
  };

  const getRoleBadge = (role: AdminUserRecord['role']) => {
    const roleStyles: Record<string, string> = {
      admin: 'bg-purple-100 text-purple-950 border-purple-400',
      librarian: 'bg-blue-100 text-blue-950 border-blue-400',
      faculty: 'bg-emerald-100 text-emerald-950 border-emerald-400',
      student: 'bg-slate-100 text-slate-900 border-black'
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase border tracking-wider ${roleStyles[role] || 'bg-slate-100 border-black'}`}>
        {role}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Top Header Banner */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between border-b-2 border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white text-black flex items-center justify-center font-black border-2 border-black">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                  Institutional Scholar Dossier
                </h2>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/20 text-white font-bold">
                  {user.id}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                Comprehensive academic credentials, circulation telemetry & administrative controls
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer border border-white/20"
            title="Close dossier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Hero Overview Strip */}
        <div className="px-6 py-5 bg-slate-50 border-b-2 border-black flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-black shrink-0 shadow-xs"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-black tracking-tight">
                  {user.name}
                </h1>
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status)}
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-black" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-black" />
                  {user.phone || '+1 (555) 000-0000'}
                </span>
                <span className="flex items-center gap-1 font-mono">
                  <Shield className="w-3.5 h-3.5 text-black" />
                  {user.membershipId}
                  <button
                    onClick={handleCopyMembershipId}
                    className="ml-1 text-black hover:opacity-75 cursor-pointer"
                    title="Copy Membership ID"
                  >
                    {copiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </span>
              </div>

              <p className="text-xs text-slate-600 font-medium">
                {user.department} • Member since {user.joinedDate} • Last active {user.lastLogin}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onEditUser(user)}
              className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>

            <button
              onClick={() => onSendMessage(user)}
              className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Message</span>
            </button>

            <button
              onClick={() => onResetPassword(user)}
              className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Reset Pass</span>
            </button>

            {user.status === 'suspended' ? (
              <button
                onClick={() => onToggleStatus(user.id, 'active')}
                className="px-3 py-1.5 rounded-xl border-2 border-black bg-emerald-600 hover:bg-emerald-700 text-xs font-black text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Reactivate</span>
              </button>
            ) : (
              <button
                onClick={() => onToggleStatus(user.id, 'suspended')}
                className="px-3 py-1.5 rounded-xl border-2 border-black bg-rose-600 hover:bg-rose-700 text-xs font-black text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Suspend</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="px-6 border-b-2 border-black bg-white flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: '1. Personal & Overview', icon: UserIcon },
            { id: 'reading_stats', label: '2. Reading Statistics', icon: BookOpen },
            { id: 'activity', label: '3. Telemetry & History', icon: History },
            { id: 'goals_tasks', label: '4. Goals & Tasks', icon: Award },
            { id: 'admin_security', label: '5. Security & Admin Notes', icon: Shield }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as DetailTab)}
                className={`py-3 px-3.5 font-black text-xs border-b-2 whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-black text-black translate-y-0.5 bg-slate-50 rounded-t-xl'
                    : 'border-transparent text-slate-500 hover:text-black hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">
          {/* TAB 1: OVERVIEW & PERSONAL INFO */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Primary Profile Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black border-b border-black/10 pb-2">
                    Institutional Identity & Contact
                  </h3>
                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500 font-bold">Full Legal Name</dt>
                      <dd className="font-black text-black">{user.name}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Primary Email</dt>
                      <dd className="font-bold text-black truncate">{user.email}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Telephone</dt>
                      <dd className="font-mono font-bold text-black">{user.phone || 'None provided'}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Assigned Faculty / Dept</dt>
                      <dd className="font-bold text-black">{user.department}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Membership Barcode</dt>
                      <dd className="font-mono font-black text-black">{user.membershipId}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Role Hierarchy</dt>
                      <dd className="font-black uppercase text-black">{user.role}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Account Enrolled</dt>
                      <dd className="font-mono font-bold text-black">{user.joinedDate}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-bold">Latest Authenticated Session</dt>
                      <dd className="font-mono font-bold text-black">{user.lastLogin}</dd>
                    </div>
                  </dl>
                </div>

                <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black border-b border-black/10 pb-2">
                    Circulation Summary & Key Metrics
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-black">
                      <span className="text-[11px] font-bold text-slate-600 block">Total Books Read</span>
                      <span className="text-xl font-black text-black">{user.booksRead}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-black">
                      <span className="text-[11px] font-bold text-slate-600 block">Currently Reading</span>
                      <span className="text-xl font-black text-black">{user.booksCurrentlyReading}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-black">
                      <span className="text-[11px] font-bold text-slate-600 block">Cumulative Pages</span>
                      <span className="text-xl font-black text-black">{user.pagesRead.toLocaleString()}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-black">
                      <span className="text-[11px] font-bold text-slate-600 block">Reading Streak</span>
                      <span className="text-xl font-black text-black flex items-center gap-1">
                        <Flame className="w-4 h-4 text-amber-600" />
                        {user.readingStreak} Days
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs font-black">
                      <span>Overall Completion Velocity</span>
                      <span>{user.completionRate}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200 border border-black overflow-hidden">
                      <div className="h-full bg-black rounded-full" style={{ width: `${user.completionRate}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Preferred Genres & Academic Disciplines */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-black">
                  Primary Research Disciplines & Favorite Genres
                </h3>
                <div className="flex flex-wrap gap-2">
                  {user.favoriteGenres.map((genre, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl border border-black bg-slate-100 text-xs font-black text-black"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: READING STATISTICS */}
          {activeTab === 'reading_stats' && (
            <div className="space-y-6">
              {/* Detailed Reading KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <BookOpen className="w-5 h-5 mx-auto text-black" />
                  <div className="text-xl font-black text-black">{user.booksRead}</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Books Read</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <Bookmark className="w-5 h-5 mx-auto text-black" />
                  <div className="text-xl font-black text-black">{user.booksCurrentlyReading}</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Currently Reading</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <Layers className="w-5 h-5 mx-auto text-black" />
                  <div className="text-xl font-black text-black">{user.pagesRead.toLocaleString()}</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Pages Read</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <Clock className="w-5 h-5 mx-auto text-black" />
                  <div className="text-xl font-black text-black">{user.readingHours}h</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Reading Hours</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <Flame className="w-5 h-5 mx-auto text-amber-600" />
                  <div className="text-xl font-black text-black">{user.readingStreak}d</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Active Streak</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border-2 border-black text-center space-y-1">
                  <TrendingUp className="w-5 h-5 mx-auto text-black" />
                  <div className="text-xl font-black text-black">{user.completionRate}%</div>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Completion Rate</p>
                </div>
              </div>

              {/* Active & Recent Books Progress */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Active Reading & Circulation Shelf</h3>
                    <p className="text-xs text-slate-500 font-medium">Real-time book progress, duration spent, and ratings</p>
                  </div>
                  <span className="text-xs font-mono font-black text-black px-2.5 py-0.5 rounded bg-slate-100 border border-black">
                    {user.readingHistory.length} volumes indexed
                  </span>
                </div>

                {user.readingHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-6 text-center">
                    No active reading progress records on file for this scholar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {user.readingHistory.map(item => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border-2 border-black bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.coverUrl}
                            alt={item.title}
                            className="w-12 h-16 rounded-lg object-cover border border-black shrink-0"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <h4 className="text-xs font-black text-black truncate">{item.title}</h4>
                            <p className="text-[11px] text-slate-600 font-bold">{item.author} • {item.category}</p>
                            <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500">
                              <span>{item.pages} Pages</span>
                              <span>•</span>
                              <span>Time spent: {item.timeSpent}</span>
                              <span>•</span>
                              <span>Last read: {item.lastRead}</span>
                            </div>
                          </div>
                        </div>

                        <div className="w-full sm:w-48 space-y-1.5 shrink-0">
                          <div className="flex justify-between text-xs font-black">
                            <span className="uppercase text-[10px] tracking-wider text-slate-600">
                              {item.status.replace('_', ' ')}
                            </span>
                            <span>{item.progress}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200 border border-black overflow-hidden">
                            <div
                              className={`h-full rounded-full ${item.progress === 100 ? 'bg-emerald-600' : 'bg-black'}`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          {item.rating && (
                            <div className="flex items-center gap-1 text-[11px] font-black text-black">
                              <Star className="w-3 h-3 fill-black text-black" />
                              <span>{item.rating}.0 / 5.0 Rated</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Scholar Reviews & Critiques */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <h3 className="text-sm font-black text-black">Scholar Reviews & Academic Annotations ({user.reviews.length})</h3>
                {user.reviews.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    Scholar has not submitted public book reviews.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {user.reviews.map(rev => (
                      <div key={rev.id} className="p-4 rounded-xl border border-black bg-slate-50 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black text-black truncate">{rev.bookTitle}</h4>
                          <div className="flex items-center gap-1 text-xs font-black">
                            <Star className="w-3.5 h-3.5 fill-black text-black" />
                            <span>{rev.rating}.0</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-700 italic font-medium line-clamp-3">
                          "{rev.reviewText}"
                        </p>
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 pt-1 border-t border-black/10">
                          <span>{rev.date}</span>
                          <span>{rev.likes} scholars found this helpful</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TELEMETRY & ACTIVITY LOGS */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              {/* Login Sessions History */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Authentication & Session Telemetry</h3>
                    <p className="text-xs text-slate-500 font-medium">Logged IP addresses, client devices, and authentication status</p>
                  </div>
                  <Laptop className="w-5 h-5 text-black" />
                </div>

                {user.loginHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    No recent authenticated login sessions recorded.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-black text-slate-500 font-black uppercase text-[10px]">
                          <th className="pb-2">Timestamp</th>
                          <th className="pb-2">Device & Client</th>
                          <th className="pb-2">Browser</th>
                          <th className="pb-2">IP Address</th>
                          <th className="pb-2">Network Location</th>
                          <th className="pb-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10 font-bold">
                        {user.loginHistory.map(session => (
                          <tr key={session.id} className="hover:bg-slate-50">
                            <td className="py-2.5 font-mono text-black">{session.timestamp}</td>
                            <td className="py-2.5 text-black">{session.device}</td>
                            <td className="py-2.5 text-slate-600">{session.browser}</td>
                            <td className="py-2.5 font-mono text-black">{session.ipAddress}</td>
                            <td className="py-2.5 text-slate-600">{session.location}</td>
                            <td className="py-2.5 text-right">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  session.status === 'success'
                                    ? 'bg-emerald-100 text-emerald-950 border border-emerald-400'
                                    : 'bg-rose-100 text-rose-950 border border-rose-400'
                                }`}
                              >
                                {session.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Search History */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Catalog Query Telemetry</h3>
                    <p className="text-xs text-slate-500 font-medium">Recent search keywords and discovered results volume</p>
                  </div>
                  <Search className="w-5 h-5 text-black" />
                </div>

                {user.searchHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    No catalog search telemetry logged for this scholar.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.searchHistory.map(sh => (
                      <div key={sh.id} className="p-3 rounded-xl border border-black bg-slate-50 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-black text-black flex items-center gap-1.5">
                            <Search className="w-3 h-3 text-black" />
                            <span>"{sh.query}"</span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 font-mono">{sh.timestamp}</span>
                        </div>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-white border border-black">
                          {sh.resultsCount} hits
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: GOALS & TASKS */}
          {activeTab === 'goals_tasks' && (
            <div className="space-y-6">
              {/* Reading Goals */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Active & Achieved Reading Goals</h3>
                    <p className="text-xs text-slate-500 font-medium">Scholar targets, target dates, and progress completion</p>
                  </div>
                  <Award className="w-5 h-5 text-black" />
                </div>

                {user.goals.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    Scholar has not established formal reading goals.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {user.goals.map(g => (
                      <div key={g.id} className="p-4 rounded-xl border-2 border-black bg-slate-50 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-black text-black">{g.title}</h4>
                            <span className="text-[10px] font-bold text-slate-500">{g.category} • Target by {g.deadline}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                              g.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-950 border border-emerald-400'
                                : 'bg-slate-200 text-slate-900 border border-black'
                            }`}
                          >
                            {g.status}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-black">
                            <span>{g.current} / {g.target} {g.unit}</span>
                            <span>{g.progress}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200 border border-black overflow-hidden">
                            <div
                              className={`h-full rounded-full ${g.progress === 100 ? 'bg-emerald-600' : 'bg-black'}`}
                              style={{ width: `${g.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assigned Tasks & Study Milestones */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Curriculum Tasks & Chapter Milestones</h3>
                    <p className="text-xs text-slate-500 font-medium">Assigned syllabus readings and deadline tracking</p>
                  </div>
                  <CheckSquare className="w-5 h-5 text-black" />
                </div>

                {user.tasks.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium py-4 text-center">
                    No active study tasks currently pending.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {user.tasks.map(t => (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-xl border border-black bg-slate-50 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {t.status === 'completed' ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-black shrink-0" />
                          )}
                          <div>
                            <h5 className={`text-xs font-black ${t.status === 'completed' ? 'line-through text-slate-500' : 'text-black'}`}>
                              {t.title}
                            </h5>
                            <p className="text-[11px] text-slate-600 font-bold">{t.bookTitle} • Due {t.dueDate}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            t.priority === 'high' ? 'bg-rose-100 text-rose-900 border border-rose-300' : 'bg-slate-100 text-slate-800'
                          }`}>
                            {t.priority}
                          </span>
                          <span className="text-[10px] font-black font-mono uppercase px-2 py-0.5 rounded bg-white border border-black">
                            {t.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SECURITY & ADMIN NOTES */}
          {activeTab === 'admin_security' && (
            <div className="space-y-6">
              {/* Security & Access Controls */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Security Credentials & Administrative Privileges</h3>
                    <p className="text-xs text-slate-500 font-medium">Role assignment, password credentials, and account status</p>
                  </div>
                  <Lock className="w-5 h-5 text-black" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-black bg-slate-50 space-y-2">
                    <span className="text-xs font-black text-black block">Role Privileges</span>
                    <select
                      value={user.role}
                      onChange={(e) => onChangeRole(user.id, e.target.value as any)}
                      className="w-full text-xs font-black p-2 rounded-xl border-2 border-black bg-white cursor-pointer"
                    >
                      <option value="student">Student Scholar</option>
                      <option value="faculty">Academic Faculty</option>
                      <option value="librarian">Librarian Staff</option>
                      <option value="admin">System Administrator</option>
                    </select>
                    <p className="text-[10px] text-slate-500 font-medium">Changes take effect immediately across all sessions.</p>
                  </div>

                  <div className="p-4 rounded-xl border border-black bg-slate-50 space-y-2">
                    <span className="text-xs font-black text-black block">Authentication Status</span>
                    <select
                      value={user.status}
                      onChange={(e) => onToggleStatus(user.id, e.target.value as any)}
                      className="w-full text-xs font-black p-2 rounded-xl border-2 border-black bg-white cursor-pointer"
                    >
                      <option value="active">Active Standing</option>
                      <option value="suspended">Suspended (Restricted)</option>
                      <option value="pending">Pending Verification</option>
                      <option value="inactive">Inactive / Dormant</option>
                    </select>
                    <p className="text-[10px] text-slate-500 font-medium">Suspended accounts cannot borrow materials or login.</p>
                  </div>

                  <div className="p-4 rounded-xl border border-black bg-slate-50 space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-black text-black block">Password Credential</span>
                      <p className="text-[10px] text-slate-500 font-medium">Issue one-time temporary secure password token.</p>
                    </div>
                    <button
                      onClick={() => onResetPassword(user)}
                      className="w-full py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Issue Password Reset</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Confidential Administrative Notes Log */}
              <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-black">Confidential Staff Dossier Notes</h3>
                    <p className="text-xs text-slate-500 font-medium">Internal administrative annotations, conduct logs, and warnings</p>
                  </div>
                  <Shield className="w-5 h-5 text-black" />
                </div>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add an internal confidential note or disciplinary log..."
                      value={newAdminNote}
                      onChange={(e) => setNewAdminNote(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                      className="flex-1 text-xs font-bold px-3.5 py-2.5 rounded-xl border-2 border-black bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-4 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer shrink-0 flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Save Note</span>
                    </button>
                  </div>

                  {notesList.length === 0 ? (
                    <p className="text-xs text-slate-500 font-medium py-3 text-center">
                      No administrative notes logged on this scholar dossier.
                    </p>
                  ) : (
                    <div className="space-y-2 pt-2">
                      {notesList.map(note => (
                        <div key={note.id} className="p-3.5 rounded-xl border border-black bg-slate-50 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-500">
                            <span>{note.author}</span>
                            <span>{note.date}</span>
                          </div>
                          <p className="text-xs font-bold text-black">{note.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Danger Zone */}
              <div className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-500 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-rose-950">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <h4 className="text-sm font-black">Dangerous Operational Actions</h4>
                </div>
                <p className="text-xs text-rose-900 font-medium">
                  Permanently removing a scholar account will purge active loan records, personal wishlists, and unreturned catalog items.
                </p>
                <button
                  onClick={() => onDeleteUser(user.id)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors border-2 border-rose-700 cursor-pointer shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Permanently Purge Scholar Record</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-slate-100 border-t-2 border-black flex items-center justify-between">
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            SmartLibrary Institutional User Directory ID: <span className="font-mono font-bold text-black">{user.id}</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer ml-auto"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
