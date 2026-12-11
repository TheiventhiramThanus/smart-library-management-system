import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  BookOpen,
  Activity,
  Sparkles,
  BarChart2,
  Calendar,
  Layers,
  Award,
  Zap,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Flame,
  Grid
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

interface AdminAnalyticsDashboardProps {
  onShowToast?: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
}

export const AdminAnalyticsDashboard: React.FC<AdminAnalyticsDashboardProps> = ({ onShowToast }) => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'library' | 'reading' | 'ai'>('overview');

  // Chart datasets
  const growthTrendsData = [
    { name: 'Week 1', users: 1120, reads: 3200, books: 410, aiSearches: 1800 },
    { name: 'Week 2', users: 1240, reads: 3650, books: 425, aiSearches: 2150 },
    { name: 'Week 3', users: 1390, reads: 4100, books: 440, aiSearches: 2600 },
    { name: 'Week 4', users: 1530, reads: 4890, books: 458, aiSearches: 3200 }
  ];

  const categoryPopularityData = [
    { name: 'Computer Science', value: 42, color: '#000000' },
    { name: 'Artificial Intelligence', value: 28, color: '#334155' },
    { name: 'Data Science', value: 16, color: '#64748b' },
    { name: 'Software Eng', value: 14, color: '#94a3b8' }
  ];

  const readingModalityData = [
    { name: 'Mon', ebook: 120, pdf: 80, physical: 45 },
    { name: 'Tue', ebook: 145, pdf: 95, physical: 60 },
    { name: 'Wed', ebook: 190, pdf: 110, physical: 75 },
    { name: 'Thu', ebook: 180, pdf: 125, physical: 70 },
    { name: 'Fri', ebook: 210, pdf: 140, physical: 85 },
    { name: 'Sat', ebook: 240, pdf: 160, physical: 90 },
    { name: 'Sun', ebook: 260, pdf: 175, physical: 95 }
  ];

  const retentionCohortData = [
    { month: 'Month 1', retention: 100 },
    { month: 'Month 2', retention: 94 },
    { month: 'Month 3', retention: 89 },
    { month: 'Month 4', retention: 86 },
    { month: 'Month 5', retention: 84 },
    { month: 'Month 6', retention: 82 }
  ];

  // Reading Heatmap Data (7 Days x 4 Time Slots)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const timeslots = ['Morning (06-12)', 'Afternoon (12-17)', 'Evening (17-22)', 'Night (22-06)'];
  const heatmapValues = [
    [4, 7, 9, 3], // Mon
    [5, 8, 10, 4], // Tue
    [6, 9, 10, 5], // Wed
    [5, 8, 9, 4],  // Thu
    [7, 10, 10, 7], // Fri
    [8, 10, 10, 8], // Sat
    [9, 10, 9, 6]  // Sun
  ];

  const getHeatmapColor = (val: number) => {
    if (val >= 9) return 'bg-black text-white';
    if (val >= 7) return 'bg-slate-700 text-white';
    if (val >= 5) return 'bg-slate-400 text-black';
    return 'bg-slate-200 text-black';
  };

  return (
    <div className="space-y-6">
      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-black/60">Total Active Scholars</span>
            <span className="flex items-center gap-0.5 text-xs font-black text-black">
              <ArrowUpRight className="w-3.5 h-3.5" /> +14.2%
            </span>
          </div>
          <h4 className="text-2xl font-black text-black mt-2">1,530</h4>
          <p className="text-[11px] font-bold text-black/70 mt-1">91.4% Monthly retention</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-black/60">Catalog Growth</span>
            <span className="flex items-center gap-0.5 text-xs font-black text-black">
              <ArrowUpRight className="w-3.5 h-3.5" /> +8.6%
            </span>
          </div>
          <h4 className="text-2xl font-black text-black mt-2">458 Titles</h4>
          <p className="text-[11px] font-bold text-black/70 mt-1">1,890 Digital monograph assets</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-black/60">Aggregate Reading Hours</span>
            <span className="flex items-center gap-0.5 text-xs font-black text-black">
              <ArrowUpRight className="w-3.5 h-3.5" /> +22.4%
            </span>
          </div>
          <h4 className="text-2xl font-black text-black mt-2">4,890 hrs</h4>
          <p className="text-[11px] font-bold text-black/70 mt-1">264 WPM median pace</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-black/60">AI Semantic CTR</span>
            <span className="flex items-center gap-0.5 text-xs font-black text-black">
              <ArrowUpRight className="w-3.5 h-3.5" /> +5.1%
            </span>
          </div>
          <h4 className="text-2xl font-black text-black mt-2">41.8%</h4>
          <p className="text-[11px] font-bold text-black/70 mt-1">78.4% Syllabus conversion</p>
        </div>
      </div>

      {/* Analytics Main Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Advanced Visual Analytics & Telemetry Engine
            </h3>
            <p className="text-xs text-black font-medium">
              Multi-variant time series, reading heatmaps, retention cohorts, and AI conversion distributions.
            </p>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border-2 border-black">
            {(['7d', '30d', '90d', '1y'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                  timeRange === range ? 'bg-black text-white' : 'text-black hover:bg-slate-200'
                }`}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Growth & Telemetry Curves */}
          <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-black flex items-center gap-2">
                <Activity className="w-4 h-4" /> Scholar Engagement & Reading Time Growth
              </h4>
              <span className="text-[11px] font-mono text-black/60 font-bold">Volume / Week</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="readsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#000000" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#000000" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000000" />
                  <YAxis tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000000" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#000000', borderWidth: 2, borderRadius: 12, fontWeight: 'bold', fontSize: 11 }}
                  />
                  <Area type="monotone" dataKey="reads" stroke="#000000" strokeWidth={3} fillOpacity={1} fill="url(#readsGrad)" name="Reading Sessions" />
                  <Line type="monotone" dataKey="users" stroke="#64748b" strokeWidth={2} name="Active Scholars" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Modality Distribution by Day */}
          <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-black flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Reading Modality Daily Breakdown
              </h4>
              <span className="text-[11px] font-mono text-black/60 font-bold">Hours / Day</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={readingModalityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000000" />
                  <YAxis tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#000000" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#000000', borderWidth: 2, borderRadius: 12, fontWeight: 'bold', fontSize: 11 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                  <Bar dataKey="ebook" fill="#000000" name="E-Book Reader" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pdf" fill="#64748b" name="PDF Papers" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="physical" fill="#cbd5e1" name="Physical Desk" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Category Popularity Share */}
          <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-black flex items-center gap-2">
                <Layers className="w-4 h-4" /> Academic Discipline Readership Share
              </h4>
              <span className="text-[11px] font-mono text-black/60 font-bold">Total Share %</span>
            </div>

            <div className="h-64 w-full flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPopularityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryPopularityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#000000" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => `${val}%`}
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#000000', borderWidth: 2, borderRadius: 12, fontWeight: 'bold', fontSize: 11 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Heatmap: Campus Reading Intensity */}
          <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-black flex items-center gap-2">
                <Flame className="w-4 h-4" /> Reading Peak Intensity Heatmap
              </h4>
              <span className="text-[11px] font-mono text-black/60 font-bold">Day × Timeslot</span>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-1.5 text-[10px] font-black uppercase text-black/60 text-center">
                <div>Day</div>
                <div>Morning</div>
                <div>Afternoon</div>
                <div>Evening</div>
                <div>Night</div>
              </div>

              {days.map((day, dIdx) => (
                <div key={day} className="grid grid-cols-5 gap-1.5 items-center">
                  <span className="text-xs font-mono font-black text-black">{day}</span>
                  {heatmapValues[dIdx].map((val, tIdx) => (
                    <div
                      key={tIdx}
                      className={`h-8 rounded-lg border border-black flex items-center justify-center font-mono font-bold text-[11px] ${getHeatmapColor(val)}`}
                      title={`${day} ${timeslots[tIdx]}: ${val}/10 Intensity`}
                    >
                      {val * 10}%
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] font-bold text-black/60 pt-2 border-t border-black/10">
              <span>Low (0-40%)</span>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-200 border border-black inline-block" />
                <span className="w-3 h-3 rounded bg-slate-400 border border-black inline-block" />
                <span className="w-3 h-3 rounded bg-slate-700 border border-black inline-block" />
                <span className="w-3 h-3 rounded bg-black border border-black inline-block" />
              </div>
              <span>Peak (90-100%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
