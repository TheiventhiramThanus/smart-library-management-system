import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  History,
  Search,
  Filter,
  Trash2,
  BookOpen,
  Download,
  Star,
  Heart,
  Calendar,
  Clock,
  Play,
  ArrowUpDown,
  X,
  Sparkles
} from 'lucide-react';
import { Book } from '../../types';

interface ReadingHistorySectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ReadingHistorySection: React.FC<ReadingHistorySectionProps> = ({ navigate }) => {
  const { books, getBookById, myLibrary } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // History Category Tab
  const [activeCategory, setActiveCategory] = useState<
    'all' | 'opened' | 'read' | 'completed' | 'searches' | 'downloads' | 'reviews' | 'favorites'
  >('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'this_week' | 'this_month'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'duration' | 'progress'>('recent');

  // Initial mock history records
  const [historyRecords, setHistoryRecords] = useState([
    {
      id: 'hist-1',
      bookId: 'book-1',
      type: 'read',
      lastPage: 142,
      totalPages: 320,
      percentage: 44,
      date: '2026-08-16T22:30:00Z',
      durationMinutes: 45,
      notes: 'Read Chapter 4: Data Models & Query Languages'
    },
    {
      id: 'hist-2',
      bookId: 'book-2',
      type: 'completed',
      lastPage: 280,
      totalPages: 280,
      percentage: 100,
      date: '2026-08-15T19:15:00Z',
      durationMinutes: 90,
      notes: 'Completed full reading and submitted 5-star review'
    },
    {
      id: 'hist-3',
      bookId: 'book-3',
      type: 'opened',
      lastPage: 18,
      totalPages: 450,
      percentage: 4,
      date: '2026-08-14T14:10:00Z',
      durationMinutes: 15,
      notes: 'Opened Introduction & Chapter 1 Overview'
    },
    {
      id: 'hist-4',
      bookId: 'book-4',
      type: 'downloads',
      lastPage: 1,
      totalPages: 240,
      percentage: 0,
      date: '2026-08-13T11:00:00Z',
      durationMinutes: 0,
      notes: 'Downloaded offline encrypted EPUB edition'
    },
    {
      id: 'hist-5',
      bookId: 'book-5',
      type: 'reviews',
      lastPage: 320,
      totalPages: 320,
      percentage: 100,
      date: '2026-08-12T16:45:00Z',
      durationMinutes: 60,
      notes: 'Rated 4.9 stars: Outstanding distributed systems text.'
    },
    {
      id: 'hist-6',
      bookId: 'book-6',
      type: 'favorites',
      lastPage: 85,
      totalPages: 200,
      percentage: 42,
      date: '2026-08-10T09:20:00Z',
      durationMinutes: 30,
      notes: 'Added to favorites repository.'
    }
  ]);

  const handleRemoveRecord = (id: string) => {
    setHistoryRecords(prev => prev.filter(r => r.id !== id));
    showToast('Record Removed', 'Removed historical reading log.', 'info');
  };

  const handleClearHistory = () => {
    setHistoryRecords([]);
    showToast('History Cleared', 'All reading activity logs have been cleared.', 'info');
  };

  // Filtered & Sorted records
  const filteredRecords = useMemo(() => {
    return historyRecords.filter(rec => {
      const book = getBookById(rec.bookId);
      if (!book) return false;

      // Category tab
      if (activeCategory !== 'all' && rec.type !== activeCategory) {
        return false;
      }

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = book.title.toLowerCase().includes(q);
        const matchAuthor = book.author.toLowerCase().includes(q);
        const matchNotes = rec.notes.toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchNotes) return false;
      }

      // Category Filter
      if (categoryFilter !== 'all' && book.category !== categoryFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'duration') return b.durationMinutes - a.durationMinutes;
      if (sortBy === 'progress') return b.percentage - a.percentage;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [historyRecords, activeCategory, searchQuery, categoryFilter, sortBy, getBookById]);

  return (
    <div className="space-y-6" id="reading-history-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <History className="w-4 h-4 text-white" />
              21. Complete Scholastic Activity History
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Reading Audit Log & Session History</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Chronological log of books opened, sessions recorded, downloads, reviews submitted, and favorites.
            </p>
          </div>

          <button
            onClick={handleClearHistory}
            className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        </div>

        {/* Category Tabs */}
        <div className="pt-2 border-t border-neutral-800 flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Activity' },
            { id: 'read', label: 'Books Read' },
            { id: 'opened', label: 'Books Opened' },
            { id: 'completed', label: 'Books Completed' },
            { id: 'downloads', label: 'Downloads' },
            { id: 'reviews', label: 'Reviews' },
            { id: 'favorites', label: 'Favorites' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-white text-black border-white'
                  : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar: Search, Filters, Sort */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search past activity, book titles, notes..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="all">All Subjects</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="recent">Most Recent Date</option>
            <option value="duration">Longest Duration</option>
            <option value="progress">Highest Progress %</option>
          </select>
        </div>
      </div>

      {/* History Records List */}
      {filteredRecords.length > 0 ? (
        <div className="space-y-3">
          {filteredRecords.map(rec => {
            const book = getBookById(rec.bookId);
            if (!book) return null;

            return (
              <div
                key={rec.id}
                className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-14 h-20 object-cover rounded-lg shadow border border-black shrink-0 cursor-pointer"
                    onClick={() => navigate('book', book.id)}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                        {rec.type}
                      </span>
                      <span className="text-xs text-neutral-600 font-bold">
                        {new Date(rec.date).toLocaleDateString()} at {new Date(rec.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <h4
                      onClick={() => navigate('book', book.id)}
                      className="font-black text-sm text-black truncate cursor-pointer hover:underline"
                    >
                      {book.title}
                    </h4>
                    <p className="text-xs text-neutral-700 font-medium">"{rec.notes}"</p>
                  </div>
                </div>

                {/* Progress & Duration Details */}
                <div className="w-full md:w-48 space-y-1 text-xs font-mono font-black text-black">
                  <div className="flex items-center justify-between">
                    <span>Page {rec.lastPage} / {rec.totalPages}</span>
                    <span>{rec.percentage}%</span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border border-black">
                    <div className="h-full bg-black" style={{ width: `${rec.percentage}%` }} />
                  </div>
                  <div className="text-[11px] text-neutral-600 font-bold pt-0.5">
                    ⏱️ {rec.durationMinutes} Minutes Session
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
                  <button
                    onClick={() => openReader(book)}
                    className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Resume</span>
                  </button>
                  <button
                    onClick={() => handleRemoveRecord(rec.id)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Remove Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <History className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No history records match this view</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Reading activity will automatically log as you study and browse digital volumes.
          </p>
        </div>
      )}
    </div>
  );
};
