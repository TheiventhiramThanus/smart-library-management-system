import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useLibrary } from '../../context/LibraryContext';
import {
  BarChart3,
  Flame,
  Clock,
  BookOpen,
  Calendar,
  Layers,
  Sparkles,
  TrendingUp,
  Zap,
  Award,
  ChevronRight,
  ShieldCheck,
  Star,
  Timer,
  CheckCircle2
} from 'lucide-react';

interface ProgressAnalyticsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ProgressAnalyticsSection: React.FC<ProgressAnalyticsSectionProps> = ({ navigate }) => {
  const { userStats } = useTaskGoal();
  const { myLibrary, books } = useLibrary();

  const [chartView, setChartView] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [distroView, setDistroView] = useState<'category' | 'author' | 'language' | 'difficulty'>('category');

  // Chart datasets
  const dailyData = [
    { label: '08:00', minutes: 15, pages: 12 },
    { label: '12:00', minutes: 25, pages: 20 },
    { label: '16:00', minutes: 10, pages: 8 },
    { label: '20:00', minutes: 45, pages: 38 },
    { label: '23:00', minutes: 20, pages: 16 }
  ];

  const weeklyData = [
    { label: 'Mon', minutes: 45, pages: 32 },
    { label: 'Tue', minutes: 60, pages: 48 },
    { label: 'Wed', minutes: 30, pages: 22 },
    { label: 'Thu', minutes: 75, pages: 64 },
    { label: 'Fri', minutes: 50, pages: 40 },
    { label: 'Sat', minutes: 90, pages: 85 },
    { label: 'Sun', minutes: 80, pages: 70 }
  ];

  const monthlyData = [
    { label: 'Week 1', minutes: 280, pages: 240 },
    { label: 'Week 2', minutes: 340, pages: 310 },
    { label: 'Week 3', minutes: 310, pages: 290 },
    { label: 'Week 4', minutes: 420, pages: 390 }
  ];

  const yearlyData = [
    { label: 'Jan', minutes: 1200, pages: 980 },
    { label: 'Feb', minutes: 1450, pages: 1220 },
    { label: 'Mar', minutes: 980, pages: 840 },
    { label: 'Apr', minutes: 1680, pages: 1430 },
    { label: 'May', minutes: 1320, pages: 1100 },
    { label: 'Jun', minutes: 1540, pages: 1300 },
    { label: 'Jul', minutes: 1720, pages: 1480 },
    { label: 'Aug', minutes: 1850, pages: 1590 }
  ];

  const currentChartData = chartView === 'daily'
    ? dailyData
    : chartView === 'weekly'
    ? weeklyData
    : chartView === 'monthly'
    ? monthlyData
    : yearlyData;

  // Distribution Datasets
  const categoryDistro = [
    { name: 'Computer Science', value: 42, color: '#000000' },
    { name: 'Artificial Intelligence', value: 28, color: '#27272a' },
    { name: 'Software Engineering', value: 18, color: '#52525b' },
    { name: 'Psychology', value: 8, color: '#71717a' },
    { name: 'Science', value: 4, color: '#a1a1aa' }
  ];

  const authorDistro = [
    { name: 'Martin Kleppmann', value: 35, color: '#000000' },
    { name: 'Robert C. Martin', value: 25, color: '#27272a' },
    { name: 'Alex Xu', value: 20, color: '#52525b' },
    { name: 'Stuart Russell', value: 12, color: '#71717a' },
    { name: 'Others', value: 8, color: '#a1a1aa' }
  ];

  const languageDistro = [
    { name: 'English', value: 85, color: '#000000' },
    { name: 'Spanish', value: 10, color: '#52525b' },
    { name: 'German', value: 5, color: '#a1a1aa' }
  ];

  const difficultyDistro = [
    { name: 'Intermediate', value: 50, color: '#000000' },
    { name: 'Advanced', value: 35, color: '#52525b' },
    { name: 'Beginner', value: 15, color: '#a1a1aa' }
  ];

  const currentDistroData = distroView === 'category'
    ? categoryDistro
    : distroView === 'author'
    ? authorDistro
    : distroView === 'language'
    ? languageDistro
    : difficultyDistro;

  // Progress Timeline
  const progressTimeline = [
    { month: 'January', pages: 980, pct: 60, bar: '███████' },
    { month: 'February', pages: 1220, pct: 75, bar: '█████████' },
    { month: 'March', pages: 840, pct: 45, bar: '█████' },
    { month: 'April', pages: 1430, pct: 90, bar: '███████████' }
  ];

  return (
    <div className="space-y-6" id="progress-analytics-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <BarChart3 className="w-4 h-4 text-white" />
              19. Detailed Reading Analytics & Velocity
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Reading Progress & Metrics</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Empirical telemetry analyzing reading speed, category breadth, retention habits, and streak metrics.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-700 rounded-2xl">
            {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(v => (
              <button
                key={v}
                onClick={() => setChartView(v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition-all cursor-pointer ${
                  chartView === v ? 'bg-white text-black' : 'text-neutral-300 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* 7 Key Overview Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-3 border-t border-neutral-800">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Total Books</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{myLibrary.length || 18}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Completed</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.booksCompleted || 12}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Pages Read</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.pagesRead || 3420}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Reading Time</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.readingHours || 48}h</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Avg Speed</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.averageWpm || 240} WPM</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Avg Rating</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">4.8 ★</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Current Streak</div>
            <div className="text-xl font-black text-white font-mono mt-0.5 flex items-center gap-1">
              <Flame className="w-4 h-4 text-white" />
              <span>{userStats.currentStreak || 14}d</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Activity Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black capitalize">{chartView} Reading Volume & Minutes</h3>
            </div>
            <span className="text-xs font-mono font-bold text-neutral-600">Recharts Active</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="label" stroke="#000" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                <YAxis stroke="#000" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#000', color: '#fff', borderRadius: '12px', border: '1px solid #000' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Bar dataKey="minutes" name="Minutes Read" fill="#000000" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pages" name="Pages Completed" fill="#71717a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reading Distribution Module */}
        <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black">Reading Distribution</h3>
            </div>
          </div>

          {/* Dimension Selector */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-neutral-100 border border-black">
            {(['category', 'author', 'language', 'difficulty'] as const).map(d => (
              <button
                key={d}
                onClick={() => setDistroView(d)}
                className={`py-1 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer truncate ${
                  distroView === d ? 'bg-black text-white' : 'text-black hover:bg-neutral-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentDistroData}
                  cx="50%"
                  cy="50%"
                  innerRadius={38}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {currentDistroData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#000" strokeWidth={1.5} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#000', color: '#fff', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-neutral-200">
            {currentDistroData.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-bold text-black">
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress Timeline & Deep Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Timeline */}
        <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black">Progress Timeline</h3>
            </div>
            <span className="text-xs font-mono font-bold text-neutral-600">2026 Academic Year</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {progressTimeline.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between font-bold text-black">
                  <span>{item.month}</span>
                  <span>{item.pages} Pages</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-4 bg-neutral-100 rounded-md overflow-hidden flex-1 border border-black p-0.5">
                    <div className="h-full bg-black rounded-xs" style={{ width: `${item.pct}%` }} />
                  </div>
                  <span className="text-[11px] text-neutral-600 font-bold w-20 text-right">{item.bar}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Insights */}
        <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black">Scholastic Insights & Metrics</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-1">
              <div className="text-[10px] font-bold text-neutral-600 uppercase">Most-Read Category</div>
              <div className="font-black text-xs text-black">Computer Science (42%)</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-1">
              <div className="text-[10px] font-bold text-neutral-600 uppercase">Favorite Author</div>
              <div className="font-black text-xs text-black">Martin Kleppmann (4 books)</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-1">
              <div className="text-[10px] font-bold text-neutral-600 uppercase">Most Active Reading Day</div>
              <div className="font-black text-xs text-black">Saturday (Avg 90 mins)</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-1">
              <div className="text-[10px] font-bold text-neutral-600 uppercase">Average Daily Reading</div>
              <div className="font-black text-xs text-black">48 Minutes / Day</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-100 border border-black text-xs text-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-black" />
              <span className="font-bold">Reading Velocity Improvement:</span>
            </div>
            <span className="font-mono font-black">+18% WPM Velocity Gain</span>
          </div>
        </div>
      </div>
    </div>
  );
};
