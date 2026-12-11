import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Filter,
  Download,
  Printer,
  Edit2,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Mail,
  Phone,
  DollarSign,
  Clock,
  BookOpen,
  QrCode,
  ExternalLink,
  ChevronDown,
  X,
  Send,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { LibrarianMember, MOCK_LIBRARIAN_MEMBERS } from '../../data/mockLibrarianModulesData';

interface LibrarianMemberManagementProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianMemberManagement: React.FC<LibrarianMemberManagementProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const [members, setMembers] = useState<LibrarianMember[]>(MOCK_LIBRARIAN_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedBorrowingFilter, setSelectedBorrowingFilter] = useState<'All' | 'Has Active Loans' | 'Has Overdue' | 'Has Fines'>('All');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<LibrarianMember | null>(null);

  // Form State
  const [memberForm, setMemberForm] = useState<Partial<LibrarianMember>>({
    name: '',
    email: '',
    phone: '',
    memberType: 'Student',
    department: 'Computer Science',
    status: 'active',
    maxLoanLimit: 5,
    notes: ''
  });

  const [messageForm, setMessageForm] = useState({
    subject: '',
    body: '',
    channel: 'email'
  });

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter(m => {
      const matchSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.membershipId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.phone.includes(searchQuery) ||
        m.department.toLowerCase().includes(searchQuery.toLowerCase());

      const matchType = selectedType === 'All' || m.memberType === selectedType;
      const matchStatus = selectedStatus === 'All' || m.status === selectedStatus;

      let matchBorrowing = true;
      if (selectedBorrowingFilter === 'Has Active Loans') matchBorrowing = m.activeLoansCount > 0;
      else if (selectedBorrowingFilter === 'Has Overdue') matchBorrowing = m.overdueCount > 0;
      else if (selectedBorrowingFilter === 'Has Fines') matchBorrowing = m.unpaidFines > 0;

      return matchSearch && matchType && matchStatus && matchBorrowing;
    });
  }, [members, searchQuery, selectedType, selectedStatus, selectedBorrowingFilter]);

  // Handlers
  const handleOpenAdd = () => {
    setMemberForm({
      name: '',
      email: '',
      phone: '+1 (555) ',
      memberType: 'Student',
      department: 'Engineering & Computing',
      status: 'active',
      maxLoanLimit: 5,
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (m: LibrarianMember) => {
    setSelectedMember(m);
    setMemberForm({ ...m });
    setShowEditModal(true);
  };

  const handleOpenCard = (m: LibrarianMember) => {
    setSelectedMember(m);
    setShowCardModal(true);
  };

  const handleOpenMessage = (m: LibrarianMember) => {
    setSelectedMember(m);
    setMessageForm({
      subject: `Notice from Library Circulation Desk: Account #${m.membershipId}`,
      body: `Dear ${m.name},\n\nPlease be advised regarding your library account status.`,
      channel: 'email'
    });
    setShowMessageModal(true);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.name || !memberForm.email) {
      onShowToast('Please provide member name and valid email.', 'error');
      return;
    }
    const newMember: LibrarianMember = {
      id: `mem-${Date.now()}`,
      membershipId: `LIB-${(memberForm.memberType || 'STU').slice(0, 3).toUpperCase()}-2026-${Math.floor(100 + Math.random() * 900)}`,
      name: memberForm.name || 'Member',
      email: memberForm.email || '',
      phone: memberForm.phone || '+1 (555) 000-0000',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
      memberType: (memberForm.memberType as any) || 'Student',
      department: memberForm.department || 'General Academic',
      status: 'active',
      joinedDate: '2026-02-17',
      expiryDate: '2027-02-17',
      maxLoanLimit: memberForm.memberType === 'Faculty' ? 15 : 5,
      activeLoansCount: 0,
      overdueCount: 0,
      unpaidFines: 0.00,
      idCardNumber: `CARD-${Math.floor(10000 + Math.random() * 90000)}`,
      barcode: `BC-MEM-${Math.floor(2000 + Math.random() * 8000)}`,
      rfidTag: `RFID-${Math.floor(100000 + Math.random() * 900000)}-X`,
      notes: memberForm.notes || ''
    };
    setMembers([newMember, ...members]);
    setShowAddModal(false);
    onShowToast(`Member "${newMember.name}" registered successfully with ID ${newMember.membershipId}`, 'success');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    const updated = { ...selectedMember, ...memberForm } as LibrarianMember;
    setMembers(prev => prev.map(m => m.id === updated.id ? updated : m));
    setShowEditModal(false);
    onShowToast(`Member record for "${updated.name}" updated`, 'success');
  };

  const handleToggleStatus = (m: LibrarianMember) => {
    const nextStatus = m.status === 'active' ? 'suspended' : 'active';
    const updated: LibrarianMember = { ...m, status: nextStatus };
    setMembers(prev => prev.map(item => item.id === m.id ? updated : item));
    onShowToast(`Member "${m.name}" marked as ${nextStatus.toUpperCase()}`, nextStatus === 'active' ? 'success' : 'warning');
  };

  const handleRenewMembership = (m: LibrarianMember) => {
    const updated: LibrarianMember = { ...m, expiryDate: '2027-02-17', status: 'active' };
    setMembers(prev => prev.map(item => item.id === m.id ? updated : item));
    onShowToast(`Membership for ${m.name} renewed until Feb 17, 2027`, 'success');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setShowMessageModal(false);
    onShowToast(`Message dispatched to ${selectedMember?.name} via ${messageForm.channel.toUpperCase()}`, 'success');
  };

  const handleExportMembers = () => {
    onShowToast(`Exported ${filteredMembers.length} member records as CSV / Excel`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                User Accounts & Privileges
              </span>
              <span className="text-xs text-neutral-500 font-mono">Patron Directory</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Member & Patron Management
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Register patrons, verify student/faculty ID cards, enforce loan limits, manage suspensions, and send notices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={handleExportMembers}
              className="px-3 py-2 bg-white hover:bg-neutral-100 text-black border-2 border-black rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Patrons</span>
            </button>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all border-2 border-black"
              id="librarian-register-member-btn"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Member</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patron by name, ID, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black focus:outline-none focus:ring-1 focus:ring-black font-medium"
            />
          </div>

          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Member Types</option>
              <option value="Student">Students</option>
              <option value="Faculty">Faculty & Professors</option>
              <option value="Researcher">Researchers / Postdocs</option>
              <option value="Visitor">Visiting Scholars / Guests</option>
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Account Statuses</option>
              <option value="active">Active (Good Standing)</option>
              <option value="suspended">Suspended (Blocked)</option>
              <option value="expired">Expired Card</option>
            </select>
          </div>

          <div>
            <select
              value={selectedBorrowingFilter}
              onChange={(e) => setSelectedBorrowingFilter(e.target.value as any)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Borrowing States</option>
              <option value="Has Active Loans">Has Active Loans</option>
              <option value="Has Overdue">Has Overdue Items</option>
              <option value="Has Fines">Has Unpaid Fines</option>
            </select>
          </div>
        </div>
      </div>

      {/* Member Directory Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Member Registry</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {filteredMembers.length} Patrons
            </span>
          </div>
          <span className="text-xs text-neutral-500 font-mono">Max loan limits & privileges enforced</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Member & ID</th>
                <th className="p-3.5">Type & Department</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-center">Active Loans / Limit</th>
                <th className="p-3.5 text-center">Overdue</th>
                <th className="p-3.5 text-right">Unpaid Fines</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredMembers.map((m) => {
                const isOverLimit = m.activeLoansCount >= m.maxLoanLimit;
                const hasFines = m.unpaidFines > 0;
                return (
                  <tr key={m.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={m.avatar}
                          alt={m.name}
                          className="w-10 h-10 rounded-xl object-cover border border-black shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-extrabold text-black truncate">{m.name}</p>
                          <p className="text-[11px] text-neutral-500 font-mono">{m.membershipId}</p>
                          <p className="text-[10px] text-neutral-400 font-medium truncate">{m.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.memberType === 'Faculty' ? 'bg-purple-100 text-purple-800' : m.memberType === 'Researcher' ? 'bg-blue-100 text-blue-800' : 'bg-neutral-100 text-neutral-800'
                      }`}>
                        {m.memberType}
                      </span>
                      <p className="text-[11px] text-neutral-600 font-medium mt-0.5">{m.department}</p>
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                        m.status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${m.status === 'active' ? 'bg-emerald-600' : 'bg-rose-600'}`}></span>
                        {m.status}
                      </span>
                      <span className="block text-[9px] text-neutral-500 font-mono mt-0.5">Exp: {m.expiryDate}</span>
                    </td>

                    <td className="p-3.5 text-center">
                      <span className={`font-mono font-extrabold ${isOverLimit ? 'text-rose-600' : 'text-black'}`}>
                        {m.activeLoansCount} / {m.maxLoanLimit}
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      {m.overdueCount > 0 ? (
                        <span className="font-mono font-bold text-rose-600 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200">
                          {m.overdueCount} item{m.overdueCount > 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-neutral-400 font-mono">0</span>
                      )}
                    </td>

                    <td className="p-3.5 text-right font-mono">
                      {hasFines ? (
                        <span className="font-bold text-rose-600">
                          ${m.unpaidFines.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">$0.00</span>
                      )}
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onQuickAction('issue_book', { memberId: m.id })}
                          disabled={m.status !== 'active' || isOverLimit}
                          className="px-2 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg hover:bg-neutral-800 disabled:opacity-40"
                          title="Issue book to this member"
                        >
                          Issue
                        </button>
                        <button
                          onClick={() => handleOpenCard(m)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="View & Print ID Card"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenMessage(m)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Send Direct Reminder / Notice"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Edit Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(m)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title={m.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                        >
                          {m.status === 'active' ? <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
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

      {/* ADD MEMBER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl max-w-xl w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-black mb-1">Register New Library Member</h3>
            <p className="text-xs text-neutral-600 mb-4">Create account, assign borrowing limits, and generate membership credentials.</p>

            <form onSubmit={handleSaveAdd} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                    placeholder="e.g. Jordan Lee"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                    placeholder="jordan.lee@university.edu"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Member Type</label>
                  <select
                    value={memberForm.memberType}
                    onChange={(e) => setMemberForm({ ...memberForm, memberType: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Visitor">Visitor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Department / Major</label>
                  <input
                    type="text"
                    value={memberForm.department}
                    onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                    placeholder="e.g. Physics Dept"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Internal Librarian Notes</label>
                <textarea
                  rows={2}
                  value={memberForm.notes}
                  onChange={(e) => setMemberForm({ ...memberForm, notes: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="ID verification status, special research grants, etc."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Register Patron
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MEMBER MODAL */}
      {showEditModal && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-black rounded-2xl max-w-xl w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-black mb-1">Edit Patron: {selectedMember.name}</h3>
            <p className="text-xs text-neutral-600 mb-4">Update contact information, loan limits, and status.</p>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={memberForm.department}
                    onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Max Loan Limit</label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={memberForm.maxLoanLimit}
                    onChange={(e) => setMemberForm({ ...memberForm, maxLoanLimit: parseInt(e.target.value) || 5 })}
                    className="w-full p-2 border border-black rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Status</label>
                  <select
                    value={memberForm.status}
                    onChange={(e) => setMemberForm({ ...memberForm, status: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="expired">Expired</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Update Patron
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT LIBRARY ID CARD MODAL */}
      {showCardModal && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCardModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Library Patron Card & RFID</h3>
            <p className="text-xs text-neutral-600 mb-4">Official physical library card format preview.</p>

            {/* Smart ID Card Visual Layout */}
            <div className="p-4 bg-gradient-to-br from-neutral-900 to-black text-white rounded-2xl border-2 border-black shadow-xl font-sans relative overflow-hidden">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-[10px] font-black tracking-widest text-amber-400 uppercase">SMART UNIVERSITY LIBRARY</p>
                  <p className="text-xs font-bold text-neutral-300">Official Patron Pass</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase bg-white text-black">
                  {selectedMember.memberType}
                </span>
              </div>

              <div className="flex items-center gap-3.5 mb-4">
                <img
                  src={selectedMember.avatar}
                  alt={selectedMember.name}
                  className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-md"
                />
                <div>
                  <h4 className="font-extrabold text-sm text-white">{selectedMember.name}</h4>
                  <p className="text-[11px] text-neutral-300">{selectedMember.department}</p>
                  <p className="text-[10px] font-mono text-amber-300 mt-0.5">{selectedMember.membershipId}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-neutral-700/80 flex items-center justify-between font-mono text-[10px]">
                <div>
                  <p className="text-neutral-400">RFID: {selectedMember.rfidTag}</p>
                  <p className="text-neutral-400">VALID THRU: {selectedMember.expiryDate}</p>
                </div>
                <div className="bg-white p-1 rounded-md text-black flex items-center justify-center">
                  <QrCode className="w-7 h-7" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setShowCardModal(false)}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowCardModal(false);
                  onShowToast(`ID Card print task sent to Smart Card Encoder`, 'success');
                }}
                className="px-5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print & Encode Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEND DIRECT NOTICE / REMINDER MODAL */}
      {showMessageModal && selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowMessageModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Send Notice: {selectedMember.name}</h3>
            <p className="text-xs text-neutral-600 mb-4">Direct communication via email, SMS, or patron portal alert.</p>

            <form onSubmit={handleSendMessage} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Communication Channel</label>
                <div className="flex gap-2">
                  {['email', 'sms', 'in-app'].map(c => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setMessageForm({ ...messageForm, channel: c })}
                      className={`flex-1 py-1.5 rounded-xl border text-xs font-bold capitalize ${
                        messageForm.channel === c ? 'bg-black text-white border-black' : 'bg-neutral-50 border-neutral-300 text-neutral-700'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Subject / Header</label>
                <input
                  type="text"
                  required
                  value={messageForm.subject}
                  onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Message Content</label>
                <textarea
                  rows={4}
                  required
                  value={messageForm.body}
                  onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowMessageModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Dispatch Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
