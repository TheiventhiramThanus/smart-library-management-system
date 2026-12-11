import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useTaskGoal } from '../context/TaskGoalContext';
import { useReader } from '../context/ReaderContext';
import {
  BookOpen,
  Flame,
  Clock,
  Award,
  CheckCircle2,
  Bookmark,
  Sparkles,
  TrendingUp,
  Calendar,
  ArrowRight,
  Play,
  Layers,
  ChevronRight,
  ListTodo,
  Search,
  Plus,
  Compass,
  Star,
  Check,
  Zap,
  Target,
  FileText,
  MessageSquare,
  Trophy,
  History,
  Tag,
  ArrowUpRight,
  BookMarked,
  Timer,
  BarChart3,
  X
} from 'lucide-react';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';
import { Book, ReadingTask, ReadingGoal, Review } from '../types';

// Dashboard Sections 12-28
import { MyLibrarySection } from '../components/dashboard/MyLibrarySection';
import { DiscoverSection } from '../components/dashboard/DiscoverSection';
import { AIRecommendationsSection } from '../components/dashboard/AIRecommendationsSection';
import { SmartSearchSection } from '../components/dashboard/SmartSearchSection';
import { ReaderLauncherSection } from '../components/dashboard/ReaderLauncherSection';
import { ReadingTasksSection } from '../components/dashboard/ReadingTasksSection';
import { GoalsSection } from '../components/dashboard/GoalsSection';
import { ProgressAnalyticsSection } from '../components/dashboard/ProgressAnalyticsSection';
import { ReadingCalendarSection } from '../components/dashboard/ReadingCalendarSection';
import { ReadingHistorySection } from '../components/dashboard/ReadingHistorySection';
import { FavoritesSection } from '../components/dashboard/FavoritesSection';
import { WishlistSection } from '../components/dashboard/WishlistSection';
import { ReviewsSection } from '../components/dashboard/ReviewsSection';
import { AchievementsSection } from '../components/dashboard/AchievementsSection';
import { NotificationsSection } from '../components/dashboard/NotificationsSection';
import { UserProfileSection } from '../components/dashboard/UserProfileSection';
import { AppSettingsSection } from '../components/dashboard/AppSettingsSection';

interface UserDashboardPageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({ navigate, onOpenAISearch }) => {
  const { currentUser } = useAuth();
  const {
    myLibrary,
    getAIRecommendations,
    books,
    getBookById,
    reviews,
    updateShelf,
    addToLibrary,
    activityLogs
  } = useLibrary();
  const {
    tasks,
    goals,
    achievements,
    userStats,
    toggleTaskCompletion,
    createTask,
    createGoal,
    updateGoalProgress,
    logReadingSession,
    triggerCelebration
  } = useTaskGoal();
  const { openReader } = useReader();

  // Active Section for Dashboard Navigation (Sections 11 to 28)
  const [activeSection, setActiveSection] = useState<
    | 'overview'
    | 'my-library'
    | 'discover'
    | 'ai-recommendations'
    | 'smart-search'
    | 'reader'
    | 'tasks'
    | 'goals'
    | 'progress'
    | 'calendar'
    | 'history'
    | 'favorites'
    | 'wishlist'
    | 'reviews'
    | 'achievements'
    | 'notifications'
    | 'profile'
    | 'settings'
  >('overview');

  // State for AI Recommendations Tab
  const [aiTab, setAiTab] = useState<'recommended' | 'because' | 'trending' | 'new'>('recommended');

  // State for Tasks & Goals Tab
  const [taskGoalTab, setTaskGoalTab] = useState<'tasks' | 'deadlines' | 'goals'>('tasks');

  // State for Activity Tab
  const [activityTab, setActivityTab] = useState<'completed' | 'reviews' | 'achievements'>('completed');

  // Modals state
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isCreateGoalModalOpen, setIsCreateGoalModalOpen] = useState(false);
  const [isLogSessionModalOpen, setIsLogSessionModalOpen] = useState(false);

  // Form states for creating task
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskBookId, setNewTaskBookId] = useState(books[0]?.id || 'book-1');
  const [newTaskTargetPages, setNewTaskTargetPages] = useState('30');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Form states for creating goal
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalPeriod, setNewGoalPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [newGoalMetric, setNewGoalMetric] = useState<'books' | 'pages' | 'minutes' | 'categories'>('pages');
  const [newGoalTarget, setNewGoalTarget] = useState('100');
  const [newGoalDeadline, setNewGoalDeadline] = useState('This Sunday');

  // Form states for logging reading session
  const [logMinutes, setLogMinutes] = useState('20');
  const [logPages, setLogPages] = useState('15');

  // Derived metrics
  const currentlyReadingItems = useMemo(() => {
    return myLibrary.filter(item => item.shelf === 'reading' || (item.progress && item.progress.percentage > 0 && item.progress.percentage < 100));
  }, [myLibrary]);

  const completedBooksItems = useMemo(() => {
    return myLibrary.filter(item => item.shelf === 'completed' || (item.progress && item.progress.percentage === 100));
  }, [myLibrary]);

  const pendingTasks = useMemo(() => {
    return tasks.filter(t => !t.isCompleted && t.status !== 'completed');
  }, [tasks]);

  const activeGoals = useMemo(() => {
    return goals.filter(g => !g.completed);
  }, [goals]);

  const earnedBadges = useMemo(() => {
    return achievements.filter(a => a.isEarned || a.unlockedAt);
  }, [achievements]);

  // AI recommendations list
  const allAIRecommendations = useMemo(() => {
    return getAIRecommendations();
  }, [getAIRecommendations]);

  // Recommendations for "Because You Read"
  const activeBookTitle = currentlyReadingItems[0]
    ? getBookById(currentlyReadingItems[0].bookId)?.title || 'Designing Data-Intensive Applications'
    : 'Designing Data-Intensive Applications';

  const becauseYouReadBooks = useMemo(() => {
    return allAIRecommendations.slice(0, 3).map(rec => ({
      ...rec,
      basedOnBookTitle: activeBookTitle,
      reasonTag: `Because you read ${activeBookTitle.slice(0, 22)}...`
    }));
  }, [allAIRecommendations, activeBookTitle]);

  // Trending recommendations
  const trendingBooks = useMemo(() => {
    return (books || [])
      .filter(b => b.isTrending || (b.rating || 0) >= 4.8)
      .slice(0, 3)
      .map(b => ({
        book: b,
        matchScore: Math.floor(Math.random() * 8) + 91,
        reasonTag: 'Trending in CS & Research',
        explanation: `Top-rated title with high citation volume and active study discussions in your department.`,
        matchedInterests: (b.tags || []).slice(0, 2)
      }));
  }, [books]);

  // New recommendations
  const newArrivalRecommendations = useMemo(() => {
    return (books || [])
      .filter(b => b.isNewArrival || (b.publishYear || 0) >= 2023)
      .slice(0, 3)
      .map(b => ({
        book: b,
        matchScore: Math.floor(Math.random() * 10) + 88,
        reasonTag: 'Newly Cataloged Volume',
        explanation: `Recently added to the university repository matching your research interests in ${currentUser?.department || 'your field'}.`,
        matchedInterests: (b.tags || []).slice(0, 2)
      }));
  }, [books, currentUser?.department]);

  // Today's reading stats calculation
  const dailyTargetMinutes = currentUser.preferences?.dailyGoalMinutes || 45;
  const todayLoggedMinutes = 35;
  const dailyTargetPages = 30;
  const todayLoggedPages = 24;
  const todayProgressPct = Math.min(100, Math.round((todayLoggedMinutes / dailyTargetMinutes) * 100));

  // Quick session logger
  const handleQuickLogSession = (mins: number, pgs: number) => {
    logReadingSession(mins, pgs);
    triggerCelebration();
  };

  const handleCustomLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(logMinutes, 10) || 15;
    const pgs = parseInt(logPages, 10) || 10;
    logReadingSession(mins, pgs);
    setIsLogSessionModalOpen(false);
    triggerCelebration();
  };

  // Create Task Handler
  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const selectedBook = getBookById(newTaskBookId);
    createTask({
      title: newTaskTitle.trim(),
      description: `Reading assignment for ${selectedBook?.title || 'Coursework'}`,
      bookId: newTaskBookId,
      bookTitle: selectedBook?.title || 'Academic Reading',
      bookCover: selectedBook?.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: newTaskDueDate || 'Next Week',
      targetPages: parseInt(newTaskTargetPages, 10) || 25,
      completedPages: 0,
      priority: newTaskPriority,
      status: 'in_progress',
      isCompleted: false,
      reminderEnabled: true
    });
    setNewTaskTitle('');
    setIsCreateTaskModalOpen(false);
    triggerCelebration();
  };

  // Create Goal Handler
  const handleCreateGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    createGoal({
      title: newGoalTitle.trim(),
      period: newGoalPeriod,
      metric: newGoalMetric,
      targetValue: parseInt(newGoalTarget, 10) || 50,
      currentValue: 0,
      deadline: newGoalDeadline || 'End of Month',
      streakDays: 1,
      completed: false
    });
    setNewGoalTitle('');
    setIsCreateGoalModalOpen(false);
    triggerCelebration();
  };

  // Format last accessed time helper
  const formatLastAccessed = (dateStr?: string, index: number = 0) => {
    if (index === 0) return 'Today, 10:30 AM';
    if (index === 1) return 'Yesterday, 6:15 PM';
    if (dateStr) {
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? '2 days ago' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return '3 days ago';
  };

  return (
    <DashboardWrapper currentView="dashboard" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black pb-12" id="user-dashboard-container">
        
        {/* ========================================================================= */}
        {/* 1. WELCOME HEADER & PROFILE STRIP */}
        {/* ========================================================================= */}
        <div className="bg-black rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border-2 border-black" id="dashboard-header-card">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'}
                alt={currentUser.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-white/10 shadow-lg border-2 border-white"
                id="user-profile-avatar"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Welcome back, {currentUser.name}!
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-black text-[10px] font-mono font-black border border-white">
                    {currentUser.membershipId}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-300">
                  Academic Scholar • <strong className="text-white">{currentUser.department || 'Computer Science'}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 pt-1">
                  <span className="flex items-center gap-1.5 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-700">
                    <Flame className="w-4 h-4 text-white" />
                    <strong className="text-white">{userStats?.currentStreakDays ?? 14} Day</strong> Streak
                  </span>
                  <span className="flex items-center gap-1.5 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-700">
                    <Award className="w-4 h-4 text-white" />
                    <strong className="text-white">{userStats?.totalPoints ?? 2450}</strong> Scholastic Points
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions & AI Search trigger */}
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              <button
                onClick={onOpenAISearch}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-black text-xs transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer border border-white"
                id="header-ai-search-btn"
              >
                <Sparkles className="w-4 h-4 text-black" />
                <span>Ask AI & Search</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-neutral-100 rounded border border-neutral-400">⌘K</kbd>
              </button>

              <button
                onClick={() => navigate('my-library')}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 font-black text-xs transition-colors flex items-center justify-center gap-2 border border-neutral-700 cursor-pointer"
                id="header-bookshelf-btn"
              >
                <BookMarked className="w-4 h-4 text-white" />
                <span>My Library ({myLibrary.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* DASHBOARD MODULE SELECTOR (SECTIONS 11-28) */}
        {/* ========================================================================= */}
        <div className="p-3 sm:p-4 rounded-3xl bg-neutral-900 border-2 border-black text-white space-y-3" id="dashboard-sections-hub">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-white" />
              <span className="text-xs font-black uppercase tracking-wider text-neutral-300">
                User Dashboard Hub (Sections 11 – 28)
              </span>
            </div>
            <span className="text-[11px] font-mono text-neutral-400">
              Active Module: <strong className="text-white uppercase">{activeSection.replace(/-/g, ' ')}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {[
              { id: 'overview', label: '11. 🏠 Overview' },
              { id: 'my-library', label: '12. 📚 My Library' },
              { id: 'discover', label: '13. 🔍 Discover' },
              { id: 'ai-recommendations', label: '14. 🤖 AI Recommendations' },
              { id: 'smart-search', label: '15. 🔎 Smart Search' },
              { id: 'reader', label: '16. 📖 Book Reader' },
              { id: 'tasks', label: '17. 📝 Reading Tasks' },
              { id: 'goals', label: '18. 🎯 Goals' },
              { id: 'progress', label: '19. 📊 Progress Analytics' },
              { id: 'calendar', label: '20. 📅 Reading Calendar' },
              { id: 'history', label: '21. 📜 Reading History' },
              { id: 'favorites', label: '22. ⭐ Favorites' },
              { id: 'wishlist', label: '23. 🎁 Wishlist' },
              { id: 'reviews', label: '24. ✍️ Reviews' },
              { id: 'achievements', label: '25. 🏆 Achievements' },
              { id: 'notifications', label: '26. 🔔 Notifications' },
              { id: 'profile', label: '27. 👤 Profile' },
              { id: 'settings', label: '28. ⚙️ Settings' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                  activeSection === tab.id
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-black text-neutral-300 border-neutral-800 hover:border-neutral-600 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CONDITIONAL SECTION RENDERING (12-28) OR OVERVIEW (11) */}
        {/* ========================================================================= */}
        {activeSection === 'my-library' && <MyLibrarySection navigate={navigate} />}
        {activeSection === 'discover' && <DiscoverSection navigate={navigate} />}
        {activeSection === 'ai-recommendations' && <AIRecommendationsSection navigate={navigate} />}
        {activeSection === 'smart-search' && <SmartSearchSection navigate={navigate} />}
        {activeSection === 'reader' && <ReaderLauncherSection navigate={navigate} />}
        {activeSection === 'tasks' && <ReadingTasksSection navigate={navigate} />}
        {activeSection === 'goals' && <GoalsSection navigate={navigate} />}
        {activeSection === 'progress' && <ProgressAnalyticsSection navigate={navigate} />}
        {activeSection === 'calendar' && <ReadingCalendarSection navigate={navigate} />}
        {activeSection === 'history' && <ReadingHistorySection navigate={navigate} />}
        {activeSection === 'favorites' && <FavoritesSection navigate={navigate} />}
        {activeSection === 'wishlist' && <WishlistSection navigate={navigate} />}
        {activeSection === 'reviews' && <ReviewsSection navigate={navigate} />}
        {activeSection === 'achievements' && <AchievementsSection navigate={navigate} />}
        {activeSection === 'notifications' && <NotificationsSection navigate={navigate} />}
        {activeSection === 'profile' && <UserProfileSection navigate={navigate} />}
        {activeSection === 'settings' && <AppSettingsSection navigate={navigate} />}

        {activeSection === 'overview' && (
          <>
        {/* ========================================================================= */}
        {/* QUICK ACTIONS BAR */}
        {/* ========================================================================= */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-3" id="quick-actions-panel">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
              <Zap className="w-4 h-4 text-black" />
              Quick Actions
            </h2>
            <span className="text-[11px] font-medium text-black">Instant academic shortcuts</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {/* Search Book */}
            <button
              onClick={onOpenAISearch}
              className="p-3 rounded-xl bg-white border-2 border-black hover:bg-neutral-100 transition-all flex items-center gap-2.5 text-left group cursor-pointer"
              id="quick-action-search"
            >
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Search className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-black truncate">Search Book</div>
                <div className="text-[10px] text-black font-medium truncate">Smart AI catalog</div>
              </div>
            </button>

            {/* Browse Library */}
            <button
              onClick={() => navigate('library')}
              className="p-3 rounded-xl bg-white border-2 border-black hover:bg-neutral-100 transition-all flex items-center gap-2.5 text-left group cursor-pointer"
              id="quick-action-browse"
            >
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Compass className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-black truncate">Browse Library</div>
                <div className="text-[10px] text-black font-medium truncate">Full catalog</div>
              </div>
            </button>

            {/* Start Reading */}
            <button
              onClick={() => {
                if (currentlyReadingItems.length > 0) {
                  const firstBook = getBookById(currentlyReadingItems[0].bookId);
                  if (firstBook) openReader(firstBook);
                  else navigate('my-library');
                } else {
                  navigate('library');
                }
              }}
              className="p-3 rounded-xl bg-white border-2 border-black hover:bg-neutral-100 transition-all flex items-center gap-2.5 text-left group cursor-pointer"
              id="quick-action-start-reading"
            >
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Play className="w-4 h-4 fill-white" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-black truncate">Start Reading</div>
                <div className="text-[10px] text-black font-medium truncate">Launch reader</div>
              </div>
            </button>

            {/* Create Task */}
            <button
              onClick={() => setIsCreateTaskModalOpen(true)}
              className="p-3 rounded-xl bg-white border-2 border-black hover:bg-neutral-100 transition-all flex items-center gap-2.5 text-left group cursor-pointer"
              id="quick-action-create-task"
            >
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Plus className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-black truncate">Create Task</div>
                <div className="text-[10px] text-black font-medium truncate">Track assignment</div>
              </div>
            </button>

            {/* Set Goal */}
            <button
              onClick={() => setIsCreateGoalModalOpen(true)}
              className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-white border-2 border-black hover:bg-neutral-100 transition-all flex items-center gap-2.5 text-left group cursor-pointer"
              id="quick-action-set-goal"
            >
              <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Target className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-black truncate">Set Goal</div>
                <div className="text-[10px] text-black font-medium truncate">Reading targets</div>
              </div>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. OVERVIEW CARDS (7 KEY METRICS) */}
        {/* ========================================================================= */}
        <div className="space-y-3" id="overview-cards-section">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-black" />
              Overview Metrics
            </h2>
            <button
              onClick={() => navigate('analytics')}
              className="text-xs font-bold text-black hover:underline flex items-center gap-1"
            >
              <span>Full Analytics</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {/* 1. Books Currently Reading */}
            <div
              onClick={() => navigate('my-library')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-currently-reading"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Reading</span>
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {currentlyReadingItems.length}
              </div>
              <p className="text-[10px] text-black font-medium truncate">In-progress</p>
            </div>

            {/* 2. Books Completed */}
            <div
              onClick={() => navigate('my-library')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-books-completed"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Completed</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {userStats?.totalBooksRead ?? completedBooksItems.length}
              </div>
              <p className="text-[10px] text-black font-medium truncate">+2 this month</p>
            </div>

            {/* 3. Reading Hours */}
            <div
              onClick={() => navigate('analytics')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-reading-hours"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Hours</span>
                <Clock className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {((userStats?.totalReadingMinutes ?? 510) / 60).toFixed(1)}h
              </div>
              <p className="text-[10px] text-black font-medium truncate">45m avg/session</p>
            </div>

            {/* 4. Pages Read */}
            <div
              onClick={() => navigate('analytics')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-pages-read"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Pages</span>
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {(userStats?.totalPagesRead ?? 1420).toLocaleString()}
              </div>
              <p className="text-[10px] text-black font-medium truncate">240 WPM pace</p>
            </div>

            {/* 5. Current Reading Streak */}
            <div
              onClick={() => navigate('analytics')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-reading-streak"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Streak</span>
                <Flame className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {userStats?.currentStreakDays ?? 14}d
              </div>
              <p className="text-[10px] text-black font-medium truncate">Best: 21 days</p>
            </div>

            {/* 6. Active Goals */}
            <div
              onClick={() => navigate('tasks-goals')}
              className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-active-goals"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Goals</span>
                <Target className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {activeGoals.length}
              </div>
              <p className="text-[10px] text-black font-medium truncate">Active targets</p>
            </div>

            {/* 7. Pending Tasks */}
            <div
              onClick={() => navigate('tasks-goals')}
              className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1 hover:bg-neutral-50 transition-colors cursor-pointer"
              id="overview-pending-tasks"
            >
              <div className="flex items-center justify-between text-black">
                <span className="text-[10px] font-black uppercase tracking-wider">Tasks</span>
                <ListTodo className="w-3.5 h-3.5" />
              </div>
              <div className="text-2xl font-black text-black">
                {pendingTasks.length}
              </div>
              <p className="text-[10px] text-black font-medium truncate">Pending items</p>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. MAIN DASHBOARD CONTENT GRID (2 COLUMNS) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN (8 cols): Continue Reading + AI Recommendations + Today's Reading */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* ------------------------------------------------------------------- */}
            {/* CONTINUE READING */}
            {/* ------------------------------------------------------------------- */}
            <div className="space-y-4" id="continue-reading-section">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-black flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-black" />
                    Continue Reading
                  </h2>
                  <p className="text-xs text-black font-medium">Pick up right where you left off</p>
                </div>
                <button
                  onClick={() => navigate('my-library')}
                  className="text-xs font-black text-black hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Shelf ({myLibrary.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {currentlyReadingItems.length > 0 ? (
                <div className="space-y-4">
                  {currentlyReadingItems.map((item, idx) => {
                    const book = getBookById(item.bookId);
                    if (!book) return null;
                    const page = item.progress?.currentPage || 1;
                    const totalPages = book.pages || item.progress?.totalPages || 300;
                    const percentage = item.progress?.percentage || Math.round((page / totalPages) * 100);
                    const lastAccessed = formatLastAccessed(item.progress?.lastReadAt, idx);

                    return (
                      <div
                        key={item.bookId || idx}
                        className="p-5 rounded-2xl bg-white border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-sm hover:bg-neutral-50 transition-all"
                        id={`continue-reading-card-${book.id}`}
                      >
                        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-16 h-24 object-cover rounded-xl shadow-md shrink-0 cursor-pointer border border-black hover:opacity-90 transition-opacity"
                            onClick={() => navigate('book', book.id)}
                          />
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black text-white">
                                {book.category}
                              </span>
                              <span className="text-[10px] font-bold text-black uppercase tracking-wider">
                                {book.format.toUpperCase()}
                              </span>
                              <span className="text-[10px] text-black font-medium">
                                • Last opened {lastAccessed}
                              </span>
                            </div>

                            <h3
                              onClick={() => navigate('book', book.id)}
                              className="font-black text-base text-black truncate cursor-pointer hover:underline"
                            >
                              {book.title}
                            </h3>
                            <p className="text-xs text-black font-medium">by {book.author}</p>

                            {/* Progress bar & Page counter */}
                            <div className="space-y-1 pt-1 max-w-md">
                              <div className="flex items-center justify-between text-xs font-mono font-black text-black">
                                <span>Page {page} of {totalPages}</span>
                                <span>{percentage}%</span>
                              </div>
                              <div className="h-2.5 bg-white rounded-full overflow-hidden border-2 border-black">
                                <div
                                  className="h-full bg-black rounded-full transition-all duration-500"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex sm:flex-col items-center sm:items-end gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black">
                          <button
                            onClick={() => openReader(book)}
                            className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-black text-white text-xs font-black flex items-center justify-center gap-2 shadow hover:bg-neutral-800 transition-all border-2 border-black cursor-pointer"
                            id={`btn-continue-reading-${book.id}`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Continue Reading</span>
                          </button>

                          <button
                            onClick={() => navigate('book', book.id)}
                            className="px-3 py-1.5 rounded-lg border border-black hover:bg-white text-[11px] font-bold text-black transition-colors"
                          >
                            Book Details
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
                  <BookOpen className="w-8 h-8 text-black mx-auto" />
                  <h4 className="text-sm font-black text-black">No active books in progress</h4>
                  <p className="text-xs text-black max-w-sm mx-auto">
                    Select a book from the catalog or your reading list to start your session.
                  </p>
                  <button
                    onClick={() => navigate('library')}
                    className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer"
                  >
                    Browse Catalog
                  </button>
                </div>
              )}
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* TODAY'S READING SECTION */}
            {/* ------------------------------------------------------------------- */}
            <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-5 shadow-sm" id="todays-reading-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-black flex items-center gap-2">
                    <Timer className="w-5 h-5 text-black" />
                    Today's Reading
                  </h2>
                  <p className="text-xs text-black font-medium">Daily Target: {dailyTargetMinutes} mins / {dailyTargetPages} pages</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuickLogSession(15, 10)}
                    className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-neutral-100 text-xs font-black text-black transition-colors cursor-pointer"
                    title="Log 15 minutes and 10 pages read"
                    id="quick-log-15m"
                  >
                    +15m Read
                  </button>
                  <button
                    onClick={() => setIsLogSessionModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors cursor-pointer border border-black"
                    id="open-custom-log-modal"
                  >
                    Log Custom Session
                  </button>
                </div>
              </div>

              {/* Progress visual strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                {/* 1. Daily Progress Bar & Percentage */}
                <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-2">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>Daily Progress</span>
                    <span className="font-mono">{todayProgressPct}%</span>
                  </div>
                  <div className="h-3 bg-white rounded-full overflow-hidden border-2 border-black">
                    <div
                      className="h-full bg-black rounded-full transition-all duration-500"
                      style={{ width: `${todayProgressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-black font-medium">
                    {todayProgressPct >= 100 ? '🎉 Daily goal completed!' : `${dailyTargetMinutes - todayLoggedMinutes} mins remaining`}
                  </p>
                </div>

                {/* 2. Reading Time */}
                <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-1">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>Reading Time</span>
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-2xl font-black text-black">
                    {todayLoggedMinutes} <span className="text-sm font-normal">/ {dailyTargetMinutes}m</span>
                  </div>
                  <p className="text-[11px] text-black font-medium">78% of daily commitment</p>
                </div>

                {/* 3. Pages Completed */}
                <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-1">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>Pages Completed</span>
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-2xl font-black text-black">
                    {todayLoggedPages} <span className="text-sm font-normal">/ {dailyTargetPages} pgs</span>
                  </div>
                  <p className="text-[11px] text-black font-medium">Logged across 2 sessions</p>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* AI RECOMMENDATIONS SECTION */}
            {/* ------------------------------------------------------------------- */}
            <div className="space-y-4" id="ai-recommendations-section">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-black flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-black" />
                    AI Recommendations
                  </h2>
                  <p className="text-xs text-black font-medium">Tailored scholastic pathways and reading insights</p>
                </div>
                <button
                  onClick={() => navigate('ai-recommendations')}
                  className="text-xs font-black text-black hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Explore AI Studio Pathways</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Category Tabs: Recommended For You | Because You Read | Trending For You | New Recommendations */}
              <div className="flex items-center gap-2 border-b-2 border-black pb-2 overflow-x-auto select-none">
                <button
                  onClick={() => setAiTab('recommended')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border-2 ${
                    aiTab === 'recommended'
                      ? 'bg-black text-white border-black shadow-sm'
                      : 'bg-white text-black border-transparent hover:border-black'
                  }`}
                  id="tab-ai-recommended"
                >
                  Recommended For You
                </button>
                <button
                  onClick={() => setAiTab('because')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border-2 ${
                    aiTab === 'because'
                      ? 'bg-black text-white border-black shadow-sm'
                      : 'bg-white text-black border-transparent hover:border-black'
                  }`}
                  id="tab-ai-because"
                >
                  Because You Read...
                </button>
                <button
                  onClick={() => setAiTab('trending')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border-2 ${
                    aiTab === 'trending'
                      ? 'bg-black text-white border-black shadow-sm'
                      : 'bg-white text-black border-transparent hover:border-black'
                  }`}
                  id="tab-ai-trending"
                >
                  Trending For You
                </button>
                <button
                  onClick={() => setAiTab('new')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border-2 ${
                    aiTab === 'new'
                      ? 'bg-black text-white border-black shadow-sm'
                      : 'bg-white text-black border-transparent hover:border-black'
                  }`}
                  id="tab-ai-new"
                >
                  New Recommendations
                </button>
              </div>

              {/* Tab Content Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(aiTab === 'recommended'
                  ? allAIRecommendations.slice(0, 3)
                  : aiTab === 'because'
                  ? becauseYouReadBooks
                  : aiTab === 'trending'
                  ? trendingBooks
                  : newArrivalRecommendations
                ).map(({ book, matchScore, reasonTag, explanation }, idx) => (
                  <div
                    key={book.id || idx}
                    className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-3 shadow-sm hover:bg-neutral-50 transition-all group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-black text-white truncate max-w-[160px]">
                          {reasonTag}
                        </span>
                        <span className="text-[10px] font-mono font-black text-black shrink-0">
                          {matchScore}% Match
                        </span>
                      </div>

                      <div className="flex gap-3">
                        <img
                          src={book.coverUrl}
                          alt={book.title}
                          className="w-14 h-20 object-cover rounded-xl shadow shrink-0 border border-black group-hover:scale-105 transition-transform cursor-pointer"
                          onClick={() => navigate('book', book.id)}
                        />
                        <div className="min-w-0 flex-1">
                          <h4
                            onClick={() => navigate('book', book.id)}
                            className="font-black text-xs text-black line-clamp-2 cursor-pointer hover:underline"
                          >
                            {book.title}
                          </h4>
                          <p className="text-[11px] text-black font-medium truncate mt-0.5">by {book.author}</p>
                          <div className="flex items-center gap-1 text-[10px] text-black font-black mt-1">
                            <Star className="w-3 h-3 fill-black text-black" />
                            <span>{book.rating}</span>
                            <span className="text-black font-normal">({book.reviewCount})</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-black font-medium line-clamp-2 italic">
                        "{explanation}"
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-black">
                      <button
                        onClick={() => openReader(book)}
                        className="flex-1 py-2 rounded-xl bg-black text-white text-[11px] font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1 cursor-pointer border border-black"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Read</span>
                      </button>
                      <button
                        onClick={() => addToLibrary(book.id, 'want_to_read')}
                        className="p-2 rounded-xl border border-black hover:bg-neutral-100 text-black text-[11px] font-black transition-colors"
                        title="Add to Want to Read"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* ACTIVITY SECTION (Recently Completed, Reviews, Achievements) */}
            {/* ------------------------------------------------------------------- */}
            <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-5 shadow-sm" id="activity-section">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-black flex items-center gap-2">
                    <History className="w-5 h-5 text-black" />
                    Scholar Activity & Milestones
                  </h2>
                  <p className="text-xs text-black font-medium">Your recent reading history, reviews, and unlocked honors</p>
                </div>

                {/* Sub-tabs */}
                <div className="flex items-center gap-1.5 border border-black p-1 rounded-xl bg-neutral-50">
                  <button
                    onClick={() => setActivityTab('completed')}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      activityTab === 'completed' ? 'bg-black text-white' : 'text-black hover:bg-white'
                    }`}
                  >
                    Completed Books
                  </button>
                  <button
                    onClick={() => setActivityTab('reviews')}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      activityTab === 'reviews' ? 'bg-black text-white' : 'text-black hover:bg-white'
                    }`}
                  >
                    Reviews
                  </button>
                  <button
                    onClick={() => setActivityTab('achievements')}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      activityTab === 'achievements' ? 'bg-black text-white' : 'text-black hover:bg-white'
                    }`}
                  >
                    Achievements
                  </button>
                </div>
              </div>

              {/* 1. Recently Completed Books */}
              {activityTab === 'completed' && (
                <div className="space-y-3">
                  {completedBooksItems.length > 0 ? (
                    completedBooksItems.map((item, idx) => {
                      const book = getBookById(item.bookId);
                      if (!book) return null;
                      return (
                        <div
                          key={item.bookId || idx}
                          className="p-3.5 rounded-2xl bg-white border-2 border-black flex items-center justify-between gap-4 hover:bg-neutral-50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="w-10 h-14 object-cover rounded-lg shadow shrink-0 border border-black cursor-pointer"
                              onClick={() => navigate('book', book.id)}
                            />
                            <div className="min-w-0">
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-black text-white">
                                {book.category}
                              </span>
                              <h4
                                onClick={() => navigate('book', book.id)}
                                className="font-black text-xs text-black truncate cursor-pointer hover:underline mt-0.5"
                              >
                                {book.title}
                              </h4>
                              <p className="text-[11px] text-black font-medium">by {book.author}</p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="inline-flex items-center gap-1 text-[11px] font-black text-black">
                              <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                              Finished
                            </span>
                            <p className="text-[10px] text-black font-medium mt-0.5">100% completed</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center border border-dashed border-black rounded-xl">
                      <p className="text-xs text-black font-medium">No completed books logged yet.</p>
                    </div>
                  )}
                </div>
              )}

              {/* 2. Reviews Submitted */}
              {activityTab === 'reviews' && (
                <div className="space-y-3">
                  {reviews.slice(0, 3).map(rev => {
                    const book = getBookById(rev.bookId);
                    return (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-2xl bg-white border-2 border-black space-y-1.5 hover:bg-neutral-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rev.rating ? 'fill-black text-black' : 'text-neutral-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-black text-xs text-black">{rev.title}</span>
                          </div>
                          <span className="text-[10px] text-black font-mono font-bold">{rev.createdAt}</span>
                        </div>

                        <p className="text-xs text-black line-clamp-2 font-medium">
                          "{rev.comment}"
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-black font-medium pt-1">
                          <span className="font-bold">Book: {book?.title || 'Academic Reading'}</span>
                          <span>👍 {rev.helpfulCount} helpful votes</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3. Achievements Unlocked */}
              {activityTab === 'achievements' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {achievements.slice(0, 3).map(ach => (
                    <div
                      key={ach.id}
                      className={`p-3.5 rounded-2xl border-2 border-black space-y-1.5 ${
                        ach.isEarned || ach.unlockedAt ? 'bg-white' : 'bg-neutral-100 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
                          <Trophy className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-mono font-black text-black">
                          +{ach.points} Pts
                        </span>
                      </div>
                      <h4 className="font-black text-xs text-black">{ach.title}</h4>
                      <p className="text-[10px] text-black font-medium line-clamp-2">{ach.description}</p>
                      <span className="inline-block text-[9px] font-black uppercase text-black">
                        {ach.unlockedAt ? `Unlocked ${ach.unlockedAt}` : 'In Progress'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN (4 cols): Tasks & Goals + Deadlines */}
          {/* ========================================================================= */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* ------------------------------------------------------------------- */}
            {/* TASKS & GOALS CARD */}
            {/* ------------------------------------------------------------------- */}
            <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-5 shadow-sm" id="tasks-goals-panel">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm text-black flex items-center gap-2">
                  <ListTodo className="w-4 h-4" />
                  Tasks & Goals
                </h3>
                <button
                  onClick={() => navigate('tasks-goals')}
                  className="text-[11px] font-black text-black hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>

              {/* Sub-tabs: Today's Tasks | Deadlines | Goal Progress */}
              <div className="flex items-center gap-1 border-b-2 border-black pb-2 select-none overflow-x-auto">
                <button
                  onClick={() => setTaskGoalTab('tasks')}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap ${
                    taskGoalTab === 'tasks' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
                  }`}
                  id="subtab-today-tasks"
                >
                  Today's Tasks ({pendingTasks.length})
                </button>
                <button
                  onClick={() => setTaskGoalTab('deadlines')}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap ${
                    taskGoalTab === 'deadlines' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
                  }`}
                  id="subtab-deadlines"
                >
                  Deadlines
                </button>
                <button
                  onClick={() => setTaskGoalTab('goals')}
                  className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap ${
                    taskGoalTab === 'goals' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
                  }`}
                  id="subtab-goals"
                >
                  Goals ({activeGoals.length})
                </button>
              </div>

              {/* Sub-tab 1: Today's Tasks */}
              {taskGoalTab === 'tasks' && (
                <div className="space-y-3">
                  {tasks.slice(0, 4).map(task => (
                    <div
                      key={task.id}
                      className={`p-3 rounded-2xl bg-white border-2 border-black flex items-start justify-between gap-3 text-xs transition-all ${
                        task.isCompleted ? 'opacity-60 bg-neutral-100' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.isCompleted}
                          onChange={() => toggleTaskCompletion(task.id)}
                          className="mt-0.5 accent-black rounded cursor-pointer shrink-0 w-4 h-4"
                          id={`task-check-${task.id}`}
                        />
                        <div className="min-w-0">
                          <h5 className={`font-black text-black truncate ${task.isCompleted ? 'line-through' : ''}`}>
                            {task.title}
                          </h5>
                          <p className="text-[11px] text-black font-medium truncate">{task.bookTitle}</p>
                          <span className="inline-block mt-1 text-[10px] text-black font-mono font-black">
                            Due: {task.dueDate} • {task.targetPages} pgs
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-black shrink-0 ${
                          task.priority === 'high'
                            ? 'bg-black text-white'
                            : 'bg-white border border-black'
                        }`}
                      >
                        {task.priority.toUpperCase()}
                      </span>
                    </div>
                  ))}

                  <button
                    onClick={() => setIsCreateTaskModalOpen(true)}
                    className="w-full py-2.5 rounded-xl border-2 border-black hover:bg-neutral-100 text-xs font-black text-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    id="btn-add-reading-task"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Reading Task</span>
                  </button>
                </div>
              )}

              {/* Sub-tab 2: Upcoming Deadlines */}
              {taskGoalTab === 'deadlines' && (
                <div className="space-y-3">
                  {tasks.map((task, idx) => (
                    <div
                      key={task.id}
                      className="p-3 rounded-2xl bg-white border-2 border-black flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-black shrink-0" />
                          <h5 className="font-black text-black truncate">{task.dueDate}</h5>
                        </div>
                        <p className="text-[11px] text-black font-medium truncate mt-0.5">{task.title}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-black text-white shrink-0">
                        {idx === 0 ? 'Due Soon' : 'On Track'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Sub-tab 3: Goal Progress */}
              {taskGoalTab === 'goals' && (
                <div className="space-y-3">
                  {goals.slice(0, 3).map(goal => {
                    const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                    return (
                      <div
                        key={goal.id}
                        className="p-3.5 rounded-2xl bg-white border-2 border-black space-y-2 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-black">
                            {goal.period} Goal
                          </span>
                          <span className="text-xs font-mono font-black text-black">{pct}%</span>
                        </div>

                        <h4 className="font-black text-xs text-black">{goal.title}</h4>

                        <div className="h-2 bg-white rounded-full overflow-hidden border-2 border-black">
                          <div
                            className="h-full bg-black rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[11px] text-black font-medium">
                          <span>{goal.currentValue} / {goal.targetValue} {goal.metric}</span>
                          <button
                            onClick={() => updateGoalProgress(goal.id, goal.metric === 'pages' ? 10 : 1)}
                            className="text-[10px] font-black hover:underline cursor-pointer"
                          >
                            +10 {goal.metric}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => setIsCreateGoalModalOpen(true)}
                    className="w-full py-2.5 rounded-xl border-2 border-black hover:bg-neutral-100 text-xs font-black text-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    id="btn-add-reading-goal"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Set New Goal</span>
                  </button>
                </div>
              )}
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* SCHOLASTIC STUDY COMMUNITY MINI-CARD */}
            {/* ------------------------------------------------------------------- */}
            <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-sm text-black flex items-center gap-2">
                  <Compass className="w-4 h-4" />
                  Study Circles & Loans
                </h4>
                <button
                  onClick={() => navigate('loans')}
                  className="text-[11px] font-black text-black hover:underline"
                >
                  View Loans
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border-2 border-black space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-black">Active Physical Loan</span>
                  <span className="px-1.5 py-0.5 rounded bg-black text-white text-[9px] font-black">2 Due Soon</span>
                </div>
                <p className="text-xs text-black font-medium">
                  "Designing Data-Intensive Applications" due on Oct 24, 2024.
                </p>
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-black font-medium">Fine accrued: $0.00</span>
                  <button
                    onClick={() => navigate('loans')}
                    className="font-black text-black underline"
                  >
                    Renew Book →
                  </button>
                </div>
              </div>

              <button
                onClick={() => navigate('study-groups')}
                className="w-full py-2 rounded-xl bg-black text-white text-xs font-black text-center border-2 border-black hover:bg-neutral-800 transition-colors block cursor-pointer"
              >
                Join Study Circle Discussion
              </button>
            </div>

          </div>
        </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* MODAL: CREATE TASK */}
        {/* ========================================================================= */}
        {isCreateTaskModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <ListTodo className="w-5 h-5 text-black" />
                  <h3 className="font-black text-base text-black">Create Reading Task</h3>
                </div>
                <button
                  onClick={() => setIsCreateTaskModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Task Title / Assignment
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Read Chapters 3-4 and take notes"
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Associated Book
                  </label>
                  <select
                    value={newTaskBookId}
                    onChange={e => setNewTaskBookId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  >
                    {books.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.title} — {b.author}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Target Pages
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newTaskTargetPages}
                      onChange={e => setNewTaskTargetPages(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Priority
                    </label>
                    <select
                      value={newTaskPriority}
                      onChange={e => setNewTaskPriority(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Due Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tomorrow, Friday, or Oct 25"
                    value={newTaskDueDate}
                    onChange={e => setNewTaskDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateTaskModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border-2 border-black"
                  >
                    Add Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL: SET GOAL */}
        {/* ========================================================================= */}
        {isCreateGoalModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-black" />
                  <h3 className="font-black text-base text-black">Set Reading Goal</h3>
                </div>
                <button
                  onClick={() => setIsCreateGoalModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateGoalSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-black uppercase mb-1">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Read 200 pages this week"
                    value={newGoalTitle}
                    onChange={e => setNewGoalTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Period
                    </label>
                    <select
                      value={newGoalPeriod}
                      onChange={e => setNewGoalPeriod(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Metric
                    </label>
                    <select
                      value={newGoalMetric}
                      onChange={e => setNewGoalMetric(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    >
                      <option value="pages">Pages</option>
                      <option value="minutes">Minutes</option>
                      <option value="books">Books</option>
                      <option value="categories">Disciplines</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Target Amount
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newGoalTarget}
                      onChange={e => setNewGoalTarget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Deadline
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. End of Month"
                      value={newGoalDeadline}
                      onChange={e => setNewGoalDeadline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateGoalModalOpen(false)}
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

        {/* ========================================================================= */}
        {/* MODAL: CUSTOM READING SESSION LOG */}
        {/* ========================================================================= */}
        {isLogSessionModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <Timer className="w-5 h-5 text-black" />
                  <h3 className="font-black text-base text-black">Log Reading Session</h3>
                </div>
                <button
                  onClick={() => setIsLogSessionModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCustomLogSubmit} className="space-y-4">
                <p className="text-xs text-black font-medium">
                  Record study time and page progress to boost your daily streak and earn scholastic honors points.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Minutes Read
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={logMinutes}
                      onChange={e => setLogMinutes(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-black uppercase mb-1">
                      Pages Read
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={logPages}
                      onChange={e => setLogPages(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLogSessionModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border-2 border-black"
                  >
                    Record Session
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
