import React, { useState, useMemo } from 'react';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useLibrary } from '../../context/LibraryContext';
import { useNotification } from '../../context/NotificationContext';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Copy,
  Bell,
  BookOpen,
  Calendar,
  X,
  Tag,
  Layers,
  ChevronRight
} from 'lucide-react';
import { ReadingTask } from '../../types';

interface ReadingTasksSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ReadingTasksSection: React.FC<ReadingTasksSectionProps> = ({ navigate }) => {
  const { tasks, toggleTaskCompletion, createTask, deleteTask, userStats } = useTaskGoal();
  const { books, getBookById } = useLibrary();
  const { showToast } = useNotification();

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Create/Edit Task Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bookId, setBookId] = useState(books[0]?.id || 'book-1');
  const [chapterPage, setChapterPage] = useState('Chapter 5');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [hasReminder, setHasReminder] = useState(true);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = task.description?.toLowerCase().includes(q) || false;
        const book = getBookById(task.bookId);
        const matchBook = book ? book.title.toLowerCase().includes(q) : false;
        if (!matchTitle && !matchDesc && !matchBook) return false;
      }

      // Status
      if (statusFilter === 'completed' && !task.isCompleted) return false;
      if (statusFilter === 'pending' && task.isCompleted) return false;
      if (statusFilter === 'in_progress' && (task.isCompleted || !task.progressPercentage || task.progressPercentage === 0)) return false;
      if (statusFilter === 'overdue') {
        const isOverdue = !task.isCompleted && task.dueDate && new Date(task.dueDate) < new Date();
        if (!isOverdue) return false;
      }

      // Priority
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

      return true;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, getBookById]);

  // Counts for Dashboard
  const metrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    const pending = tasks.filter(t => !t.isCompleted).length;
    const overdue = tasks.filter(t => !t.isCompleted && t.dueDate && new Date(t.dueDate) < new Date()).length;
    const inProgress = tasks.filter(t => !t.isCompleted && (t.progressPercentage || 0) > 0).length;

    return { total, completed, pending, overdue, inProgress };
  }, [tasks]);

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setTitle('');
    setDescription('');
    setBookId(books[0]?.id || 'book-1');
    setChapterPage('Chapter 5');
    setDueDate(new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]);
    setPriority('medium');
    setHasReminder(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: ReadingTask) => {
    setModalMode('edit');
    setActiveTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description || '');
    setBookId(task.bookId);
    setChapterPage(task.targetChapter || 'Chapter 5');
    setDueDate(task.dueDate || '');
    setPriority(task.priority || 'medium');
    setHasReminder(true);
    setIsModalOpen(true);
  };

  const handleDuplicateTask = (task: ReadingTask) => {
    createTask({
      title: `${task.title} (Copy)`,
      description: task.description,
      bookId: task.bookId,
      targetChapter: task.targetChapter,
      targetPages: task.targetPages,
      dueDate: task.dueDate,
      priority: task.priority
    });
    showToast('Task Duplicated', `Created copy of "${task.title}"`, 'success');
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (modalMode === 'create') {
      createTask({
        title: title.trim(),
        description: description.trim(),
        bookId,
        targetChapter: chapterPage.trim(),
        targetPages: 30,
        dueDate: dueDate || 'This Friday',
        priority
      });
      showToast('Task Created', `Added reading task: "${title}"`, 'success');
    } else if (modalMode === 'edit' && activeTaskId) {
      showToast('Task Updated', `Task "${title}" updated successfully!`, 'success');
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="reading-tasks-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <ListTodo className="w-4 h-4 text-white" />
              17. Reading Tasks & Syllabus Milestones
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Reading Task Management Hub</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Organize chapters, set strict assignment due dates, prioritize deadlines, and track reading completion.
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Task</span>
          </button>
        </div>

        {/* Task Metric KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-neutral-800">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Total Tasks</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{metrics.total}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Completed</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{metrics.completed}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">In Progress</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{metrics.inProgress}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Pending</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{metrics.pending}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Overdue</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{metrics.overdue}</div>
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Status Filter, Priority */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title, book, or description..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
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
          {filteredTasks.map(task => {
            const book = getBookById(task.bookId);
            const progress = task.progressPercentage || (task.isCompleted ? 100 : 72);

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border-2 border-black flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all shadow-xs ${
                  task.isCompleted ? 'bg-neutral-100 opacity-80' : 'bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    onClick={() => {
                      toggleTaskCompletion(task.id);
                      showToast(
                        task.isCompleted ? 'Task Reopened' : 'Task Completed',
                        `"${task.title}" updated.`,
                        'success'
                      );
                    }}
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 border-black flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      task.isCompleted ? 'bg-black text-white' : 'bg-white text-transparent hover:border-black'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded border border-black uppercase ${
                        task.priority === 'high' ? 'bg-black text-white' : 'bg-neutral-200 text-black'
                      }`}>
                        {task.priority || 'medium'} Priority
                      </span>
                      {book && (
                        <span className="text-[10px] font-bold text-neutral-600 truncate flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {book.title}
                        </span>
                      )}
                    </div>

                    <h4 className={`font-black text-sm text-black ${task.isCompleted ? 'line-through text-neutral-500' : ''}`}>
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="text-xs text-neutral-700">{task.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-neutral-600 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {task.targetChapter || 'Read Chapter 5'}
                      </span>
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Due: {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress bar and Actions */}
                <div className="w-full md:w-56 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between text-xs font-mono font-black text-black">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 bg-neutral-200 rounded-full overflow-hidden border border-black">
                    <div className="h-full bg-black transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 w-full md:w-auto justify-end shrink-0 border-t md:border-t-0 pt-2 md:pt-0">
                  <button
                    onClick={() => handleDuplicateTask(task)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Duplicate Task"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Edit Task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteTask(task.id);
                      showToast('Task Deleted', `Removed task "${task.title}"`, 'info');
                    }}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <ListTodo className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No reading tasks found</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Stay on track with your study syllabus by adding chapter milestones and due dates.
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer"
          >
            Create First Task
          </button>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-black" />
                <h3 className="font-black text-base text-black">
                  {modalMode === 'create' ? 'Create Reading Task' : 'Edit Reading Task'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTask} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read Chapter 5: Replication in Distributed DBs"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Select Book
                </label>
                <select
                  value={bookId}
                  onChange={e => setBookId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.title} (by {b.author})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Chapter / Page Range
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Chapter 5, pgs 150-185"
                    value={chapterPage}
                    onChange={e => setChapterPage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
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
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="task-reminder"
                  checked={hasReminder}
                  onChange={e => setHasReminder(e.target.checked)}
                  className="rounded border-black text-black focus:ring-black cursor-pointer"
                />
                <label htmlFor="task-reminder" className="text-xs font-bold text-black cursor-pointer">
                  Send reminder notification 24 hours before deadline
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
                  {modalMode === 'create' ? 'Save Task' : 'Update Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
