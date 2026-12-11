import React from 'react';
import {
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Clock,
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Bookmark,
  FileText,
  PlusCircle,
  Activity,
  Calendar,
  Layers,
  Award,
  Zap
} from 'lucide-react';

export interface UserStatisticsData {
  totalRegistered: number;
  activeUsers: number;
  newRegistrations: number;
  suspendedUsers: number;
  pendingVerification: number;
  userGrowthPercentage: number;
}

export interface LibraryStatisticsData {
  totalBooks: number;
  availableBooks: number;
  currentlyBorrowed: number;
  completedBooks: number;
  digitalBooks: number;
  newBooksAdded: number;
}

export interface ReadingActivityData {
  dailySessions: number;
  weeklySessions: number;
  monthlyActivity: number;
  pagesRead: number;
  readingHours: number;
  completionRate: number;
}

interface AdminStatisticsPanelsProps {
  userStats: UserStatisticsData;
  libraryStats: LibraryStatisticsData;
  readingStats: ReadingActivityData;
}

export const AdminStatisticsPanels: React.FC<AdminStatisticsPanelsProps> = ({
  userStats,
  libraryStats,
  readingStats
}) => {
  const activeUserPercent = Math.round((userStats.activeUsers / (userStats.totalRegistered || 1)) * 100);
  const availableBooksPercent = Math.round((libraryStats.availableBooks / (libraryStats.totalBooks || 1)) * 100);
  const borrowedPercent = Math.round((libraryStats.currentlyBorrowed / (libraryStats.totalBooks || 1)) * 100);

  return (
    <div className="space-y-6" id="admin-statistics-panels">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PANEL 1: USER STATISTICS */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5 flex flex-col justify-between" id="panel-user-statistics">
          <div>
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-black">User Statistics</h3>
                  <p className="text-[11px] text-black font-semibold">Scholar base & account standing</p>
                </div>
              </div>
              <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-slate-100 text-black border border-black/30">
                +{userStats.userGrowthPercentage}% MoM
              </span>
            </div>

            {/* Main Progress Bar: Active Users */}
            <div className="mt-4 p-3 rounded-2xl bg-slate-50 border-2 border-black">
              <div className="flex items-center justify-between text-xs font-black text-black mb-1.5">
                <span>Active User Engagement Rate</span>
                <span className="font-mono">{activeUserPercent}% Active</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full border border-black overflow-hidden">
                <div
                  className="h-full bg-black rounded-full transition-all duration-500"
                  style={{ width: `${activeUserPercent}%` }}
                />
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Total Registered</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {userStats.totalRegistered.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Active Users</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {userStats.activeUsers.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>New Registrations</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  +{userStats.newRegistrations}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending Verification</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {userStats.pendingVerification}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-black/15 flex items-center justify-between text-xs font-bold text-black">
            <div className="flex items-center gap-1.5">
              <UserX className="w-3.5 h-3.5 text-black" />
              <span>Suspended Accounts:</span>
            </div>
            <span className="font-mono font-black px-2 py-0.5 rounded bg-slate-100 border border-black/30">
              {userStats.suspendedUsers} accounts
            </span>
          </div>
        </div>

        {/* PANEL 2: LIBRARY STATISTICS */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5 flex flex-col justify-between" id="panel-library-statistics">
          <div>
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-black">Library Statistics</h3>
                  <p className="text-[11px] text-black font-semibold">Catalog volume & circulation ratios</p>
                </div>
              </div>
              <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-slate-100 text-black border border-black/30">
                {libraryStats.totalBooks} Titles
              </span>
            </div>

            {/* Multi-segment availability bar */}
            <div className="mt-4 p-3 rounded-2xl bg-slate-50 border-2 border-black">
              <div className="flex items-center justify-between text-xs font-black text-black mb-1.5">
                <span>Availability vs Borrowed Ratio</span>
                <span className="font-mono">{availableBooksPercent}% Available</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full border border-black overflow-hidden flex">
                <div
                  className="h-full bg-black"
                  style={{ width: `${availableBooksPercent}%` }}
                  title={`Available: ${libraryStats.availableBooks}`}
                />
                <div
                  className="h-full bg-slate-400"
                  style={{ width: `${borrowedPercent}%` }}
                  title={`Borrowed: ${libraryStats.currentlyBorrowed}`}
                />
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Total Books</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {libraryStats.totalBooks.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Available Copies</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {libraryStats.availableBooks.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Currently Borrowed</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {libraryStats.currentlyBorrowed.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Digital Books</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {libraryStats.digitalBooks.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-black/15 flex items-center justify-between text-xs font-bold text-black">
            <div className="flex items-center gap-1.5">
              <PlusCircle className="w-3.5 h-3.5 text-black" />
              <span>New Additions This Month:</span>
            </div>
            <span className="font-mono font-black px-2 py-0.5 rounded bg-black text-white">
              +{libraryStats.newBooksAdded} titles
            </span>
          </div>
        </div>

        {/* PANEL 3: READING ACTIVITY */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-black shadow-xs space-y-5 flex flex-col justify-between" id="panel-reading-activity">
          <div>
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-black">Reading Activity</h3>
                  <p className="text-[11px] text-black font-semibold">Scholar throughput & completion</p>
                </div>
              </div>
              <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-slate-100 text-black border border-black/30">
                {readingStats.completionRate}% Done
              </span>
            </div>

            {/* Reading completion meter */}
            <div className="mt-4 p-3 rounded-2xl bg-slate-50 border-2 border-black">
              <div className="flex items-center justify-between text-xs font-black text-black mb-1.5">
                <span>Curricular Completion Rate</span>
                <span className="font-mono">{readingStats.completionRate}%</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full border border-black overflow-hidden">
                <div
                  className="h-full bg-black rounded-full transition-all duration-500"
                  style={{ width: `${readingStats.completionRate}%` }}
                />
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Daily Sessions</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {readingStats.dailySessions.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Weekly Sessions</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {readingStats.weeklySessions.toLocaleString()}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Pages Read</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {(readingStats.pagesRead / 1000).toFixed(1)}k
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-black mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reading Hours</span>
                </div>
                <div className="text-xl font-black text-black font-mono">
                  {readingStats.readingHours.toLocaleString()}h
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-black/15 flex items-center justify-between text-xs font-bold text-black">
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-black" />
              <span>Monthly Total Reading:</span>
            </div>
            <span className="font-mono font-black px-2 py-0.5 rounded bg-slate-100 border border-black/30">
              {readingStats.monthlyActivity.toLocaleString()} readers
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
