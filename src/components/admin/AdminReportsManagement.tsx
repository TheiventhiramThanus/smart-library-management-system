import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Filter,
  Calendar,
  Users,
  BookOpen,
  Sparkles,
  Activity,
  Printer,
  ChevronDown,
  Clock,
  Eye,
  Star,
  Award,
  TrendingUp,
  Search,
  CheckCircle2,
  Share2
} from 'lucide-react';

interface AdminReportsManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminReportsManagement: React.FC<AdminReportsManagementProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [reportTab, setReportTab] = useState<'user' | 'book' | 'reading' | 'ai'>('user');
  const [dateRange, setDateRange] = useState('30d');
  const [roleFilter, setRoleFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activityTypeFilter, setActivityTypeFilter] = useState('all');

  // Report Data
  const userReportData = [
    { cohort: 'Undergraduate Scholars', registered: 840, active: 760, inactive: 80, retention: '90.5%', avgHours: '14.2 hrs' },
    { cohort: 'Postgraduate Researchers', registered: 420, active: 395, inactive: 25, retention: '94.0%', avgHours: '28.6 hrs' },
    { cohort: 'Tenured & Adjunct Faculty', registered: 180, active: 165, inactive: 15, retention: '91.7%', avgHours: '19.4 hrs' },
    { cohort: 'Guest / Visiting Scholars', registered: 95, active: 62, inactive: 33, retention: '65.3%', avgHours: '6.8 hrs' }
  ];

  const bookReportData = [
    { title: 'Designing Data-Intensive Applications', category: 'Computer Science', reads: 1420, views: 5800, rating: 4.95, downloads: 890, favorites: 410 },
    { title: 'Artificial Intelligence: A Modern Approach', category: 'Artificial Intelligence', reads: 1180, views: 4900, rating: 4.88, downloads: 720, favorites: 380 },
    { title: 'Clean Code: A Handbook of Agile Craft', category: 'Software Engineering', reads: 1650, views: 6200, rating: 4.92, downloads: 1120, favorites: 520 },
    { title: 'Deep Learning', category: 'Data Science', reads: 940, views: 3800, rating: 4.82, downloads: 610, favorites: 290 },
    { title: 'Quantum Computation & Quantum Info', category: 'Physics', reads: 480, views: 2100, rating: 4.75, downloads: 310, favorites: 180 }
  ];

  const readingReportData = [
    { module: 'E-Reader Active Sessions', totalSessions: 4820, pagesRead: 142000, hoursLogged: 3450, completionRate: '78.4%' },
    { module: 'PDF Research Papers', totalSessions: 2940, pagesRead: 48000, hoursLogged: 1280, completionRate: '84.2%' },
    { module: 'Physical Borrowed Copies', totalSessions: 1150, pagesRead: 85000, hoursLogged: 2100, completionRate: '72.0%' }
  ];

  const aiReportData = [
    { metric: 'Neural Semantic Search Suggestions', served: 18400, accepted: 14200, rejected: 4200, conversion: '77.2%' },
    { metric: 'Personalized Daily Research Picks', served: 12500, accepted: 9800, rejected: 2700, conversion: '78.4%' },
    { metric: 'Syllabus Coursework Matches', served: 6400, accepted: 5400, rejected: 1000, conversion: '84.3%' }
  ];

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onShowToast('Report Generated', `Exported ${reportTab.toUpperCase()} report as .${format.toUpperCase()}.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Institutional Report Export', `${reportTab.toUpperCase()} Report (${format.toUpperCase()})`);
    }

    if (format === 'csv' || format === 'excel') {
      let csvContent = '';
      if (reportTab === 'user') {
        csvContent = 'Cohort,Registered,Active,Inactive,Retention,Avg Hours\n' +
          userReportData.map(r => `"${r.cohort}",${r.registered},${r.active},${r.inactive},"${r.retention}","${r.avgHours}"`).join('\n');
      } else if (reportTab === 'book') {
        csvContent = 'Title,Category,Reads,Views,Rating,Downloads,Favorites\n' +
          bookReportData.map(r => `"${r.title}","${r.category}",${r.reads},${r.views},${r.rating},${r.downloads},${r.favorites}`).join('\n');
      } else if (reportTab === 'reading') {
        csvContent = 'Module,Total Sessions,Pages Read,Hours Logged,Completion Rate\n' +
          readingReportData.map(r => `"${r.module}",${r.totalSessions},${r.pagesRead},${r.hoursLogged},"${r.completionRate}"`).join('\n');
      } else {
        csvContent = 'Metric,Served,Accepted,Rejected,Conversion\n' +
          aiReportData.map(r => `"${r.metric}",${r.served},${r.accepted},${r.rejected},"${r.conversion}"`).join('\n');
      }

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Institutional_${reportTab.toUpperCase()}_Report_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xls' : 'csv'}`;
      a.click();
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Reports Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5" />
              Institutional Executive Reports & Data Synthesis
            </h3>
            <p className="text-xs text-black font-medium">
              Filter multi-dimensional telemetry, generate publication metrics, and export compliant datasets.
            </p>
          </div>

          {/* Export Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleExport('pdf')}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Report Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => setReportTab('user')}
            className={`p-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              reportTab === 'user' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User & Scholar Reports</span>
          </button>

          <button
            onClick={() => setReportTab('book')}
            className={`p-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              reportTab === 'book' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Catalog & Book Reports</span>
          </button>

          <button
            onClick={() => setReportTab('reading')}
            className={`p-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              reportTab === 'reading' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Reading & Sessions</span>
          </button>

          <button
            onClick={() => setReportTab('ai')}
            className={`p-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              reportTab === 'ai' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Discovery Reports</span>
          </button>
        </div>

        {/* Report Filters */}
        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
          <span className="text-[11px] font-black uppercase text-black/60 flex items-center gap-1.5">
            <Filter className="w-3 h-3" /> Multi-Dimensional Filters
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-black">
            <div className="space-y-1">
              <label className="block text-black">Date Range</label>
              <select
                value={dateRange}
                onChange={e => setDateRange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days (Current Month)</option>
                <option value="90d">Last Quarter (Q3 2026)</option>
                <option value="1y">Academic Year 2025-2026</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Scholar Role</label>
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
              >
                <option value="all">All Roles & Cohorts</option>
                <option value="student">Undergraduate Scholars</option>
                <option value="researcher">Postgraduate Researchers</option>
                <option value="librarian">Librarians & Staff</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Academic Category</label>
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
              >
                <option value="all">All Categories</option>
                <option value="cs">Computer Science</option>
                <option value="ai">Artificial Intelligence</option>
                <option value="math">Mathematics & Logic</option>
                <option value="physics">Physics & Quantum</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Activity Type</label>
              <select
                value={activityTypeFilter}
                onChange={e => setActivityTypeFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
              >
                <option value="all">All Activities</option>
                <option value="reading">Active E-Reader Time</option>
                <option value="downloads">Digital File Downloads</option>
                <option value="loans">Physical Loan Desk</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Report Table View */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-sm text-black">
              {reportTab === 'user' && 'Scholar Cohort Registration & Retention Synthesis'}
              {reportTab === 'book' && 'Catalog Publication Readership & Popularity Index'}
              {reportTab === 'reading' && 'Digital E-Reader & Physical Loan Circulation Metrics'}
              {reportTab === 'ai' && 'Neural Recommendation Engine Telemetry & Conversion'}
            </h4>
            <span className="text-xs font-mono font-bold text-black/60">Period: {dateRange.toUpperCase()}</span>
          </div>

          <div className="overflow-x-auto">
            {reportTab === 'user' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                    <th className="pb-3 pl-2">Scholar Cohort</th>
                    <th className="pb-3">Registered</th>
                    <th className="pb-3">Active Users</th>
                    <th className="pb-3">Inactive</th>
                    <th className="pb-3">Retention Rate</th>
                    <th className="pb-3 pr-2 text-right">Avg Reading Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10 font-mono">
                  {userReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 pl-2 font-sans font-black text-black">{row.cohort}</td>
                      <td className="py-3.5 font-bold text-black">{row.registered}</td>
                      <td className="py-3.5 font-black text-black">{row.active}</td>
                      <td className="py-3.5 text-black/60">{row.inactive}</td>
                      <td className="py-3.5 font-black text-black">{row.retention}</td>
                      <td className="py-3.5 pr-2 text-right font-black text-black">{row.avgHours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {reportTab === 'book' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                    <th className="pb-3 pl-2">Monograph Title</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Total Reads</th>
                    <th className="pb-3">Views</th>
                    <th className="pb-3">Avg Rating</th>
                    <th className="pb-3">Downloads</th>
                    <th className="pb-3 pr-2 text-right">Favorited</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10 font-mono">
                  {bookReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 pl-2 font-sans font-black text-black">{row.title}</td>
                      <td className="py-3.5 font-sans font-bold text-black/80">{row.category}</td>
                      <td className="py-3.5 font-black text-black">{row.reads.toLocaleString()}</td>
                      <td className="py-3.5 text-black">{row.views.toLocaleString()}</td>
                      <td className="py-3.5 font-black text-black flex items-center gap-1">
                        <Star className="w-3 h-3 fill-black text-black" /> {row.rating}
                      </td>
                      <td className="py-3.5 text-black">{row.downloads}</td>
                      <td className="py-3.5 pr-2 text-right font-black text-black">{row.favorites}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {reportTab === 'reading' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                    <th className="pb-3 pl-2">Reading Modality</th>
                    <th className="pb-3">Total Sessions</th>
                    <th className="pb-3">Pages Read</th>
                    <th className="pb-3">Hours Logged</th>
                    <th className="pb-3 pr-2 text-right">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10 font-mono">
                  {readingReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 pl-2 font-sans font-black text-black">{row.module}</td>
                      <td className="py-3.5 font-black text-black">{row.totalSessions.toLocaleString()}</td>
                      <td className="py-3.5 text-black">{row.pagesRead.toLocaleString()}</td>
                      <td className="py-3.5 font-black text-black">{row.hoursLogged.toLocaleString()} hrs</td>
                      <td className="py-3.5 pr-2 text-right font-black text-black">{row.completionRate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {reportTab === 'ai' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                    <th className="pb-3 pl-2">Neural Vector Feature</th>
                    <th className="pb-3">Served Volume</th>
                    <th className="pb-3">Accepted</th>
                    <th className="pb-3">Rejected</th>
                    <th className="pb-3 pr-2 text-right">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10 font-mono">
                  {aiReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 pl-2 font-sans font-black text-black">{row.metric}</td>
                      <td className="py-3.5 font-black text-black">{row.served.toLocaleString()}</td>
                      <td className="py-3.5 text-black">{row.accepted.toLocaleString()}</td>
                      <td className="py-3.5 text-black/60">{row.rejected.toLocaleString()}</td>
                      <td className="py-3.5 pr-2 text-right font-black text-black">{row.conversion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
