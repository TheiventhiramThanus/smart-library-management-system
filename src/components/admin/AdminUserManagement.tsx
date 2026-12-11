import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Send,
  MoreVertical,
  Eye,
  Edit3,
  Key,
  Shield,
  Phone,
  Mail,
  UserCheck,
  UserX,
  RefreshCw,
  X,
  Check,
  Copy,
  BookOpen,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Flame,
  MessageSquare
} from 'lucide-react';
import { AdminUserRecord, MOCK_ADMIN_USERS } from '../../data/mockAdminUserData';
import { AdminUserDetailsModal } from './AdminUserDetailsModal';

interface AdminUserManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onAddAuditLog: (event: string, target: string, status?: 'success' | 'warning' | 'info') => void;
}

export const AdminUserManagement: React.FC<AdminUserManagementProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  // Main User State
  const [users, setUsers] = useState<AdminUserRecord[]>(MOCK_ADMIN_USERS);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  
  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [activityLevelFilter, setActivityLevelFilter] = useState<string>('all');
  const [readingActivityFilter, setReadingActivityFilter] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Sorting State
  const [sortField, setSortField] = useState<keyof AdminUserRecord>('joinedDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Modals State
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<AdminUserRecord | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'student' as AdminUserRecord['role'],
    department: 'School of Computer Science',
    status: 'active' as AdminUserRecord['status'],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    favoriteGenres: ['Computer Science & AI', 'General Studies']
  });

  const [passwordResetUser, setPasswordResetUser] = useState<AdminUserRecord | null>(null);
  const [generatedTempPass, setGeneratedTempPass] = useState<string>('');
  const [copiedPass, setCopiedPass] = useState(false);

  const [messageTarget, setMessageTarget] = useState<{ mode: 'single' | 'bulk'; user?: AdminUserRecord; count?: number } | null>(null);
  const [broadcastMessage, setBroadcastMessage] = useState({ title: '', body: '', priority: 'normal' });

  const [deleteConfirm, setDeleteConfirm] = useState<{ mode: 'single' | 'bulk'; id?: string; name?: string; count?: number } | null>(null);

  // Filtered & Sorted Users List
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = user.name.toLowerCase().includes(q);
        const matchesEmail = user.email.toLowerCase().includes(q);
        const matchesPhone = user.phone ? user.phone.toLowerCase().includes(q) : false;
        const matchesId = user.membershipId.toLowerCase().includes(q) || user.id.toLowerCase().includes(q);
        const matchesDept = user.department.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesId && !matchesDept) {
          return false;
        }
      }

      // 2. Role Filter
      if (roleFilter !== 'all' && user.role !== roleFilter) {
        return false;
      }

      // 3. Status Filter
      if (statusFilter !== 'all' && user.status !== statusFilter) {
        return false;
      }

      // 4. Activity Level Filter
      if (activityLevelFilter !== 'all' && user.activityLevel !== activityLevelFilter) {
        return false;
      }

      // 5. Reading Activity (Books Read)
      if (readingActivityFilter !== 'all') {
        if (readingActivityFilter === 'none' && user.booksRead !== 0) return false;
        if (readingActivityFilter === '1-5' && (user.booksRead < 1 || user.booksRead > 5)) return false;
        if (readingActivityFilter === '6-15' && (user.booksRead < 6 || user.booksRead > 15)) return false;
        if (readingActivityFilter === '16+' && user.booksRead < 16) return false;
      }

      // 6. Registration Date Filter
      if (dateFilter !== 'all') {
        const joinYear = parseInt(user.joinedDate.split('-')[0], 10);
        if (dateFilter === '2026' && joinYear !== 2026) return false;
        if (dateFilter === '2024-2025' && (joinYear < 2024 || joinYear > 2025)) return false;
        if (dateFilter === 'older' && joinYear >= 2024) return false;
      }

      return true;
    }).sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (typeof aVal === 'string') {
        return sortDirection === 'asc'
          ? (aVal as string).localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal as string);
      }
      if (typeof aVal === 'number') {
        return sortDirection === 'asc'
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      }
      return 0;
    });
  }, [users, searchQuery, roleFilter, statusFilter, dateFilter, activityLevelFilter, readingActivityFilter, sortField, sortDirection]);

  // Bulk Selection Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedUserIds(filteredUsers.map(u => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleToggleSelectUser = (id: string) => {
    setSelectedUserIds(prev =>
      prev.includes(id) ? prev.filter(userId => userId !== id) : [...prev, id]
    );
  };

  // Sorting Trigger
  const handleSort = (field: keyof AdminUserRecord) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // User Actions Handlers
  const handleOpenDetails = (user: AdminUserRecord) => {
    setSelectedUserForDetails(user);
    setIsDetailsModalOpen(true);
  };

  const handleOpenEdit = (user: AdminUserRecord) => {
    setEditingUser({ ...user });
    setIsEditModalOpen(true);
  };

  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUsers(prev => prev.map(u => (u.id === editingUser.id ? editingUser : u)));
    if (selectedUserForDetails?.id === editingUser.id) {
      setSelectedUserForDetails(editingUser);
    }
    setIsEditModalOpen(false);
    onShowToast('User Updated', `${editingUser.name}'s profile details updated successfully.`, 'success');
    onAddAuditLog('Scholar Profile Modified', editingUser.name);
  };

  const handleToggleUserStatus = (userId: string, newStatus: AdminUserRecord['status']) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    if (selectedUserForDetails?.id === userId) {
      setSelectedUserForDetails(prev => prev ? { ...prev, status: newStatus } : null);
    }

    onShowToast(
      `User ${newStatus.toUpperCase()}`,
      `${targetUser.name}'s account status set to ${newStatus}.`,
      newStatus === 'active' ? 'success' : 'warning'
    );
    onAddAuditLog(`Account Status Changed (${newStatus})`, targetUser.name, newStatus === 'active' ? 'success' : 'warning');
  };

  const handleChangeRole = (userId: string, newRole: AdminUserRecord['role']) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, role: newRole } : u))
    );
    if (selectedUserForDetails?.id === userId) {
      setSelectedUserForDetails(prev => prev ? { ...prev, role: newRole } : null);
    }

    onShowToast('Role Updated', `${targetUser.name} is now designated as ${newRole.toUpperCase()}.`, 'success');
    onAddAuditLog(`Role Privileges Updated (${newRole})`, targetUser.name);
  };

  const handleInitiatePasswordReset = (user: AdminUserRecord) => {
    const randomPass = `SL-${Math.random().toString(36).slice(-6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setGeneratedTempPass(randomPass);
    setPasswordResetUser(user);
  };

  const handleConfirmPasswordReset = () => {
    if (!passwordResetUser) return;
    onShowToast('Password Reset Token Generated', `Temporary access credentials issued for ${passwordResetUser.name}.`, 'success');
    onAddAuditLog('Password Reset Credential Generated', passwordResetUser.name);
    setPasswordResetUser(null);
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(generatedTempPass);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  const handleInitiateDelete = (id: string, name: string) => {
    setDeleteConfirm({ mode: 'single', id, name });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;

    if (deleteConfirm.mode === 'single' && deleteConfirm.id) {
      const deletedId = deleteConfirm.id;
      const userName = deleteConfirm.name || 'Scholar';
      setUsers(prev => prev.filter(u => u.id !== deletedId));
      setSelectedUserIds(prev => prev.filter(id => id !== deletedId));
      if (selectedUserForDetails?.id === deletedId) {
        setIsDetailsModalOpen(false);
      }
      onShowToast('User Deleted', `${userName} permanently removed from library database.`, 'info');
      onAddAuditLog('Scholar Account Purged', userName, 'warning');
    } else if (deleteConfirm.mode === 'bulk') {
      const count = selectedUserIds.length;
      setUsers(prev => prev.filter(u => !selectedUserIds.includes(u.id)));
      setSelectedUserIds([]);
      onShowToast('Bulk Deletion Complete', `${count} scholar accounts permanently removed.`, 'info');
      onAddAuditLog('Bulk Scholar Purge', `${count} user accounts`, 'warning');
    }
    setDeleteConfirm(null);
  };

  // Bulk Handlers
  const handleBulkActivate = () => {
    if (selectedUserIds.length === 0) return;
    setUsers(prev =>
      prev.map(u => (selectedUserIds.includes(u.id) ? { ...u, status: 'active' } : u))
    );
    onShowToast('Bulk Activation', `${selectedUserIds.length} scholar accounts set to ACTIVE standing.`, 'success');
    onAddAuditLog('Bulk Account Activation', `${selectedUserIds.length} users`);
    setSelectedUserIds([]);
  };

  const handleBulkSuspend = () => {
    if (selectedUserIds.length === 0) return;
    setUsers(prev =>
      prev.map(u => (selectedUserIds.includes(u.id) ? { ...u, status: 'suspended' } : u))
    );
    onShowToast('Bulk Suspension', `${selectedUserIds.length} accounts suspended.`, 'warning');
    onAddAuditLog('Bulk Account Suspension', `${selectedUserIds.length} users`, 'warning');
    setSelectedUserIds([]);
  };

  const handleBulkExport = (format: 'csv' | 'json') => {
    const targetUsers = selectedUserIds.length > 0
      ? users.filter(u => selectedUserIds.includes(u.id))
      : filteredUsers;

    if (format === 'json') {
      const dataStr = JSON.stringify(targetUsers, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SmartLibrary_Scholars_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    } else {
      const headers = ['ID', 'Name', 'Email', 'Phone', 'Role', 'Status', 'Department', 'MembershipId', 'JoinedDate', 'BooksRead', 'PagesRead'];
      const rows = targetUsers.map(u => [
        u.id,
        `"${u.name}"`,
        u.email,
        u.phone || '',
        u.role,
        u.status,
        `"${u.department}"`,
        u.membershipId,
        u.joinedDate,
        u.booksRead,
        u.pagesRead
      ]);
      const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SmartLibrary_Scholars_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }

    onShowToast('Export Complete', `Exported ${targetUsers.length} scholar records as ${format.toUpperCase()}.`, 'success');
    onAddAuditLog('Directory Export Generated', `${targetUsers.length} records (${format.toUpperCase()})`);
  };

  const handleSendMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.title.trim() || !broadcastMessage.body.trim()) return;

    if (messageTarget?.mode === 'single' && messageTarget.user) {
      onShowToast('Direct Message Dispatched', `Notification "${broadcastMessage.title}" sent to ${messageTarget.user.name}.`, 'success');
      onAddAuditLog('Direct Scholar Message', messageTarget.user.name);
    } else if (messageTarget?.mode === 'bulk') {
      onShowToast('Broadcast Sent', `Notification broadcast dispatched to ${messageTarget.count} scholars.`, 'success');
      onAddAuditLog('Bulk Broadcast Sent', `${messageTarget.count} scholars`);
    }

    setMessageTarget(null);
    setBroadcastMessage({ title: '', body: '', priority: 'normal' });
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;

    const createdRecord: AdminUserRecord = {
      id: `usr-${Date.now()}`,
      name: newUserForm.name.trim(),
      email: newUserForm.email.trim(),
      phone: newUserForm.phone.trim() || '+1 (555) 000-0000',
      avatar: newUserForm.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      role: newUserForm.role,
      membershipId: `LIB-SCH-${Math.floor(10000 + Math.random() * 90000)}`,
      department: newUserForm.department,
      joinedDate: new Date().toISOString().split('T')[0],
      lastLogin: 'Never',
      status: newUserForm.status,
      activityLevel: 'inactive',
      booksRead: 0,
      booksCurrentlyReading: 0,
      pagesRead: 0,
      readingHours: 0,
      readingStreak: 0,
      completionRate: 0,
      readingSpeedWpm: 250,
      dailyGoalMinutes: 30,
      favoriteGenres: newUserForm.favoriteGenres,
      loginHistory: [],
      searchHistory: [],
      readingHistory: [],
      reviews: [],
      favorites: [],
      wishlist: [],
      goals: [],
      tasks: [],
      adminNotes: [
        { id: `an-${Date.now()}`, date: new Date().toISOString().split('T')[0], author: 'Console Admin', note: 'Account manually provisioned via Admin User Management Console.' }
      ]
    };

    setUsers(prev => [createdRecord, ...prev]);
    setIsAddUserModalOpen(false);
    setNewUserForm({
      name: '',
      email: '',
      phone: '',
      role: 'student',
      department: 'School of Computer Science',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      favoriteGenres: ['Computer Science & AI', 'General Studies']
    });

    onShowToast('Scholar Account Created', `${createdRecord.name} registered with ${createdRecord.role.toUpperCase()} privileges.`, 'success');
    onAddAuditLog('New Scholar Enrolled', createdRecord.name);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setRoleFilter('all');
    setStatusFilter('all');
    setDateFilter('all');
    setActivityLevelFilter('all');
    setReadingActivityFilter('all');
  };

  // Stats Counters
  const totalCount = users.length;
  const activeCount = users.filter(u => u.status === 'active').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;
  const pendingCount = users.filter(u => u.status === 'pending').length;
  const facultyStaffCount = users.filter(u => u.role === 'faculty' || u.role === 'librarian' || u.role === 'admin').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-black pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Scholar & User Management
            </h2>
            <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-full bg-black text-white">
              {filteredUsers.length} / {totalCount}
            </span>
          </div>
          <p className="text-xs text-slate-600 font-medium mt-0.5">
            Directory control, role elevation, reading history, and administrative access governance
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => handleBulkExport('csv')}
            className="px-3.5 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            title="Export full directory to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Directory</span>
          </button>

          <button
            onClick={() => setIsAddUserModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 transition-colors border-2 border-black cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* KPI Counters Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div
          onClick={() => { setStatusFilter('all'); setRoleFilter('all'); }}
          className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs cursor-pointer transition-all ${
            statusFilter === 'all' && roleFilter === 'all' ? 'ring-2 ring-black bg-slate-50' : 'hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-black text-xs font-black uppercase">
            <span>Total Scholars</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black text-black mt-1">{totalCount}</div>
          <p className="text-[10px] text-slate-500 font-bold">100% indexed in DB</p>
        </div>

        <div
          onClick={() => setStatusFilter('active')}
          className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs cursor-pointer transition-all ${
            statusFilter === 'active' ? 'ring-2 ring-emerald-600 bg-emerald-50/50' : 'hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-950 text-xs font-black uppercase">
            <span>Active Standing</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-950 mt-1">{activeCount}</div>
          <p className="text-[10px] text-emerald-800 font-bold">{Math.round((activeCount / totalCount) * 100)}% of total directory</p>
        </div>

        <div
          onClick={() => setStatusFilter('suspended')}
          className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs cursor-pointer transition-all ${
            statusFilter === 'suspended' ? 'ring-2 ring-rose-600 bg-rose-50/50' : 'hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-rose-950 text-xs font-black uppercase">
            <span>Suspended</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-950 mt-1">{suspendedCount}</div>
          <p className="text-[10px] text-rose-800 font-bold">Fines / Disciplinary hold</p>
        </div>

        <div
          onClick={() => setStatusFilter('pending')}
          className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs cursor-pointer transition-all ${
            statusFilter === 'pending' ? 'ring-2 ring-amber-600 bg-amber-50/50' : 'hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-amber-950 text-xs font-black uppercase">
            <span>Pending Verify</span>
            <UserCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-950 mt-1">{pendingCount}</div>
          <p className="text-[10px] text-amber-800 font-bold">Awaiting email auth</p>
        </div>

        <div
          onClick={() => { setRoleFilter('faculty'); setStatusFilter('all'); }}
          className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs cursor-pointer transition-all ${
            roleFilter === 'faculty' ? 'ring-2 ring-purple-600 bg-purple-50/50' : 'hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between text-purple-950 text-xs font-black uppercase">
            <span>Faculty & Staff</span>
            <Shield className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-950 mt-1">{facultyStaffCount}</div>
          <p className="text-[10px] text-purple-800 font-bold">Elevated permissions</p>
        </div>
      </div>

      {/* Search & Comprehensive Filters Panel */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone number, membership ID, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-2xl border-2 border-black bg-slate-50 text-xs font-black text-black placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-black"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Select Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="text-xs font-black px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black cursor-pointer focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="librarian">Librarians</option>
              <option value="admin">Administrators</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-black px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black cursor-pointer focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3 py-2.5 rounded-xl border-2 border-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer ${
                showAdvancedFilters || activityLevelFilter !== 'all' || readingActivityFilter !== 'all' || dateFilter !== 'all'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Advanced Filters</span>
              {(activityLevelFilter !== 'all' || readingActivityFilter !== 'all' || dateFilter !== 'all') && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>

            {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all' || dateFilter !== 'all' || activityLevelFilter !== 'all' || readingActivityFilter !== 'all') && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-2.5 rounded-xl border-2 border-black bg-slate-100 hover:bg-slate-200 text-xs font-black text-black flex items-center gap-1 transition-colors cursor-pointer"
                title="Reset all filter parameters"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Advanced Filters Drawer */}
        {showAdvancedFilters && (
          <div className="pt-4 border-t-2 border-black/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-slate-600 block">
                Registration Date
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full text-xs font-black p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
              >
                <option value="all">All Time Enrolled</option>
                <option value="2026">Enrolled This Year (2026)</option>
                <option value="2024-2025">Enrolled (2024 - 2025)</option>
                <option value="older">Enrolled 2023 or Earlier</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-slate-600 block">
                Activity Level
              </label>
              <select
                value={activityLevelFilter}
                onChange={(e) => setActivityLevelFilter(e.target.value)}
                className="w-full text-xs font-black p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
              >
                <option value="all">All Activity Levels</option>
                <option value="high">High Velocity (Daily Active)</option>
                <option value="moderate">Moderate (Weekly Active)</option>
                <option value="low">Low (Occasional)</option>
                <option value="inactive">Inactive (Dormant)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase text-slate-600 block">
                Reading Activity (Volumes Read)
              </label>
              <select
                value={readingActivityFilter}
                onChange={(e) => setReadingActivityFilter(e.target.value)}
                className="w-full text-xs font-black p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
              >
                <option value="all">All Reading Volumes</option>
                <option value="none">0 Books Read (New Accounts)</option>
                <option value="1-5">1 to 5 Books Read</option>
                <option value="6-15">6 to 15 Books Read</option>
                <option value="16+">16+ Books Read (Power Readers)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Multi-Select Floating Bulk Operations Bar */}
      {selectedUserIds.length > 0 && (
        <div className="p-4 rounded-2xl bg-black text-white border-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg animate-in fade-in">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-mono font-black text-xs">
              {selectedUserIds.length}
            </span>
            <span className="text-xs font-bold">
              {selectedUserIds.length} scholar accounts selected for bulk operations
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBulkActivate}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-emerald-700"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Activate</span>
            </button>

            <button
              onClick={handleBulkSuspend}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-amber-700"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Suspend</span>
            </button>

            <button
              onClick={() => setMessageTarget({ mode: 'bulk', count: selectedUserIds.length })}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-white/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast</span>
            </button>

            <button
              onClick={() => handleBulkExport('csv')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-white/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setDeleteConfirm({ mode: 'bulk', count: selectedUserIds.length })}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>

            <button
              onClick={() => setSelectedUserIds([])}
              className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white cursor-pointer ml-1"
              title="Clear selection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Users Table Container */}
      <div className="rounded-3xl bg-white border-2 border-black shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-black bg-slate-100 text-black font-black uppercase text-[11px] select-none">
                <th className="py-3.5 pl-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 accent-black rounded border-2 border-black cursor-pointer"
                  />
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="py-3.5 px-3 cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Scholar Profile</span>
                    {sortField === 'name' && (sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th className="py-3.5 px-3">Contact Details</th>
                <th
                  onClick={() => handleSort('role')}
                  className="py-3.5 px-3 cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Role</span>
                    {sortField === 'role' && (sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('joinedDate')}
                  className="py-3.5 px-3 cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Enrolled / Last Active</span>
                    {sortField === 'joinedDate' && (sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('booksRead')}
                  className="py-3.5 px-3 cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Books Read</span>
                    {sortField === 'booksRead' && (sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="py-3.5 px-3 cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    {sortField === 'status' && (sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th className="py-3.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y-2 divide-black/10 font-bold">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    <Users className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                    <p className="text-sm font-black text-black">No scholar accounts found matching criteria.</p>
                    <p className="text-xs text-slate-500 mt-1">Try relaxing search keywords or resetting filters.</p>
                    <button
                      onClick={handleResetFilters}
                      className="mt-3 px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => {
                  const isSelected = selectedUserIds.includes(user.id);
                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-slate-100/70' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 pl-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectUser(user.id)}
                          className="w-4 h-4 accent-black rounded border-2 border-black cursor-pointer"
                        />
                      </td>

                      {/* Profile & Name */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-xl object-cover border border-black shrink-0 cursor-pointer"
                            onClick={() => handleOpenDetails(user)}
                          />
                          <div className="min-w-0">
                            <button
                              onClick={() => handleOpenDetails(user)}
                              className="font-black text-black hover:underline text-left truncate block cursor-pointer"
                            >
                              {user.name}
                            </button>
                            <span className="text-[10px] text-slate-500 font-mono block truncate">
                              {user.membershipId} • {user.department}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Details */}
                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5 text-slate-700">
                          <div className="text-[11px] font-bold text-black truncate flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" />
                            {user.email}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {user.phone || 'No phone'}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-3">
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.id, e.target.value as any)}
                          className={`text-[10px] font-black uppercase px-2 py-1 rounded-md border-2 border-black bg-white cursor-pointer shadow-2xs ${
                            user.role === 'admin'
                              ? 'bg-purple-50 text-purple-950 border-purple-600'
                              : user.role === 'faculty'
                              ? 'bg-emerald-50 text-emerald-950 border-emerald-600'
                              : user.role === 'librarian'
                              ? 'bg-blue-50 text-blue-950 border-blue-600'
                              : 'text-black'
                          }`}
                        >
                          <option value="student">Student</option>
                          <option value="faculty">Faculty</option>
                          <option value="librarian">Librarian</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      {/* Joined / Last Active */}
                      <td className="py-3.5 px-3 font-mono text-[11px]">
                        <div className="text-black font-bold">{user.joinedDate}</div>
                        <div className="text-[10px] text-slate-500 font-medium">Act: {user.lastLogin}</div>
                      </td>

                      {/* Books Read */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-black font-mono">{user.booksRead}</span>
                          <span className="text-[10px] text-slate-500">({user.pagesRead.toLocaleString()} pgs)</span>
                        </div>
                        {user.readingStreak > 0 && (
                          <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700">
                            <Flame className="w-3 h-3" />
                            <span>{user.readingStreak}d streak</span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3">
                        {user.status === 'active' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-950 border border-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            Active
                          </span>
                        )}
                        {user.status === 'suspended' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-950 border border-rose-400">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            Suspended
                          </span>
                        )}
                        {user.status === 'pending' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-950 border border-amber-400">
                            Pending
                          </span>
                        )}
                        {user.status === 'inactive' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-300">
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Actions Column */}
                      <td className="py-3.5 pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDetails(user)}
                            className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer shadow-2xs"
                            title="View comprehensive dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer shadow-2xs"
                            title="Edit profile information"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleInitiatePasswordReset(user)}
                            className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer shadow-2xs"
                            title="Reset password credential"
                          >
                            <Key className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setMessageTarget({ mode: 'single', user })}
                            className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer shadow-2xs"
                            title="Send direct notification message"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>

                          {user.status === 'suspended' ? (
                            <button
                              onClick={() => handleToggleUserStatus(user.id, 'active')}
                              className="p-1.5 rounded-lg border-2 border-black bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-2xs"
                              title="Reactivate account"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleUserStatus(user.id, 'suspended')}
                              className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-rose-50 text-rose-600 cursor-pointer shadow-2xs"
                              title="Suspend account"
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => handleInitiateDelete(user.id, user.name)}
                            className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-rose-600 hover:text-white text-rose-600 transition-colors cursor-pointer shadow-2xs"
                            title="Delete account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-slate-600">
          <div>
            Showing <span className="font-black text-black">{filteredUsers.length}</span> of{' '}
            <span className="font-black text-black">{totalCount}</span> registered scholars
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Active: <strong className="text-black">{activeCount}</strong></span>
            <span>Suspended: <strong className="text-black">{suspendedCount}</strong></span>
            <span>Pending: <strong className="text-black">{pendingCount}</strong></span>
          </div>
        </div>
      </div>

      {/* 1. USER DETAILS DOSSIER MODAL */}
      <AdminUserDetailsModal
        user={selectedUserForDetails}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onEditUser={(u) => {
          setIsDetailsModalOpen(false);
          handleOpenEdit(u);
        }}
        onToggleStatus={handleToggleUserStatus}
        onChangeRole={handleChangeRole}
        onResetPassword={(u) => {
          handleInitiatePasswordReset(u);
        }}
        onSendMessage={(u) => {
          setMessageTarget({ mode: 'single', user: u });
        }}
        onDeleteUser={(id) => {
          const u = users.find(x => x.id === id);
          handleInitiateDelete(id, u?.name || 'Scholar');
        }}
      />

      {/* 2. EDIT USER MODAL */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5" />
                <h3 className="text-base font-black text-white">Edit Scholar Profile</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="p-6 space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-600 font-black">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Phone</label>
                  <input
                    type="text"
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Role Designation</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
                  >
                    <option value="student">Student Scholar</option>
                    <option value="faculty">Academic Faculty</option>
                    <option value="librarian">Librarian Staff</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Account Standing</label>
                  <select
                    value={editingUser.status}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 font-black">Department / Faculty</label>
                <input
                  type="text"
                  required
                  value={editingUser.department}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 font-black">Avatar Photo URL</label>
                <input
                  type="url"
                  value={editingUser.avatar}
                  onChange={(e) => setEditingUser({ ...editingUser, avatar: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="pt-3 border-t-2 border-black flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer font-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer font-black"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ADD NEW USER MODAL */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <h3 className="text-base font-black text-white">Enroll New Scholar</h3>
              </div>
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="p-6 space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-600 font-black">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Julian Croft"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="julian.croft@university.edu"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Assigned Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
                  >
                    <option value="student">Student Scholar</option>
                    <option value="faculty">Academic Faculty</option>
                    <option value="librarian">Librarian Staff</option>
                    <option value="admin">System Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-600 font-black">Initial Status</label>
                  <select
                    value={newUserForm.status}
                    onChange={(e) => setNewUserForm({ ...newUserForm, status: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
                  >
                    <option value="active">Active (Immediate Access)</option>
                    <option value="pending">Pending Email Verification</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 font-black">Department / Faculty Division</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Department of Neuroscience & Bioethics"
                  value={newUserForm.department}
                  onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="pt-3 border-t-2 border-black flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer font-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer font-black"
                >
                  Enroll Scholar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. PASSWORD RESET MODAL */}
      {passwordResetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                <h3 className="text-base font-black text-white">Issue Password Reset Token</h3>
              </div>
              <button
                onClick={() => setPasswordResetUser(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-bold">
              <p className="text-slate-700">
                A cryptographically random temporary password has been generated for{' '}
                <strong className="text-black">{passwordResetUser.name}</strong> ({passwordResetUser.email}):
              </p>

              <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 flex items-center justify-between">
                <span className="font-mono text-sm font-black text-black tracking-widest">
                  {generatedTempPass}
                </span>
                <button
                  onClick={handleCopyPassword}
                  className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPass ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500 font-medium">
                The scholar will be prompted to establish a permanent passphrase upon next login session.
              </p>

              <div className="pt-3 border-t-2 border-black flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasswordResetUser(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer font-black"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPasswordReset}
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer font-black"
                >
                  Send & Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. DIRECT MESSAGE / BROADCAST MODAL */}
      {messageTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-black text-white px-6 py-4 flex items-center justify-between border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                <h3 className="text-base font-black text-white">
                  {messageTarget.mode === 'single'
                    ? `Message ${messageTarget.user?.name}`
                    : `Broadcast to ${messageTarget.count} Selected Scholars`}
                </h3>
              </div>
              <button
                onClick={() => setMessageTarget(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendMessageSubmit} className="p-6 space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-600 font-black">Broadcast Subject / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Overdue Materials Notice or Archival Access Alert"
                  value={broadcastMessage.title}
                  onChange={(e) => setBroadcastMessage({ ...broadcastMessage, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 font-black">Message Body Content *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter message text to be delivered to scholar notification inboxes..."
                  value={broadcastMessage.body}
                  onChange={(e) => setBroadcastMessage({ ...broadcastMessage, body: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 font-black">Priority Tier</label>
                <select
                  value={broadcastMessage.priority}
                  onChange={(e) => setBroadcastMessage({ ...broadcastMessage, priority: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white cursor-pointer"
                >
                  <option value="normal">Standard Informational Notice</option>
                  <option value="high">High Priority / Urgent Action Required</option>
                  <option value="disciplinary">Administrative Compliance Warning</option>
                </select>
              </div>

              <div className="pt-3 border-t-2 border-black flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMessageTarget(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer font-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 transition-colors border-2 border-black cursor-pointer font-black flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between border-b-2 border-rose-700">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-black text-white">Confirm Account Deletion</h3>
              </div>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-bold">
              <p className="text-slate-800">
                Are you sure you want to permanently delete{' '}
                <strong className="text-black">
                  {deleteConfirm.mode === 'single' ? deleteConfirm.name : `${deleteConfirm.count} selected accounts`}
                </strong>
                ?
              </p>
              <p className="text-[11px] text-rose-700 font-medium">
                This action is non-reversible. Reading telemetry, active loans, and book reservations will be purged.
              </p>

              <div className="pt-3 border-t-2 border-black flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer font-black"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-5 py-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors border-2 border-rose-700 cursor-pointer font-black flex items-center gap-1.5 shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Permanently Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
