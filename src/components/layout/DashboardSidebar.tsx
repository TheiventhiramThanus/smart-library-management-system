import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Clock,
  Highlighter,
  ListTodo,
  BarChart3,
  Award,
  Users,
  Sparkles,
  Settings,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface DashboardSidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ currentView, onNavigate }) => {
  const { currentUser } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, badge: '' },
    { id: 'my-library', label: 'My Library', icon: BookOpen, badge: '4' },
    { id: 'loans', label: 'Loans & Due Dates', icon: Clock, badge: '2 Active' },
    { id: 'notes', label: 'Notes & Citations', icon: Highlighter, badge: '' },
    { id: 'tasks-goals', label: 'Tasks & Goals', icon: ListTodo, badge: '3 Tasks' },
    { id: 'analytics', label: 'Reading Analytics', icon: BarChart3, badge: '' },
    { id: 'achievements', label: 'Achievements', icon: Award, badge: '#4' },
    { id: 'study-groups', label: 'Study Circles', icon: Users, badge: '2 Groups' },
    { id: 'ai-recommendations', label: 'AI Study Pathways', icon: Sparkles, badge: 'AI' },
    { id: 'settings', label: 'Settings', icon: Settings, badge: '' },
  ];

  return (
    <div className="w-full shrink-0 bg-transparent flex flex-col justify-between h-full p-3.5 sm:p-4 select-none overflow-hidden">
      {/* Top Header & Navigation */}
      <div className="space-y-4">
        <div className="px-2 pt-1 pb-2.5 border-b border-black/10">
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900 text-sm sm:text-base tracking-tight uppercase">
              Student Dashboard
            </span>
            <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-slate-900 text-white shadow-xs">
              PORTAL
            </span>
          </div>
          <p className="text-[11px] text-slate-600 font-medium mt-0.5">
            Academic Research & Learning Hub
          </p>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1" aria-label="Student Navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Match currentView with item.id or alias (e.g. preferences -> settings)
            const isActive =
              currentView === item.id ||
              (item.id === 'settings' && currentView === 'preferences') ||
              (item.id === 'loans' && currentView === 'student-loans') ||
              (item.id === 'notes' && currentView === 'student-notes');

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md backdrop-blur-md'
                    : 'text-slate-800 bg-white/50 border-white/60 hover:border-black/20 hover:bg-white/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full border ${
                      isActive
                        ? 'bg-white/20 text-white border-white/30'
                        : 'bg-slate-900 text-white border-transparent'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Scholar Mini Card */}
      <div className="pt-3 border-t border-black/10">
        <div
          onClick={() => onNavigate('settings')}
          className="p-2.5 rounded-2xl border border-white/80 bg-white/70 backdrop-blur-md hover:bg-white transition-colors cursor-pointer flex items-center gap-3 shadow-xs"
        >
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
            alt={currentUser?.name || 'Scholar'}
            className="w-7 h-7 rounded-xl object-cover ring-1 ring-black/10 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-black text-slate-900 truncate">{currentUser?.name || 'Alex Morgan'}</div>
            <div className="text-[10px] text-slate-500 font-bold truncate">{currentUser?.membershipId || 'SCH-88421-CS'}</div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-700 shrink-0" />
        </div>
      </div>
    </div>
  );
};
