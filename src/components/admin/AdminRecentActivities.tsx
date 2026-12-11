import React, { useState } from 'react';
import {
  Activity,
  UserPlus,
  BookPlus,
  Edit,
  CheckCircle2,
  Star,
  Target,
  Settings,
  Search,
  Filter,
  RefreshCw,
  Clock,
  ChevronRight,
  Shield,
  Layers
} from 'lucide-react';

export interface RecentActivityItem {
  id: string;
  type: 'user_registered' | 'book_added' | 'book_updated' | 'book_completed' | 'review_submitted' | 'goal_completed' | 'admin_settings' | 'general';
  title: string;
  description: string;
  actor: string;
  actorRole: string;
  timestamp: string;
  target?: string;
  status?: 'success' | 'info' | 'warning';
}

interface AdminRecentActivitiesProps {
  onRefresh?: () => void;
}

export const AdminRecentActivities: React.FC<AdminRecentActivitiesProps> = ({ onRefresh }) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [activities, setActivities] = useState<RecentActivityItem[]>([
    {
      id: 'act-1',
      type: 'user_registered',
      title: 'New User Registered',
      description: 'Elena Vance registered via University SSO authentication.',
      actor: 'Elena Vance',
      actorRole: 'Student (CS)',
      timestamp: '5 mins ago',
      target: 'SCH-99412',
      status: 'success'
    },
    {
      id: 'act-2',
      type: 'book_added',
      title: 'New Book Added to Catalog',
      description: 'Distributed Consensus & Raft Architecture by D. Ongaro cataloged.',
      actor: 'Dr. Michael Chen',
      actorRole: 'Head Librarian',
      timestamp: '18 mins ago',
      target: 'ISBN: 978-0143127741',
      status: 'success'
    },
    {
      id: 'act-3',
      type: 'book_updated',
      title: 'Book Metadata Updated',
      description: 'Clean Architecture revised with updated physical copy count (8 -> 12).',
      actor: 'Sarah Jenkins',
      actorRole: 'Circulation Staff',
      timestamp: '42 mins ago',
      target: 'Clean Architecture',
      status: 'info'
    },
    {
      id: 'act-4',
      type: 'book_completed',
      title: 'Scholar Completed a Book',
      description: 'Marcus Aurelius finished reading Designing Data-Intensive Applications.',
      actor: 'Marcus Thorne',
      actorRole: 'Student (Informatics)',
      timestamp: '1 hour ago',
      target: '616 / 616 Pages',
      status: 'success'
    },
    {
      id: 'act-5',
      type: 'review_submitted',
      title: 'Peer Review Submitted',
      description: '5.0-star critical review added: "Invaluable for distributed system engineers."',
      actor: 'Prof. Alistair Finch',
      actorRole: 'Faculty Reviewer',
      timestamp: '2 hours ago',
      target: 'Database Internals',
      status: 'success'
    },
    {
      id: 'act-6',
      type: 'goal_completed',
      title: 'Reading Goal Completed',
      description: 'Q3 Advanced Computing Sprint reached (10 / 10 required books finished).',
      actor: 'Aria Stark',
      actorRole: 'Senior Scholar',
      timestamp: '3 hours ago',
      target: '100% Goal Met',
      status: 'success'
    },
    {
      id: 'act-7',
      type: 'admin_settings',
      title: 'Admin Changed System Settings',
      description: 'Semantic vector similarity threshold tuned from 70% to 75%.',
      actor: 'Root Administrator',
      actorRole: 'Superuser',
      timestamp: '5 hours ago',
      target: 'AI Re-ranker Matrix',
      status: 'warning'
    }
  ]);

  const getActivityIcon = (type: RecentActivityItem['type']) => {
    switch (type) {
      case 'user_registered':
        return <UserPlus className="w-4 h-4" />;
      case 'book_added':
        return <BookPlus className="w-4 h-4" />;
      case 'book_updated':
        return <Edit className="w-4 h-4" />;
      case 'book_completed':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'review_submitted':
        return <Star className="w-4 h-4" />;
      case 'goal_completed':
        return <Target className="w-4 h-4" />;
      case 'admin_settings':
        return <Settings className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const filteredActivities = activities.filter(act => {
    const matchesType = filterType === 'all' || act.type === filterType;
    const matchesSearch =
      act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (act.target && act.target.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="p-5 sm:p-7 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5" id="admin-recent-activities-section">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-xl font-black text-black">Recent Administrative & Scholar Activities</h3>
          </div>
          <p className="text-xs text-black font-semibold mt-0.5">
            Real-time chronological events including registrations, updates, completions, reviews, and configuration shifts.
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-black absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activities..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <button
            onClick={() => {
              if (onRefresh) onRefresh();
            }}
            className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
            title="Sync Activities"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-black">
        {[
          { id: 'all', label: 'All Activities' },
          { id: 'user_registered', label: 'New Users' },
          { id: 'book_added', label: 'Books Added' },
          { id: 'book_updated', label: 'Books Updated' },
          { id: 'book_completed', label: 'Completions' },
          { id: 'review_submitted', label: 'Reviews' },
          { id: 'goal_completed', label: 'Goals Met' },
          { id: 'admin_settings', label: 'Admin Settings' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id)}
            className={`px-3 py-1.5 rounded-xl border-2 transition-all whitespace-nowrap cursor-pointer ${
              filterType === tab.id
                ? 'bg-black text-white border-black'
                : 'bg-white text-black border-black/30 hover:border-black'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Activities Timeline List */}
      <div className="space-y-3">
        {filteredActivities.map((act) => (
          <div
            key={act.id}
            className="p-4 rounded-2xl border-2 border-black bg-white hover:bg-slate-50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center font-black shrink-0 border border-black">
                {getActivityIcon(act.type)}
              </div>

              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-sm text-black">
                    {act.title}
                  </span>
                  {act.target && (
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-black border border-black/20">
                      {act.target}
                    </span>
                  )}
                </div>
                <p className="text-xs text-black font-semibold">
                  {act.description}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-black font-bold mt-1">
                  <span>By <strong className="font-black underline">{act.actor}</strong> ({act.actorRole})</span>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/10">
              <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-black/70">
                <Clock className="w-3 h-3 text-black" />
                <span>{act.timestamp}</span>
              </div>
              <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                act.status === 'warning'
                  ? 'bg-slate-100 text-black border-black'
                  : 'bg-black text-white border-black'
              }`}>
                {act.type.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}

        {filteredActivities.length === 0 && (
          <div className="p-8 text-center rounded-2xl border-2 border-black bg-slate-50 space-y-2">
            <Activity className="w-8 h-8 text-black mx-auto" />
            <p className="font-black text-sm text-black">No activities found matching criteria.</p>
            <button
              onClick={() => {
                setFilterType('all');
                setSearchQuery('');
              }}
              className="text-xs font-black underline text-black cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
