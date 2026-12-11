import React, { useState } from 'react';
import { useTaskGoal } from '../context/TaskGoalContext';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Trophy,
  Flame,
  Star,
  Users,
  CheckCircle2,
  Lock,
  Sparkles,
  Shield,
  Medal,
  BookOpen,
  Zap,
  Bookmark,
  Target
} from 'lucide-react';
import { LEADERBOARD } from '../data/mockReadingData';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';

interface AchievementsLeaderboardPageProps {
  navigate: (route: string, param?: string) => void;
}

export const AchievementsLeaderboardPage: React.FC<AchievementsLeaderboardPageProps> = ({ navigate }) => {
  const { achievements, userStats } = useTaskGoal();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'achievements' | 'leaderboard'>('achievements');

  const earnedCount = achievements.filter(a => a.isEarned || !!a.unlockedAt).length;

  const renderBadgeIcon = (badge: any) => {
    if (badge.icon) return <span className="text-2xl">{badge.icon}</span>;
    switch (badge.iconName) {
      case 'Flame':
        return <Flame className="w-7 h-7 text-black fill-black" />;
      case 'BookOpen':
        return <BookOpen className="w-7 h-7 text-black" />;
      case 'Zap':
        return <Zap className="w-7 h-7 text-black fill-black" />;
      case 'Target':
        return <Target className="w-7 h-7 text-black" />;
      default:
        return <Award className="w-7 h-7 text-black" />;
    }
  };

  return (
    <DashboardWrapper currentView="achievements" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Trophy className="w-3.5 h-3.5" />
              Scholastic Honors & Gamification
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Achievements & Leaderboard
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Earn scholastic badges, unlock reading milestones, and compete on the university leaderboard.
            </p>
          </div>

          {/* User Rank Card */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border-2 border-black shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-black text-sm">
              #4
            </div>
            <div>
              <div className="text-xs font-black text-black">{currentUser?.name || 'Alex Morgan'}</div>
              <div className="text-[11px] text-black font-bold">{userStats?.totalPoints ?? 2450} Points • {earnedCount} Badges</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('achievements')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all border-2 border-black cursor-pointer ${
              activeTab === 'achievements'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            Earned Badges & Milestones ({earnedCount}/{achievements.length})
          </button>

          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all border-2 border-black cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4" />
            University Scholar Leaderboard
          </button>
        </div>

        {/* SECTION 1: ACHIEVEMENTS */}
        {activeTab === 'achievements' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map(badge => {
              const isUnlocked = badge.isEarned || !!badge.unlockedAt;
              return (
                <div
                  key={badge.id}
                  className={`p-6 rounded-3xl border-2 border-black transition-all flex flex-col justify-between space-y-4 hover:shadow-md ${
                    isUnlocked
                      ? 'bg-white shadow-sm'
                      : 'bg-white opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 border-2 border-black ${
                        isUnlocked
                          ? 'bg-slate-50 text-black'
                          : 'bg-slate-100 text-black/40'
                      }`}
                    >
                      {renderBadgeIcon(badge)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-black text-white">
                          {badge.category}
                        </span>
                        <span className="text-xs font-black text-black font-mono">+{badge.points} pts</span>
                      </div>

                      <h3 className="font-black text-sm text-black mt-1.5">{badge.title}</h3>
                      <p className="text-xs text-black leading-relaxed mt-0.5">{badge.description}</p>
                    </div>
                  </div>

                  {/* Progress or Earned Status */}
                  <div className="pt-3 border-t-2 border-black">
                    {isUnlocked ? (
                      <div className="flex items-center justify-between text-xs font-black text-black">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Earned on {badge.unlockedAt || badge.earnedDate || '2024-03-01'}
                        </span>
                        <span>Unlocked</span>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-black text-black">
                          <span className="flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5" /> Progress: {badge.progress} / {badge.maxProgress}
                          </span>
                          <span className="font-black font-mono">
                            {Math.round((badge.progress / badge.maxProgress) * 100)}%
                          </span>
                        </div>
                        <div className="h-2.5 bg-white rounded-full overflow-hidden border-2 border-black">
                          <div
                            className="h-full bg-black rounded-full"
                            style={{ width: `${(badge.progress / badge.maxProgress) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SECTION 2: LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b-2 border-black">
              <div>
                <h3 className="font-black text-lg text-black">
                  Monthly Scholastic Standings
                </h3>
                <p className="text-xs text-black font-medium">Calculated based on verified reading logs, pages, and quiz completions.</p>
              </div>
              <span className="text-xs font-mono font-black text-white px-3 py-1 rounded-full bg-black">
                Season: August 2026
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                    <th className="pb-3 pl-2">Rank</th>
                    <th className="pb-3">Scholar</th>
                    <th className="pb-3">Department</th>
                    <th className="pb-3">Streak</th>
                    <th className="pb-3">Pages Read</th>
                    <th className="pb-3">Badges</th>
                    <th className="pb-3 pr-2 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-black/10">
                  {LEADERBOARD.map(user => {
                    const isCurrent = user.id === currentUser.id;
                    return (
                      <tr
                        key={user.id}
                        className={`hover:bg-slate-100 transition-colors ${
                          isCurrent ? 'bg-slate-100 font-black' : ''
                        }`}
                      >
                        <td className="py-4 pl-2 font-mono font-black">
                          {user.rank === 1 && <span className="text-base font-black">🥇 #1</span>}
                          {user.rank === 2 && <span className="text-base font-black">🥈 #2</span>}
                          {user.rank === 3 && <span className="text-base font-black">🥉 #3</span>}
                          {user.rank > 3 && <span className="text-black font-black">#{user.rank}</span>}
                        </td>

                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-8 h-8 rounded-xl object-cover border-2 border-black"
                            />
                            <div>
                              <span className="font-black text-black">
                                {user.name} {isCurrent && '(You)'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 font-bold text-black">{user.department}</td>

                        <td className="py-4">
                          <span className="flex items-center gap-1 font-black text-black">
                            <Flame className="w-3.5 h-3.5 fill-black" /> {user.streakDays}d
                          </span>
                        </td>

                        <td className="py-4 font-mono font-black text-black">
                          {user.pagesRead.toLocaleString()} p
                        </td>

                        <td className="py-4 font-black text-black">
                          {user.badgesCount} Badges
                        </td>

                        <td className="py-4 pr-2 text-right font-mono font-black text-black">
                          {user.points.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
};
