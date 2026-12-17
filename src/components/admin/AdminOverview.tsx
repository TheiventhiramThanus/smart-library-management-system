import React from 'react';
import { AdminKpiCards, AdminKpiMetrics } from './AdminKpiCards';
import {
  AdminStatisticsPanels,
  UserStatisticsData,
  LibraryStatisticsData,
  ReadingActivityData
} from './AdminStatisticsPanels';
import { AdminPopularBooks } from './AdminPopularBooks';
import { AdminPopularCategories } from './AdminPopularCategories';
import { AdminActivityCharts } from './AdminActivityCharts';
import { AdminAiRecommendationOverview } from './AdminAiRecommendationOverview';
import { AdminRecentActivities } from './AdminRecentActivities';
import { DigitalLibraryPassCard } from '../common/DigitalLibraryPassCard';
import { useAuth } from '../../context/AuthContext';
import { Book, Category } from '../../types';

interface AdminOverviewProps {
  books: Book[];
  categories: Category[];
  totalAuthorsCount?: number;
  totalDigitalResourcesCount?: number;
  onSelectBook?: (bookId: string) => void;
  onSelectCategory?: (categoryId: string) => void;
  onSelectKpi?: (kpiKey: keyof AdminKpiMetrics) => void;
  onRefreshActivities?: () => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  books,
  categories,
  totalAuthorsCount = 28,
  totalDigitalResourcesCount = 1420,
  onSelectBook,
  onSelectCategory,
  onSelectKpi,
  onRefreshActivities
}) => {
  // 1. Calculate KPI metrics dynamically based on catalog and mock system numbers
  const totalPhysicalAndDigitalBooks = books.length;
  const availableCopiesCount = books.reduce((sum, b) => sum + (b.availableCopies || 0), 0);
  const totalCopiesCount = books.reduce((sum, b) => sum + (b.totalCopies || 0), 0);
  const currentlyBorrowed = Math.max(0, totalCopiesCount - availableCopiesCount);

  const kpiMetrics: AdminKpiMetrics = {
    totalUsers: 14280,
    activeUsers: 8940,
    newUsers: 342,
    totalBooks: totalPhysicalAndDigitalBooks,
    digitalResources: totalDigitalResourcesCount,
    booksCurrentlyReading: currentlyBorrowed > 0 ? currentlyBorrowed : 340,
    completedBooks: 18420,
    activeReadingTasks: 1240,
    activeGoals: 3890,
    totalAuthors: totalAuthorsCount,
    totalCategories: categories.length || 8
  };

  // 2. User Statistics
  const userStats: UserStatisticsData = {
    totalRegistered: 14280,
    activeUsers: 8940,
    newRegistrations: 342,
    suspendedUsers: 14,
    pendingVerification: 48,
    userGrowthPercentage: 18.4
  };

  // 3. Library Statistics
  const libraryStats: LibraryStatisticsData = {
    totalBooks: totalPhysicalAndDigitalBooks,
    availableBooks: availableCopiesCount || 36,
    currentlyBorrowed: currentlyBorrowed || 12,
    completedBooks: 18420,
    digitalBooks: totalDigitalResourcesCount,
    newBooksAdded: 24
  };

  // 4. Reading Activity
  const readingStats: ReadingActivityData = {
    dailySessions: 1840,
    weeklySessions: 11450,
    monthlyActivity: 46200,
    pagesRead: 489200,
    readingHours: 14250,
    completionRate: 84.6
  };

  const { currentUser } = useAuth();
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Official Admin Master QR Pass */}
      <DigitalLibraryPassCard
        name={currentUser?.name || 'Dr. Suwathi Admin'}
        memberId={currentUser?.membershipId || 'LIB-ADM-2024-0001'}
        role="admin"
        department={currentUser?.department || 'Library Executive Administration'}
        email={currentUser?.email || 'suvathi0914@gmail.com'}
        avatarUrl={currentUser?.avatar}
        compact
      />

      {/* 1. Primary 11 KPI Cards */}
      <AdminKpiCards metrics={kpiMetrics} onSelectKpi={onSelectKpi} />

      {/* 2. User Statistics, Library Statistics, Reading Activity Panels */}
      <AdminStatisticsPanels
        userStats={userStats}
        libraryStats={libraryStats}
        readingStats={readingStats}
      />

      {/* 3. Activity Charts (User Activity + Reading Activity) */}
      <AdminActivityCharts />

      {/* 4. Popular Books Table / Ranking */}
      <AdminPopularBooks books={books} onSelectBook={onSelectBook} />

      {/* 5. Popular Categories Domain Breakdown */}
      <AdminPopularCategories categories={categories} onSelectCategory={onSelectCategory} />

      {/* 6. AI Recommendation Overview & Telemetry */}
      <AdminAiRecommendationOverview books={books} onSelectBook={onSelectBook} />

      {/* 7. Recent Administrative & Scholar Activities Feed */}
      <AdminRecentActivities onRefresh={onRefreshActivities} />
    </div>
  );
};
