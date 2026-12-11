import React from 'react';
import {
  Users,
  UserCheck,
  UserPlus,
  BookOpen,
  FileText,
  Bookmark,
  CheckCircle2,
  ListTodo,
  Target,
  Sparkles,
  Layers,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';

export interface AdminKpiMetrics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  totalBooks: number;
  digitalResources: number;
  booksCurrentlyReading: number;
  completedBooks: number;
  activeReadingTasks: number;
  activeGoals: number;
  totalAuthors: number;
  totalCategories: number;
}

interface AdminKpiCardsProps {
  metrics: AdminKpiMetrics;
  onSelectKpi?: (kpiKey: keyof AdminKpiMetrics) => void;
}

export const AdminKpiCards: React.FC<AdminKpiCardsProps> = ({ metrics, onSelectKpi }) => {
  const cards = [
    {
      key: 'totalUsers' as keyof AdminKpiMetrics,
      label: 'Total Users',
      value: metrics.totalUsers.toLocaleString(),
      change: '+14.2% MoM',
      subText: 'Registered scholars & staff',
      icon: Users,
      badge: 'Active Base'
    },
    {
      key: 'activeUsers' as keyof AdminKpiMetrics,
      label: 'Active Users',
      value: metrics.activeUsers.toLocaleString(),
      change: `${Math.round((metrics.activeUsers / (metrics.totalUsers || 1)) * 100)}% online`,
      subText: 'Engaged in past 30 days',
      icon: UserCheck,
      badge: 'DAU/MAU'
    },
    {
      key: 'newUsers' as keyof AdminKpiMetrics,
      label: 'New Users',
      value: `+${metrics.newUsers}`,
      change: 'This week',
      subText: 'New registrations',
      icon: UserPlus,
      badge: '+18% trend'
    },
    {
      key: 'totalBooks' as keyof AdminKpiMetrics,
      label: 'Total Books',
      value: metrics.totalBooks.toLocaleString(),
      change: 'Catalog volumes',
      subText: 'Physical & digital titles',
      icon: BookOpen,
      badge: 'Inventory'
    },
    {
      key: 'digitalResources' as keyof AdminKpiMetrics,
      label: 'Digital Resources',
      value: metrics.digitalResources.toLocaleString(),
      change: 'E-Books & Papers',
      subText: 'DOI & open access journals',
      icon: FileText,
      badge: 'E-Library'
    },
    {
      key: 'booksCurrentlyReading' as keyof AdminKpiMetrics,
      label: 'Books Currently Reading',
      value: metrics.booksCurrentlyReading.toLocaleString(),
      change: 'Active sessions',
      subText: 'Concurrent reading streams',
      icon: Bookmark,
      badge: 'Circulation'
    },
    {
      key: 'completedBooks' as keyof AdminKpiMetrics,
      label: 'Completed Books',
      value: metrics.completedBooks.toLocaleString(),
      change: '100% finished',
      subText: 'Graduated reading milestones',
      icon: CheckCircle2,
      badge: 'Milestones'
    },
    {
      key: 'activeReadingTasks' as keyof AdminKpiMetrics,
      label: 'Active Reading Tasks',
      value: metrics.activeReadingTasks.toLocaleString(),
      change: 'In-flight tasks',
      subText: 'Chapter assignments & notes',
      icon: ListTodo,
      badge: 'Workflow'
    },
    {
      key: 'activeGoals' as keyof AdminKpiMetrics,
      label: 'Active Goals',
      value: metrics.activeGoals.toLocaleString(),
      change: 'User milestones',
      subText: 'Weekly & monthly targets',
      icon: Target,
      badge: 'Commitment'
    },
    {
      key: 'totalAuthors' as keyof AdminKpiMetrics,
      label: 'Total Authors',
      value: metrics.totalAuthors.toLocaleString(),
      change: 'Scholars & Pioneers',
      subText: 'Verified academic creators',
      icon: Sparkles,
      badge: 'Faculty'
    },
    {
      key: 'totalCategories' as keyof AdminKpiMetrics,
      label: 'Total Categories',
      value: metrics.totalCategories.toLocaleString(),
      change: 'Academic disciplines',
      subText: 'Curated taxonomy domains',
      icon: Layers,
      badge: 'Taxonomy'
    }
  ];

  return (
    <div className="space-y-4" id="admin-kpi-section">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-black tracking-tight flex items-center gap-2">
            <span>Primary Key Performance Indicators</span>
            <span className="text-xs font-mono font-black px-2 py-0.5 rounded-full bg-black text-white">
              11 Core Metrics
            </span>
          </h2>
          <p className="text-xs text-black font-semibold mt-0.5">
            Real-time telemetry across users, library assets, reading engagement, and academic taxonomies.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const isHighlight = idx === 0 || idx === 3;
          return (
            <div
              key={card.key}
              onClick={() => onSelectKpi && onSelectKpi(card.key)}
              className={`p-4 rounded-2xl border-2 border-black bg-white shadow-xs hover:shadow-md transition-all cursor-pointer group relative flex flex-col justify-between ${
                isHighlight ? 'sm:col-span-1 border-black bg-white' : ''
              }`}
              id={`kpi-card-${card.key}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-black truncate">
                    {card.label}
                  </span>
                  <div className="p-1.5 rounded-lg bg-black text-white group-hover:scale-110 transition-transform shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="text-2xl sm:text-3xl font-black text-black tracking-tight my-1">
                  {card.value}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-black/15 flex items-center justify-between text-[11px]">
                <span className="font-bold text-black truncate">{card.subText}</span>
                <span className="font-mono font-black text-black bg-slate-100 px-1.5 py-0.5 rounded text-[10px] shrink-0 border border-black/20">
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
