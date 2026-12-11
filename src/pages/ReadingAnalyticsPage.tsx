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
import { useTaskGoal } from '../context/TaskGoalContext';
import { useLibrary } from '../context/LibraryContext';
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
  ShieldCheck
} from 'lucide-react';
import { READING_LOGS, CATEGORY_ANALYTICS, READING_HEATMAP } from '../data/mockReadingData';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';

interface ReadingAnalyticsPageProps {
  navigate: (route: string, param?: string) => void;
}

export const ReadingAnalyticsPage: React.FC<ReadingAnalyticsPageProps> = ({ navigate }) => {
  const { userStats } = useTaskGoal();
  const { myLibrary } = useLibrary();

  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');

  // Weekly Bar Chart Data
  const weeklyData = [
    { day: 'Mon', minutes: 45, pages: 32 },
    { day: 'Tue', minutes: 60, pages: 48 },
    { day: 'Wed', minutes: 30, pages: 22 },
    { day: 'Thu', minutes: 75, pages: 64 },
    { day: 'Fri', minutes: 50, pages: 40 },
    { day: 'Sat', minutes: 90, pages: 85 },
    { day: 'Sun', minutes: 80, pages: 70 }
  ];

  // Category Pie Data - High Contrast Monochrome Palette
  const MONOCHROME_SHADES = ['#000000', '#27272a', '#52525b', '#71717a', '#a1a1aa', '#d4d4d8'];

  const categoryData = CATEGORY_ANALYTICS.map((cat, idx) => ({
    name: cat.category,
    value: cat.pagesRead,
    color: MONOCHROME_SHADES[idx % MONOCHROME_SHADES.length]
  }));

  // Velocity Line Chart Data (Pages per session)
  const velocityData = [
    { date: 'Aug 10', speed: 220, consistency: 85 },
    { date: 'Aug 11', speed: 235, consistency: 90 },
    { date: 'Aug 12', speed: 230, consistency: 80 },
    { date: 'Aug 13', speed: 245, consistency: 95 },
    { date: 'Aug 14', speed: 250, consistency: 92 },
    { date: 'Aug 15', speed: 260, consistency: 98 },
    { date: 'Aug 16', speed: 275, consistency: 100 }
  ];

  return (
    <DashboardWrapper currentView="analytics" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <BarChart3 className="w-3.5 h-3.5" />
              Empirical Reading Telemetry & Velocity
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Reading Analytics
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Analyze reading velocity, category breadth, retention habits, and daily streak activity.
            </p>
          </div>

          {/* Time Range Switcher */}
          <div className="flex items-center gap-1 p-1 bg-white border-2 border-black rounded-2xl">
            <button
              onClick={() => setTimeRange('week')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                timeRange === 'week' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              Past 7 Days
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                timeRange === 'month' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              Past 30 Days
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                timeRange === 'year' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              All Time
            </button>
          </div>
        </div>

        {/* Primary KPI Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Current Streak</span>
              <Flame className="w-4 h-4 fill-black" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {userStats?.currentStreakDays ?? 14} Days
            </div>
            <p className="text-[11px] text-black font-medium">Longest: {userStats?.longestStreakDays ?? 28} days</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Reading Velocity</span>
              <Zap className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              265 wpm
            </div>
            <p className="text-[11px] text-black font-bold">Top 15% academic tier</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Weekly Time</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              7.2 hrs
            </div>
            <p className="text-[11px] text-black font-bold">+18% vs last week</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Annual Projected</span>
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              28 Volumes
            </div>
            <p className="text-[11px] text-black font-black underline">On track for 2026 goal</p>
          </div>
        </div>

        {/* 2 Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Chart: Weekly Reading Minutes */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="font-black text-base text-black flex items-center gap-2">
                <Clock className="w-4 h-4 text-black" />
                Daily Reading Minutes
              </h3>
              <span className="text-xs text-black font-bold">Daily Target: 45 min</span>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="day" stroke="#000000" fontSize={12} fontWeight="bold" tickLine={false} />
                  <YAxis stroke="#000000" fontSize={12} fontWeight="bold" tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#000000',
                      border: '2px solid #000000',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    itemStyle={{ color: '#ffffff' }}
                  />
                  <Bar dataKey="minutes" fill="#000000" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Chart: Category Distribution */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="font-black text-base text-black flex items-center gap-2">
                <Layers className="w-4 h-4 text-black" />
                Subject Distribution
              </h3>
              <span className="text-xs text-black font-bold">Total: {CATEGORY_ANALYTICS.reduce((acc, c) => acc + c.pagesRead, 0)} p</span>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#000000" strokeWidth={1.5} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#000000',
                      border: '2px solid #000000',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    itemStyle={{ color: '#ffffff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Legend */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t-2 border-black text-xs font-black">
              {categoryData.map((cat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded border border-black" style={{ backgroundColor: cat.color }} />
                  <span className="text-black truncate">{cat.name}: {cat.value}p</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Velocity / Speed Trend Line Chart */}
        <div className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div>
              <h3 className="font-black text-base text-black flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-black" />
                Reading Velocity & Habit Retention (WPM)
              </h3>
              <p className="text-xs text-black font-medium mt-0.5">Tracking continuous speed acceleration across technical literature.</p>
            </div>
            <span className="text-xs font-mono font-black text-white px-3 py-1 rounded-full bg-black">
              Aug 2026 Telemetry
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={velocityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="date" stroke="#000000" fontSize={12} fontWeight="bold" tickLine={false} />
                <YAxis stroke="#000000" fontSize={12} fontWeight="bold" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    border: '2px solid #000000',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                  itemStyle={{ color: '#ffffff' }}
                />
                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="#000000"
                  strokeWidth={3}
                  dot={{ fill: '#000000', stroke: '#000000', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#000000' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reading Heatmap Matrix */}
        <div className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-black" />
              <h3 className="font-black text-base text-black">Annual Consistency Heatmap (2026)</h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-black font-black">
              <span>Less</span>
              <div className="w-3 h-3 rounded bg-white border border-black" />
              <div className="w-3 h-3 rounded bg-slate-300 border border-black" />
              <div className="w-3 h-3 rounded bg-neutral-600 border border-black" />
              <div className="w-3 h-3 rounded bg-black border border-black" />
              <span>More</span>
            </div>
          </div>

          <div className="overflow-x-auto py-2">
            <div className="flex gap-1.5 min-w-[600px]">
              {Array.from({ length: 24 }).map((_, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1.5">
                  {Array.from({ length: 7 }).map((_, dayIdx) => {
                    // Generate deterministic shaded activity levels
                    const val = (weekIdx * 7 + dayIdx) % 5;
                    const bgClass =
                      val === 4 ? 'bg-black' :
                      val === 3 ? 'bg-neutral-600' :
                      val === 2 ? 'bg-neutral-400' :
                      val === 1 ? 'bg-slate-200' : 'bg-white';

                    return (
                      <div
                        key={dayIdx}
                        className={`w-3.5 h-3.5 rounded border border-black/40 ${bgClass}`}
                        title={`Week ${weekIdx + 1}, Day ${dayIdx + 1}: ${val * 20} pages logged`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardWrapper>
  );
};
