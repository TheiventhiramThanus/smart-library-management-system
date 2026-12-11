import React, { useState } from 'react';
import { useTaskGoal } from '../context/TaskGoalContext';
import { useLibrary } from '../context/LibraryContext';
import { useNotification } from '../context/NotificationContext';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Target,
  Flame,
  Layers,
  BookOpen,
  Filter,
  Check,
  AlertCircle,
  Sparkles,
  ChevronRight,
  TrendingUp,
  X
} from 'lucide-react';
import { ReadingGoal, ReadingTask } from '../types';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';

interface ReadingTasksGoalsPageProps {
  navigate: (route: string, param?: string) => void;
}

export const ReadingTasksGoalsPage: React.FC<ReadingTasksGoalsPageProps> = ({ navigate }) => {
  const {
    tasks,
    goals,
    userStats,
    addTask,
    toggleTaskCompletion,
    deleteTask,
    addGoal,
    updateGoalProgress,
    deleteGoal
  } = useTaskGoal();

  const { myLibrary, books } = useLibrary();
  const { showToast } = useNotification();

  const [activeSection, setActiveSection] = useState<'tasks' | 'goals'>('tasks');

  // Task Filter State
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Modal States
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);

  // New Task Form
  const [taskBookId, setTaskBookId] = useState(books[0]?.id || '');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('2026-08-25');
  const [taskTargetPages, setTaskTargetPages] = useState<number>(40);
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskNotes, setTaskNotes] = useState('');

  // New Goal Form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalPeriod, setGoalPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [goalMetric, setGoalMetric] = useState<'pages' | 'books' | 'minutes'>('pages');
  const [goalTargetValue, setGoalTargetValue] = useState<number>(200);

  // Filtered Tasks
  const filteredTasks = tasks.filter(t => {
    if (taskFilter === 'pending' && t.isCompleted) return false;
    if (taskFilter === 'completed' && !t.isCompleted) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    return true;
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const book = books.find(b => b.id === taskBookId) || books[0];

    addTask({
      bookId: book.id,
      bookTitle: book.title,
      title: taskTitle.trim(),
      dueDate: taskDueDate,
      targetPages: taskTargetPages,
      completedPages: 0,
      priority: taskPriority,
      notes: taskNotes
    });

    showToast('Task Created', `New reading milestone added for "${book.title}".`, 'success');
    setTaskTitle('');
    setTaskNotes('');
    setShowAddTaskModal(false);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    addGoal({
      title: goalTitle.trim(),
      targetValue: Number(goalTargetValue),
      currentValue: 0,
      metric: goalMetric,
      period: goalPeriod,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '2026-12-31'
    });

    showToast('Goal Established', `Target "${goalTitle}" is now active!`, 'success');
    setGoalTitle('');
    setShowAddGoalModal(false);
  };

  const completedTasksCount = tasks.filter(t => t.isCompleted).length;

  return (
    <DashboardWrapper currentView="tasks-goals" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Target className="w-3.5 h-3.5" />
              Scholastic Habit Mastery
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Reading Tasks & Goals
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Set assignments, track syllabus deadlines, and sustain your daily reading streaks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeSection === 'tasks' ? (
              <button
                onClick={() => setShowAddTaskModal(true)}
                className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Reading Task
              </button>
            ) : (
              <button
                onClick={() => setShowAddGoalModal(true)}
                className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Set Reading Target
              </button>
            )}
          </div>
        </div>

        {/* Stats Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Active Tasks</span>
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {tasks.length - completedTasksCount}
            </div>
            <p className="text-[11px] text-black font-medium">{completedTasksCount} completed</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Active Goals</span>
              <Target className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {goals.length}
            </div>
            <p className="text-[11px] text-black font-bold">Daily & Weekly</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Reading Streak</span>
              <Flame className="w-4 h-4 fill-black" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {userStats?.currentStreak ?? 14} Days
            </div>
            <p className="text-[11px] text-black font-medium">Personal record: 21d</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Total Read</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {userStats?.pagesReadThisMonth ?? 340} p
            </div>
            <p className="text-[11px] text-black font-bold">This month</p>
          </div>
        </div>

        {/* Main Switcher: Tasks vs Goals */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveSection('tasks')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all border-2 border-black cursor-pointer ${
              activeSection === 'tasks'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Reading Tasks & Milestones ({tasks.length})
          </button>

          <button
            onClick={() => setActiveSection('goals')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all border-2 border-black cursor-pointer ${
              activeSection === 'goals'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Target className="w-4 h-4" />
            Habit Goals & Targets ({goals.length})
          </button>
        </div>

        {/* SECTION 1: TASKS */}
        {activeSection === 'tasks' && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white border-2 border-black text-xs font-black">
              <div className="flex items-center gap-2">
                <span className="text-black uppercase tracking-wider">Status:</span>
                <button
                  onClick={() => setTaskFilter('all')}
                  className={`px-3 py-1.5 rounded-xl border-2 border-black transition-colors cursor-pointer ${
                    taskFilter === 'all' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  All ({tasks.length})
                </button>
                <button
                  onClick={() => setTaskFilter('pending')}
                  className={`px-3 py-1.5 rounded-xl border-2 border-black transition-colors cursor-pointer ${
                    taskFilter === 'pending' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  In Progress ({tasks.length - completedTasksCount})
                </button>
                <button
                  onClick={() => setTaskFilter('completed')}
                  className={`px-3 py-1.5 rounded-xl border-2 border-black transition-colors cursor-pointer ${
                    taskFilter === 'completed' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  Completed ({completedTasksCount})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-black uppercase tracking-wider">Priority:</span>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white border-2 border-black font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>
            </div>

            {/* Tasks List */}
            {filteredTasks.length > 0 ? (
              <div className="space-y-3">
                {filteredTasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-5 rounded-3xl border-2 border-black transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      task.isCompleted
                        ? 'bg-slate-50 opacity-80'
                        : 'bg-white shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        onClick={() => toggleTaskCompletion(task.id)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all mt-0.5 shrink-0 border-2 border-black cursor-pointer ${
                          task.isCompleted
                            ? 'bg-black text-white'
                            : 'bg-white hover:bg-slate-100 text-transparent'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-sm sm:text-base font-black ${
                            task.isCompleted ? 'line-through text-black/50' : 'text-black'
                          }`}>
                            {task.title}
                          </span>

                          <span className={`text-[10px] font-black px-2 py-0.5 rounded border-2 border-black uppercase ${
                            task.priority === 'high'
                              ? 'bg-black text-white'
                              : task.priority === 'medium'
                              ? 'bg-white text-black'
                              : 'bg-slate-100 text-black'
                          }`}>
                            {task.priority} priority
                          </span>
                        </div>

                        <p className="text-xs text-black font-bold">
                          Volume: <span className="underline">{task.bookTitle}</span> • Due: {task.dueDate}
                        </p>

                        {task.notes && (
                          <p className="text-xs text-black/80 font-medium pt-0.5">{task.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      <span className="text-xs font-mono font-black text-black px-2.5 py-1 rounded-xl border-2 border-black bg-slate-50">
                        Target: {task.targetPages} p
                      </span>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 rounded-xl border-2 border-black text-black hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 rounded-3xl bg-white border-2 border-black text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-black mx-auto" />
                <h3 className="text-lg font-black text-black">No reading tasks found</h3>
                <p className="text-xs text-black font-medium max-w-sm mx-auto">
                  You have cleared all reading assignments matching this filter criteria.
                </p>
                <button
                  onClick={() => setShowAddTaskModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black border-2 border-black hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Create New Task
                </button>
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: GOALS */}
        {activeSection === 'goals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map(goal => {
              const progressPct = Math.min(Math.round((goal.currentValue / goal.targetValue) * 100), 100);

              return (
                <div
                  key={goal.id}
                  className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm flex flex-col justify-between space-y-6 hover:shadow-md transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-black text-white">
                          {goal.period} target
                        </span>
                        <h3 className="font-black text-base sm:text-lg text-black">{goal.title}</h3>
                      </div>

                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1.5 rounded-lg border border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Target Numbers & Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-black text-black">
                        <span>
                          {goal.currentValue} / {goal.targetValue} {goal.metric}
                        </span>
                        <span className="font-mono text-sm">{progressPct}%</span>
                      </div>

                      <div className="h-3 bg-white border-2 border-black rounded-full overflow-hidden">
                        <div
                          className="h-full bg-black rounded-full transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Increment Controls */}
                  <div className="pt-4 border-t-2 border-black flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase text-black">Log Progress:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateGoalProgress(goal.id, goal.currentValue + 5)}
                        className="px-2.5 py-1 rounded-lg border-2 border-black text-xs font-black bg-white hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => updateGoalProgress(goal.id, goal.currentValue + 15)}
                        className="px-2.5 py-1 rounded-lg border-2 border-black text-xs font-black bg-white hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        +15
                      </button>
                      <button
                        onClick={() => updateGoalProgress(goal.id, goal.currentValue + 30)}
                        className="px-2.5 py-1 rounded-lg border-2 border-black text-xs font-black bg-black text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        +30
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL 1: ADD TASK */}
        {showAddTaskModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-black">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <h4 className="text-xl font-black">Create Reading Task</h4>
                </div>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 text-xs font-bold">
                <div className="space-y-1">
                  <label className="block text-black font-black">Book from Library</label>
                  <select
                    value={taskBookId}
                    onChange={(e) => setTaskBookId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    {books.map(b => (
                      <option key={b.id} value={b.id}>{b.title} ({b.author})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Task Title / Assignment</label>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. Read Chapters 4-6 on Distributed Consensus"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-black font-black">Target Pages</label>
                    <input
                      type="number"
                      value={taskTargetPages}
                      onChange={(e) => setTaskTargetPages(Number(e.target.value))}
                      min={1}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-black font-black">Due Date</label>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Notes (Optional)</label>
                  <textarea
                    value={taskNotes}
                    onChange={(e) => setTaskNotes(e.target.value)}
                    rows={2}
                    placeholder="Add reminders, syllabus guidelines, or study questions..."
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => setShowAddTaskModal(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Task</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: ADD GOAL */}
        {showAddGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-black">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <h4 className="text-xl font-black">Establish Habit Goal</h4>
                </div>
              </div>

              <form onSubmit={handleCreateGoal} className="space-y-4 text-xs font-bold">
                <div className="space-y-1">
                  <label className="block text-black font-black">Goal Title</label>
                  <input
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="e.g. Read 150 Pages of CS Literature"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-black font-black">Time Period</label>
                    <select
                      value={goalPeriod}
                      onChange={(e) => setGoalPeriod(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="daily">Daily Target</option>
                      <option value="weekly">Weekly Target</option>
                      <option value="monthly">Monthly Target</option>
                      <option value="yearly">Yearly Milestone</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-black font-black">Metric</label>
                    <select
                      value={goalMetric}
                      onChange={(e) => setGoalMetric(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="pages">Pages Read</option>
                      <option value="minutes">Minutes Spent</option>
                      <option value="books">Books Completed</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Target Quantity</label>
                  <input
                    type="number"
                    value={goalTargetValue}
                    onChange={(e) => setGoalTargetValue(Number(e.target.value))}
                    min={1}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => setShowAddGoalModal(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Target className="w-4 h-4" />
                    <span>Set Target</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
};
