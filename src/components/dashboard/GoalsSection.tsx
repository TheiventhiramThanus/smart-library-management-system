import React, { useState, useMemo } from 'react';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Target,
  Trophy,
  CheckCircle2,
  Clock,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit2,
  Share2,
  Sparkles,
  Calendar,
  Layers,
  X,
  AlertCircle,
  Award
} from 'lucide-react';
import { ReadingGoal } from '../../types';

interface GoalsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const GoalsSection: React.FC<GoalsSectionProps> = ({ navigate }) => {
  const { goals, createGoal, updateGoalProgress, deleteGoal } = useTaskGoal();
  const { showToast } = useNotification();

  // Tab filter
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'expired'>('active');

  // Create / Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalType, setGoalType] = useState<
    'books_per_month' | 'books_per_year' | 'pages_per_month' | 'minutes_per_day' | 'hours_per_week' | 'category_completion' | 'author_completion'
  >('books_per_year');
  const [target, setTarget] = useState('25');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [hasReminder, setHasReminder] = useState(true);

  // Paused goals tracking
  const [pausedGoalIds, setPausedGoalIds] = useState<string[]>([]);

  const handleTogglePause = (goalId: string) => {
    if (pausedGoalIds.includes(goalId)) {
      setPausedGoalIds(prev => prev.filter(id => id !== goalId));
      showToast('Goal Resumed', 'Tracking resumed for this reading target.', 'success');
    } else {
      setPausedGoalIds(prev => [...prev, goalId]);
      showToast('Goal Paused', 'Reading target paused temporarily.', 'info');
    }
  };

  const handleShareAchievement = (goal: ReadingGoal) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`I achieved ${goal.currentValue} of ${goal.targetValue} for my goal "${goal.title}" on the academic portal!`);
      showToast('Shared', 'Goal progress copied to clipboard for sharing!', 'success');
    }
  };

  const filteredGoals = useMemo(() => {
    return goals.filter(g => {
      if (activeTab === 'completed') return g.completed;
      if (activeTab === 'expired') return !g.completed && g.deadline && g.deadline.toLowerCase().includes('expired');
      return !g.completed;
    });
  }, [goals, activeTab]);

  const counts = {
    active: goals.filter(g => !g.completed).length,
    completed: goals.filter(g => g.completed).length,
    expired: goals.filter(g => !g.completed && g.deadline && g.deadline.toLowerCase().includes('expired')).length,
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim()) return;

    createGoal({
      title: goalName.trim(),
      target: parseInt(target, 10) || 25,
      unit: goalType.includes('books') ? 'books' : goalType.includes('pages') ? 'pages' : 'minutes',
      period: goalType.includes('month') ? 'monthly' : goalType.includes('year') ? 'yearly' : 'weekly',
      metric: goalType.includes('books') ? 'books' : goalType.includes('pages') ? 'pages' : 'minutes',
      deadline: endDate || 'Dec 31, 2026'
    });

    showToast('Goal Created', `Created reading target: "${goalName}"`, 'success');
    setGoalName('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="goals-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Target className="w-4 h-4 text-white" />
              18. Personal Reading Goals & Annual Targets
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Reading Goal Dashboard</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Set quantitative volume targets for annual books, monthly pages, or daily study habits.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Goal</span>
          </button>
        </div>

        {/* Featured Annual Target Banner */}
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-700 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-white" />
              <div>
                <h4 className="text-sm font-black text-white">2026 Academic Reading Goal</h4>
                <p className="text-xs text-neutral-400">18 / 25 Books Completed (72% Complete)</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white text-black text-xs font-mono font-black">
              72% ON TRACK
            </span>
          </div>

          <div className="h-3 bg-neutral-800 rounded-full overflow-hidden border border-neutral-600">
            <div className="h-full bg-white transition-all" style={{ width: '72%' }} />
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
            <span>7 Books Remaining to Target</span>
            <span>Target Deadline: Dec 31, 2026</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b-2 border-black">
        {[
          { id: 'active', label: 'Active Goals', count: counts.active },
          { id: 'completed', label: 'Completed Goals', count: counts.completed },
          { id: 'expired', label: 'Failed / Expired Goals', count: counts.expired },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 cursor-pointer flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-black text-white border-black shadow-sm'
                : 'bg-white text-black border-transparent hover:border-black'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              activeTab === tab.id ? 'bg-white text-black' : 'bg-neutral-200 text-black'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGoals.map(goal => {
          const pct = Math.round((goal.current / goal.target) * 100);
          const isPaused = pausedGoalIds.includes(goal.id);

          return (
            <div
              key={goal.id}
              className={`p-5 rounded-2xl border-2 border-black flex flex-col justify-between space-y-4 shadow-xs transition-all ${
                isPaused ? 'bg-neutral-100 opacity-80' : 'bg-white hover:bg-neutral-50'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                    {goal.period} target
                  </span>
                  {isPaused ? (
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-neutral-300 text-neutral-700">
                      PAUSED
                    </span>
                  ) : (
                    <span className="text-xs font-mono font-black text-black">
                      {goal.current} / {goal.target} {goal.unit}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-black text-base text-black">{goal.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-600 font-bold mt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Target: {goal.deadline}</span>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="space-y-1.5 bg-neutral-50 p-3 rounded-xl border border-black">
                  <div className="flex items-center justify-between text-xs font-black font-mono">
                    <span>Progress</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2.5 bg-white rounded-full overflow-hidden border border-black">
                    <div className="h-full bg-black transition-all" style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                </div>
              </div>

              {/* Goal Controls & Actions */}
              <div className="space-y-2 pt-2 border-t border-black">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateGoalProgress(goal.id, 1)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1 cursor-pointer border border-black"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log +1 {goal.unit}</span>
                  </button>

                  <button
                    onClick={() => handleTogglePause(goal.id)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title={isPaused ? 'Resume Goal' : 'Pause Goal'}
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => handleShareAchievement(goal)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Share Goal Achievement"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      deleteGoal(goal.id);
                      showToast('Goal Removed', `Deleted goal: "${goal.title}"`, 'info');
                    }}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Delete Goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-black" />
                <h3 className="font-black text-base text-black">Create Personal Reading Goal</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Goal Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026 Architecture Reading Target"
                  value={goalName}
                  onChange={e => setGoalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Goal Type
                  </label>
                  <select
                    value={goalType}
                    onChange={e => setGoalType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                  >
                    <option value="books_per_month">Books per Month</option>
                    <option value="books_per_year">Books per Year</option>
                    <option value="pages_per_month">Pages per Month</option>
                    <option value="minutes_per_day">Minutes per Day</option>
                    <option value="hours_per_week">Hours per Week</option>
                    <option value="category_completion">Category Completion</option>
                    <option value="author_completion">Author Completion</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Target Value
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={target}
                    onChange={e => setTarget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="goal-reminder"
                  checked={hasReminder}
                  onChange={e => setHasReminder(e.target.checked)}
                  className="rounded border-black text-black focus:ring-black cursor-pointer"
                />
                <label htmlFor="goal-reminder" className="text-xs font-bold text-black cursor-pointer">
                  Send weekly progress reminder and summary
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border-2 border-black"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
