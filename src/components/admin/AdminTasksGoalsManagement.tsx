import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Send,
  Flag,
  Target,
  Users,
  Flame,
  Calendar,
  Sparkles,
  TrendingUp,
  Search,
  Filter,
  Trash2,
  Edit3,
  X,
  Zap,
  BookOpen
} from 'lucide-react';
import { AdminSystemChallenge, MOCK_SYSTEM_CHALLENGES } from '../../data/mockAdminModulesData';

interface AdminTasksGoalsManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminTasksGoalsManagement: React.FC<AdminTasksGoalsManagementProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [challenges, setChallenges] = useState<AdminSystemChallenge[]>(MOCK_SYSTEM_CHALLENGES);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal states
  const [showCreateChallengeModal, setShowCreateChallengeModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedChallengeForReminder, setSelectedChallengeForReminder] = useState<AdminSystemChallenge | null>(null);

  // New Challenge Form
  const [newChallenge, setNewChallenge] = useState({
    title: '',
    description: '',
    targetCategory: 'Computer Science',
    metric: 'pages' as 'pages' | 'books' | 'minutes',
    targetValue: 1000,
    rewardPoints: 500,
    badgeName: 'Master Scholar',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '2026-10-31',
    isRecommended: true
  });

  // Reminder message
  const [reminderNote, setReminderNote] = useState('Keep up your momentum! Complete your reading challenge milestone this week.');

  // KPI Calculations
  const totalChallenges = challenges.length;
  const activeChallenges = challenges.filter(c => c.status === 'active').length;
  const totalParticipants = challenges.reduce((acc, c) => acc + c.participantsCount, 0);
  const totalCompletions = challenges.reduce((acc, c) => acc + c.completedCount, 0);
  const avgCompletionRate = totalParticipants > 0 ? Math.round((totalCompletions / totalParticipants) * 100) : 0;

  const filteredChallenges = challenges.filter(c => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.badgeName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChallenge.title) return;

    const created: AdminSystemChallenge = {
      id: `chal-${Date.now()}`,
      title: newChallenge.title,
      description: newChallenge.description,
      targetCategory: newChallenge.targetCategory,
      metric: newChallenge.metric,
      targetValue: Number(newChallenge.targetValue),
      rewardPoints: Number(newChallenge.rewardPoints),
      badgeName: newChallenge.badgeName,
      startDate: newChallenge.startDate,
      endDate: newChallenge.endDate,
      participantsCount: 1,
      completedCount: 0,
      status: 'active',
      isRecommended: newChallenge.isRecommended
    };

    setChallenges(prev => [created, ...prev]);
    onShowToast('System Challenge Created', `"${newChallenge.title}" launched across campus.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('System-Wide Reading Challenge Created', `${newChallenge.title} (${newChallenge.badgeName})`);
    }

    setShowCreateChallengeModal(false);
    setNewChallenge({
      title: '',
      description: '',
      targetCategory: 'Computer Science',
      metric: 'pages',
      targetValue: 1000,
      rewardPoints: 500,
      badgeName: 'Master Scholar',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2026-10-31',
      isRecommended: true
    });
  };

  const handleSendReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallengeForReminder) return;

    onShowToast('Reminders Dispatched', `Sent challenge reminder notification to ${selectedChallengeForReminder.participantsCount} participants.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Challenge Reminder Notification Dispatch', `${selectedChallengeForReminder.title} to ${selectedChallengeForReminder.participantsCount} scholars`);
    }
    setShowReminderModal(false);
  };

  const handleDeleteChallenge = (id: string, title: string) => {
    if (confirm(`Are you sure you want to end and remove "${title}"?`)) {
      setChallenges(prev => prev.filter(c => c.id !== id));
      onShowToast('Challenge Removed', `"${title}" has been deleted.`, 'info');
      if (onAddAuditLog) {
        onAddAuditLog('System Challenge Deleted', title, 'warning');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Active Campaigns</p>
            <h4 className="text-2xl font-black text-black mt-1">{activeChallenges}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <Flag className="w-3 h-3 text-black" />
              Institutional sprints
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-black text-white flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Enrolled Scholars</p>
            <h4 className="text-2xl font-black text-black mt-1">{totalParticipants}</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <Users className="w-3 h-3 text-black" />
              Across all departments
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-black border-2 border-black flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Success Rate</p>
            <h4 className="text-2xl font-black text-black mt-1">{avgCompletionRate}%</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3 h-3 text-black" />
              {totalCompletions} Badges awarded
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-black text-white flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-black/60">Avg Completion</p>
            <h4 className="text-2xl font-black text-black mt-1">18.4 days</h4>
            <p className="text-[11px] font-bold text-black flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3 text-black" />
              Median goal duration
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-white border-2 border-black flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Challenges Container */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <Award className="w-5 h-5" />
              Institutional Tasks, Goals & Reading Campaigns Hub
            </h3>
            <p className="text-xs text-black font-medium">
              Create campus reading marathons, calibrate syllabus targets, and dispatch push reminders.
            </p>
          </div>

          <button
            onClick={() => setShowCreateChallengeModal(true)}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Challenge</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search challenges, badges, or target domains..."
                className="w-full pl-10 pr-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Campaign Statuses</option>
              <option value="active">Active Now</option>
              <option value="scheduled">Scheduled Future</option>
              <option value="ended">Ended</option>
            </select>
          </div>

          <span className="text-xs font-mono font-black text-black">
            {filteredChallenges.length} Active Challenges
          </span>
        </div>

        {/* Challenges Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredChallenges.map(item => {
            const completionPercent = item.participantsCount > 0 ? Math.round((item.completedCount / item.participantsCount) * 100) : 0;

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl border-2 border-black bg-white flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-slate-100">
                      {item.targetCategory}
                    </span>
                    {item.isRecommended && (
                      <span className="flex items-center gap-1 text-[10px] font-black text-black">
                        <Sparkles className="w-3 h-3" /> Recommended
                      </span>
                    )}
                  </div>

                  <h4 className="text-base font-black text-black line-clamp-1">{item.title}</h4>
                  <p className="text-xs text-black/70 font-medium line-clamp-2">{item.description}</p>
                </div>

                {/* Metrics */}
                <div className="space-y-2 pt-2 border-t border-black/20 text-xs font-mono">
                  <div className="flex justify-between font-black text-black">
                    <span>Target: {item.targetValue} {item.metric}</span>
                    <span>+{item.rewardPoints} XP</span>
                  </div>

                  <div className="flex justify-between text-[11px] text-black/70">
                    <span>Enrolled: <strong>{item.participantsCount}</strong></span>
                    <span>Completed: <strong>{item.completedCount}</strong> ({completionPercent}%)</span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-100 border border-black overflow-hidden">
                    <div className="h-full bg-black" style={{ width: `${completionPercent}%` }} />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-black/60 pt-1">
                    <span>Badge: <strong>{item.badgeName}</strong></span>
                    <span>Ends: {item.endDate}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-black/20">
                  <button
                    onClick={() => {
                      setSelectedChallengeForReminder(item);
                      setShowReminderModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border-2 border-black text-xs font-black hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3 h-3" /> Nudge Scholars
                  </button>

                  <button
                    onClick={() => handleDeleteChallenge(item.id, item.title)}
                    className="p-1.5 rounded-lg border-2 border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CREATE CHALLENGE MODAL */}
      {showCreateChallengeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 text-black max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-xl font-black text-black">Launch System Reading Challenge</h3>
              <button onClick={() => setShowCreateChallengeModal(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateChallenge} className="space-y-4 text-xs font-black">
              <div className="space-y-1">
                <label className="block text-black">Challenge Title</label>
                <input
                  type="text"
                  value={newChallenge.title}
                  onChange={e => setNewChallenge({ ...newChallenge, title: e.target.value })}
                  placeholder="e.g., Fall Research Monograph Marathon"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Description & Syllabus Directives</label>
                <textarea
                  value={newChallenge.description}
                  onChange={e => setNewChallenge({ ...newChallenge, description: e.target.value })}
                  rows={3}
                  placeholder="Details on requirements and target academic outcomes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-black">Target Domain</label>
                  <input
                    type="text"
                    value={newChallenge.targetCategory}
                    onChange={e => setNewChallenge({ ...newChallenge, targetCategory: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Metric Type</label>
                  <select
                    value={newChallenge.metric}
                    onChange={e => setNewChallenge({ ...newChallenge, metric: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                  >
                    <option value="pages">Pages Read</option>
                    <option value="books">Monographs Finished</option>
                    <option value="minutes">Reading Minutes</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Target Target Value</label>
                  <input
                    type="number"
                    value={newChallenge.targetValue}
                    onChange={e => setNewChallenge({ ...newChallenge, targetValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-black">Badge Reward Name</label>
                  <input
                    type="text"
                    value={newChallenge.badgeName}
                    onChange={e => setNewChallenge({ ...newChallenge, badgeName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Reward XP Points</label>
                  <input
                    type="number"
                    value={newChallenge.rewardPoints}
                    onChange={e => setNewChallenge({ ...newChallenge, rewardPoints: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-black">Start Date</label>
                  <input
                    type="date"
                    value={newChallenge.startDate}
                    onChange={e => setNewChallenge({ ...newChallenge, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">End Date</label>
                  <input
                    type="date"
                    value={newChallenge.endDate}
                    onChange={e => setNewChallenge({ ...newChallenge, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={newChallenge.isRecommended}
                  onChange={e => setNewChallenge({ ...newChallenge, isRecommended: e.target.checked })}
                  className="w-4 h-4 accent-black rounded"
                />
                <span className="text-xs font-black text-black">Pin to Scholar Dashboard as Recommended Goal</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowCreateChallengeModal(false)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Publish Challenge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REMINDER MODAL */}
      {showReminderModal && selectedChallengeForReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-lg font-black text-black">Dispatch Scholar Reminder</h3>
              <button onClick={() => setShowReminderModal(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendReminder} className="space-y-4 text-xs font-black">
              <p className="text-xs text-black/70 font-medium">
                Sending automated in-app and push reminder to all <strong className="text-black">{selectedChallengeForReminder.participantsCount} scholars</strong> currently participating in <strong className="text-black">"{selectedChallengeForReminder.title}"</strong>.
              </p>

              <div className="space-y-1">
                <label className="block text-black">Motivational Note</label>
                <textarea
                  value={reminderNote}
                  onChange={e => setReminderNote(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowReminderModal(false)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  Dispatch Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
