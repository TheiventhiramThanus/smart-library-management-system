import React, { useState } from 'react';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Trophy,
  Award,
  Flame,
  Star,
  Zap,
  BookOpen,
  Moon,
  Crown,
  CheckCircle2,
  Lock,
  Share2,
  Sparkles,
  Layers
} from 'lucide-react';

interface AchievementsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({ navigate }) => {
  const { userStats } = useTaskGoal();
  const { showToast } = useNotification();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const badges = [
    {
      id: 'b1',
      title: 'First Book Read',
      desc: 'Complete reading your first digital volume in the university library.',
      icon: BookOpen,
      unlocked: true,
      unlockedDate: 'Jan 12, 2026',
      progress: 100,
      points: 50,
      category: 'Milestone'
    },
    {
      id: 'b2',
      title: 'Speed Reader',
      desc: 'Sustain 50 pages/day pace for a full consecutive week.',
      icon: Zap,
      unlocked: true,
      unlockedDate: 'Feb 03, 2026',
      progress: 100,
      points: 150,
      category: 'Velocity'
    },
    {
      id: 'b3',
      title: 'Bookworm',
      desc: 'Complete reading 10 full academic books.',
      icon: Award,
      unlocked: true,
      unlockedDate: 'Apr 18, 2026',
      progress: 100,
      points: 200,
      category: 'Volume'
    },
    {
      id: 'b4',
      title: 'Night Owl',
      desc: 'Log active reading telemetry after 10:00 PM for 5 sessions.',
      icon: Moon,
      unlocked: true,
      unlockedDate: 'May 20, 2026',
      progress: 100,
      points: 100,
      category: 'Habit'
    },
    {
      id: 'b5',
      title: 'Consistency King',
      desc: 'Maintain a 30-day consecutive active reading streak.',
      icon: Flame,
      unlocked: false,
      unlockedDate: null,
      progress: 46, // 14 / 30
      points: 300,
      category: 'Habit'
    },
    {
      id: 'b6',
      title: 'Genre Master',
      desc: 'Read 5 comprehensive books in the Computer Science category.',
      icon: Layers,
      unlocked: true,
      unlockedDate: 'Jun 05, 2026',
      progress: 100,
      points: 250,
      category: 'Mastery'
    },
    {
      id: 'b7',
      title: 'Scholastic Critic',
      desc: 'Submit 5 in-depth, verified book critiques and reviews.',
      icon: Star,
      unlocked: false,
      unlockedDate: null,
      progress: 60, // 3 / 5
      points: 150,
      category: 'Community'
    },
    {
      id: 'b8',
      title: 'Goal Crusher',
      desc: 'Successfully complete 3 quantitative reading goals.',
      icon: Trophy,
      unlocked: true,
      unlockedDate: 'Jul 22, 2026',
      progress: 100,
      points: 250,
      category: 'Goals'
    },
    {
      id: 'b9',
      title: 'Marathon Reader',
      desc: 'Surpass 2,500 total pages read across all library volumes.',
      icon: Crown,
      unlocked: true,
      unlockedDate: 'Aug 01, 2026',
      progress: 100,
      points: 300,
      category: 'Volume'
    },
    {
      id: 'b10',
      title: 'Grand Scholar',
      desc: 'Read 25 complete academic books in one academic calendar year.',
      icon: Crown,
      unlocked: false,
      unlockedDate: null,
      progress: 72, // 18 / 25
      points: 500,
      category: 'Elite'
    }
  ];

  const totalPoints = badges.filter(b => b.unlocked).reduce((acc, b) => acc + b.points, 0);
  const unlockedCount = badges.filter(b => b.unlocked).length;
  const lockedCount = badges.filter(b => !b.unlocked).length;

  const filteredBadges = badges.filter(b => {
    if (activeFilter === 'unlocked') return b.unlocked;
    if (activeFilter === 'locked') return !b.unlocked;
    return true;
  });

  const handleShareBadge = (badge: typeof badges[0]) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`I unlocked the "${badge.title}" achievement on the University Academic Portal! (${badge.points} XP)`);
      showToast('Achievement Shared', `Badge "${badge.title}" copied to clipboard!`, 'success');
    }
  };

  return (
    <div className="space-y-6" id="achievements-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Trophy className="w-4 h-4 text-white" />
              25. Gamification & Scholastic Badges
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Honors, Badges & Rank</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Empirical milestones honoring volume reading, speed streaks, and critical review participation.
            </p>
          </div>

          {/* Level Rank Badge */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <Crown className="w-8 h-8 text-white" />
            <div>
              <div className="text-[10px] text-neutral-400 font-bold uppercase">Current Rank</div>
              <div className="text-sm font-black text-white">Level 7 Grand Scholar</div>
              <div className="text-[10px] text-neutral-300 font-mono font-bold">{totalPoints} Total XP</div>
            </div>
          </div>
        </div>

        {/* Achievement Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-neutral-800">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Total Badges</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{badges.length}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Unlocked Badges</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{unlockedCount}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Locked Badges</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{lockedCount}</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Earned Points</div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{totalPoints} XP</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'unlocked', 'locked'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-black capitalize transition-all border-2 cursor-pointer ${
              activeFilter === tab
                ? 'bg-black text-white border-black shadow-sm'
                : 'bg-white text-black border-neutral-200 hover:border-black'
            }`}
          >
            {tab} Badges ({tab === 'all' ? badges.length : tab === 'unlocked' ? unlockedCount : lockedCount})
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map(badge => {
          const Icon = badge.icon;

          return (
            <div
              key={badge.id}
              className={`p-5 rounded-2xl border-2 border-black flex flex-col justify-between space-y-4 shadow-xs transition-all ${
                badge.unlocked ? 'bg-white hover:bg-neutral-50' : 'bg-neutral-100 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-2xl border-2 border-black ${
                    badge.unlocked ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-600'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-black text-white">
                      +{badge.points} XP
                    </span>
                    <span className="text-[9px] text-neutral-600 font-bold uppercase mt-1">
                      {badge.category}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-black text-base text-black flex items-center gap-1.5">
                    <span>{badge.title}</span>
                    {!badge.unlocked && <Lock className="w-3.5 h-3.5 text-neutral-500" />}
                  </h3>
                  <p className="text-xs text-neutral-700 mt-1 leading-relaxed">{badge.desc}</p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1 bg-neutral-50 p-2.5 rounded-xl border border-black">
                  <div className="flex items-center justify-between text-[11px] font-mono font-black text-black">
                    <span>{badge.unlocked ? 'Unlocked' : 'In Progress'}</span>
                    <span>{badge.progress}%</span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border border-black">
                    <div className="h-full bg-black transition-all" style={{ width: `${badge.progress}%` }} />
                  </div>
                </div>
              </div>

              {/* Footer / Unlocked date / Share */}
              <div className="flex items-center justify-between pt-2 border-t border-black text-xs">
                {badge.unlocked ? (
                  <>
                    <span className="font-mono text-neutral-600 text-[11px]">
                      Earned on {badge.unlockedDate}
                    </span>
                    <button
                      onClick={() => handleShareBadge(badge)}
                      className="p-1.5 rounded-lg border border-black bg-white hover:bg-neutral-100 cursor-pointer"
                      title="Share Achievement"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <span className="text-neutral-500 font-bold italic text-[11px]">
                    Locked achievement
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
