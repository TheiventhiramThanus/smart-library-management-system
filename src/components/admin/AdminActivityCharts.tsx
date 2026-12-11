import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Activity,
  Users,
  BookOpen,
  Layers,
  Clock,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export const AdminActivityCharts: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [userMetric, setUserMetric] = useState<'dau' | 'wau' | 'mau' | 'new_users'>('dau');
  const [readingMetric, setReadingMetric] = useState<'books' | 'pages' | 'hours' | 'completed'>('pages');

  // Chart datasets
  const userActivityData = {
    day: [
      { label: '00:00', dau: 120, wau: 950, mau: 3200, new_users: 8 },
      { label: '04:00', dau: 85, wau: 920, mau: 3200, new_users: 3 },
      { label: '08:00', dau: 480, wau: 1100, mau: 3250, new_users: 22 },
      { label: '12:00', dau: 820, wau: 1450, mau: 3320, new_users: 35 },
      { label: '16:00', dau: 760, wau: 1400, mau: 3340, new_users: 28 },
      { label: '20:00', dau: 610, wau: 1280, mau: 3360, new_users: 19 }
    ],
    week: [
      { label: 'Mon', dau: 780, wau: 2400, mau: 8200, new_users: 42 },
      { label: 'Tue', dau: 920, wau: 2650, mau: 8350, new_users: 56 },
      { label: 'Wed', dau: 1050, wau: 2890, mau: 8500, new_users: 64 },
      { label: 'Thu', dau: 980, wau: 2950, mau: 8620, new_users: 49 },
      { label: 'Fri', dau: 890, wau: 3100, mau: 8750, new_users: 38 },
      { label: 'Sat', dau: 640, wau: 3050, mau: 8800, new_users: 25 },
      { label: 'Sun', dau: 590, wau: 3000, mau: 8850, new_users: 21 }
    ],
    month: [
      { label: 'Week 1', dau: 4200, wau: 12400, mau: 24000, new_users: 180 },
      { label: 'Week 2', dau: 4650, wau: 13800, mau: 26500, new_users: 210 },
      { label: 'Week 3', dau: 5100, wau: 15200, mau: 28900, new_users: 265 },
      { label: 'Week 4', dau: 4900, wau: 14900, mau: 31200, new_users: 240 }
    ],
    year: [
      { label: 'Q1', dau: 14200, wau: 42000, mau: 88000, new_users: 820 },
      { label: 'Q2', dau: 16800, wau: 49000, mau: 104000, new_users: 1150 },
      { label: 'Q3', dau: 19400, wau: 56000, mau: 125000, new_users: 1420 },
      { label: 'Q4', dau: 22100, wau: 64000, mau: 148000, new_users: 1680 }
    ]
  };

  const readingActivityData = {
    day: [
      { label: '00:00', books: 14, pages: 420, hours: 18, completed: 2 },
      { label: '04:00', books: 8, pages: 210, hours: 9, completed: 1 },
      { label: '08:00', books: 65, pages: 1840, hours: 78, completed: 8 },
      { label: '12:00', books: 110, pages: 3450, hours: 142, completed: 15 },
      { label: '16:00', books: 95, pages: 2980, hours: 126, completed: 12 },
      { label: '20:00', books: 78, pages: 2400, hours: 98, completed: 9 }
    ],
    week: [
      { label: 'Mon', books: 180, pages: 5800, hours: 240, completed: 22 },
      { label: 'Tue', books: 220, pages: 7200, hours: 295, completed: 31 },
      { label: 'Wed', books: 260, pages: 8450, hours: 340, completed: 38 },
      { label: 'Thu', books: 245, pages: 7900, hours: 315, completed: 29 },
      { label: 'Fri', books: 210, pages: 6800, hours: 270, completed: 25 },
      { label: 'Sat', books: 160, pages: 5100, hours: 195, completed: 18 },
      { label: 'Sun', books: 145, pages: 4600, hours: 180, completed: 14 }
    ],
    month: [
      { label: 'Week 1', books: 950, pages: 28400, hours: 1150, completed: 120 },
      { label: 'Week 2', books: 1120, pages: 34200, hours: 1380, completed: 154 },
      { label: 'Week 3', books: 1280, pages: 39100, hours: 1560, completed: 178 },
      { label: 'Week 4', books: 1190, pages: 36500, hours: 1440, completed: 162 }
    ],
    year: [
      { label: 'Q1', books: 3800, pages: 118000, hours: 4800, completed: 540 },
      { label: 'Q2', books: 4600, pages: 145000, hours: 5900, completed: 680 },
      { label: 'Q3', books: 5400, pages: 172000, hours: 7100, completed: 820 },
      { label: 'Q4', books: 6200, pages: 198000, hours: 8200, completed: 960 }
    ]
  };

  const currentUsers = userActivityData[timeRange];
  const maxUserVal = Math.max(...currentUsers.map(d => d[userMetric])) * 1.15 || 1;

  const currentReading = readingActivityData[timeRange];
  const maxReadingVal = Math.max(...currentReading.map(d => d[readingMetric])) * 1.15 || 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="admin-charts-section">
      {/* CHART 1: USER ACTIVITY CHART */}
      <div className="p-5 sm:p-7 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5 flex flex-col justify-between" id="chart-user-activity">
        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b-2 border-black">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-black" />
                <h3 className="text-lg font-black text-black">User Activity Chart</h3>
              </div>
              <p className="text-xs text-black font-semibold mt-0.5">
                Active scholars & registration momentum
              </p>
            </div>

            {/* Timeframe selector */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-black text-xs font-black">
              {(['day', 'week', 'month', 'year'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTimeRange(t)}
                  className={`px-2.5 py-1 rounded-lg transition-all capitalize cursor-pointer ${
                    timeRange === t ? 'bg-black text-white' : 'text-black hover:bg-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Metric Selector Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={() => setUserMetric('dau')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                userMetric === 'dau'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Daily Active (DAU)
            </button>
            <button
              onClick={() => setUserMetric('wau')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                userMetric === 'wau'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Weekly Active (WAU)
            </button>
            <button
              onClick={() => setUserMetric('mau')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                userMetric === 'mau'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Monthly Active (MAU)
            </button>
            <button
              onClick={() => setUserMetric('new_users')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                userMetric === 'new_users'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              New Registrations
            </button>
          </div>

          {/* High-Contrast Interactive Bar Chart Canvas */}
          <div className="mt-6 pt-4 border-t border-black/10">
            <div className="h-52 flex items-end gap-2 sm:gap-4 px-2">
              {currentUsers.map((item, idx) => {
                const val = item[userMetric];
                const heightPercent = Math.max(10, Math.round((val / maxUserVal) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-black text-white whitespace-nowrap shadow">
                      {val.toLocaleString()}
                    </div>

                    {/* Bar */}
                    <div className="w-full bg-slate-100 border-2 border-black rounded-t-xl overflow-hidden relative flex flex-col justify-end" style={{ height: '140px' }}>
                      <div
                        className="w-full bg-black transition-all duration-500 rounded-t-lg group-hover:bg-neutral-800"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>

                    {/* Label */}
                    <span className="text-[11px] font-mono font-bold text-black truncate max-w-full">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-black/15 flex items-center justify-between text-xs font-black text-black">
          <span>Peak Metric Value:</span>
          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded border border-black/30">
            {Math.max(...currentUsers.map(d => d[userMetric])).toLocaleString()} scholars
          </span>
        </div>
      </div>

      {/* CHART 2: READING ACTIVITY CHART */}
      <div className="p-5 sm:p-7 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5 flex flex-col justify-between" id="chart-reading-activity">
        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b-2 border-black">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-black" />
                <h3 className="text-lg font-black text-black">Reading Activity Chart</h3>
              </div>
              <p className="text-xs text-black font-semibold mt-0.5">
                Literature throughput, hours, and book completions
              </p>
            </div>

            {/* Timeframe indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-xl border border-black text-xs font-mono font-black text-black">
              <Calendar className="w-3.5 h-3.5" />
              <span className="capitalize">{timeRange} View</span>
            </div>
          </div>

          {/* Reading Metric Selector Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={() => setReadingMetric('pages')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                readingMetric === 'pages'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Pages Read
            </button>
            <button
              onClick={() => setReadingMetric('books')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                readingMetric === 'books'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Books Read
            </button>
            <button
              onClick={() => setReadingMetric('hours')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                readingMetric === 'hours'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Reading Hours
            </button>
            <button
              onClick={() => setReadingMetric('completed')}
              className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                readingMetric === 'completed'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black/30 hover:border-black'
              }`}
            >
              Completed Books
            </button>
          </div>

          {/* High-Contrast Interactive Bar Chart Canvas */}
          <div className="mt-6 pt-4 border-t border-black/10">
            <div className="h-52 flex items-end gap-2 sm:gap-4 px-2">
              {currentReading.map((item, idx) => {
                const val = item[readingMetric];
                const heightPercent = Math.max(10, Math.round((val / maxReadingVal) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-black text-white whitespace-nowrap shadow">
                      {val.toLocaleString()} {readingMetric === 'hours' ? 'hrs' : ''}
                    </div>

                    {/* Bar */}
                    <div className="w-full bg-slate-100 border-2 border-black rounded-t-xl overflow-hidden relative flex flex-col justify-end" style={{ height: '140px' }}>
                      <div
                        className="w-full bg-black transition-all duration-500 rounded-t-lg group-hover:bg-neutral-800"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>

                    {/* Label */}
                    <span className="text-[11px] font-mono font-bold text-black truncate max-w-full">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-black/15 flex items-center justify-between text-xs font-black text-black">
          <span>Total Reading Volume in Period:</span>
          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded border border-black/30">
            {currentReading.reduce((acc, curr) => acc + curr[readingMetric], 0).toLocaleString()} {readingMetric}
          </span>
        </div>
      </div>
    </div>
  );
};
