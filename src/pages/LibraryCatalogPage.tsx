import React, { useState, useMemo } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { BookCard } from '../components/books/BookCard';
import { CATEGORIES } from '../data/mockBooks';
import {
  Search,
  Filter,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Sparkles,
  RotateCcw,
  Star,
  Check,
  ChevronDown,
  BookOpen,
  ArrowUpDown
} from 'lucide-react';
import { Book } from '../types';

interface LibraryCatalogPageProps {
  navigate: (route: string, param?: string) => void;
  initialFilter?: string;
  onOpenAISearch: () => void;
}

export const LibraryCatalogPage: React.FC<LibraryCatalogPageProps> = ({
  navigate,
  initialFilter,
  onOpenAISearch
}) => {
  const { books } = useLibrary();

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (initialFilter && initialFilter.startsWith('cat:')) {
      return initialFilter.replace('cat:', '');
    }
    return 'All Categories';
  });
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'rating' | 'newest' | 'reviews' | 'title' | 'pages'>('rating');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter & Sort Logic
  const filteredBooks = useMemo(() => {
    return (books || [])
      .filter(book => {
        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = (book.title || '').toLowerCase().includes(q);
          const matchAuthor = (book.author || '').toLowerCase().includes(q);
          const matchIsbn = (book.isbn || '').toLowerCase().includes(q);
          const matchTag = (book.tags || []).some(t => (t || '').toLowerCase().includes(q));
          if (!matchTitle && !matchAuthor && !matchIsbn && !matchTag) return false;
        }

        // Category
        if (selectedCategory !== 'All Categories' && book.category !== selectedCategory) {
          return false;
        }

        // Difficulty
        if (selectedDifficulty !== 'All' && book.difficulty !== selectedDifficulty) {
          return false;
        }

        // Format
        if (selectedFormat !== 'All' && book.format !== selectedFormat) {
          return false;
        }

        // Rating
        if (minRating > 0 && (book.rating || 0) < minRating) {
          return false;
        }

        // Availability
        if (onlyAvailable && (!book.isAvailable || (book.availableCopies || 0) <= 0)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'newest') return (b.publishYear || 0) - (a.publishYear || 0);
        if (sortBy === 'reviews') return (b.reviewCount || 0) - (a.reviewCount || 0);
        if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
        if (sortBy === 'pages') return (b.pages || 0) - (a.pages || 0);
        return 0;
      });
  }, [books, searchQuery, selectedCategory, selectedDifficulty, selectedFormat, minRating, onlyAvailable, sortBy]);

  // Paginated books
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage) || 1;
  const paginatedBooks = filteredBooks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedDifficulty('All');
    setSelectedFormat('All');
    setMinRating(0);
    setOnlyAvailable(false);
    setSortBy('rating');
    setCurrentPage(1);
  };

  const activeFilterCount =
    (selectedCategory !== 'All Categories' ? 1 : 0) +
    (selectedDifficulty !== 'All' ? 1 : 0) +
    (selectedFormat !== 'All' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (onlyAvailable ? 1 : 0);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-8 space-y-8 bg-white text-black">
      {/* Header & Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b-2 border-black">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black text-black text-xs font-bold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Smart Academic & Literature Catalog
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
            Library Catalog
          </h1>
          <p className="text-xs sm:text-sm text-black font-medium mt-1">
            Browse, filter, and read across {books.length} curated volumes with verified metadata.
          </p>
        </div>

        {/* AI Prompt banner trigger */}
        <button
          onClick={onOpenAISearch}
          className="px-4 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all self-start md:self-auto border-2 border-black"
        >
          <Sparkles className="w-4 h-4" />
          Natural AI Query
        </button>
      </div>

      {/* Main Search Bar & View Controls Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-black absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by book title, author, ISBN, or topic tag..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-black text-sm focus:outline-none focus:ring-2 focus:ring-black text-black placeholder-black/50 shadow-sm"
            />
          </div>

          {/* Toggle Filter Drawer button */}
          <button
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className={`px-4 py-2.5 rounded-xl border-2 border-black text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              showFilterDrawer || activeFilterCount > 0
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          {/* Sort By Dropdown */}
          <div className="relative shrink-0 w-full sm:w-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white border-2 border-black text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black shadow-sm cursor-pointer"
            >
              <option value="rating">Top Rated (★)</option>
              <option value="newest">Newest Published</option>
              <option value="reviews">Most Reviews</option>
              <option value="title">Title (A to Z)</option>
              <option value="pages">Length (Pages)</option>
            </select>
          </div>

          {/* Grid / List View Toggle */}
          <div className="flex items-center p-1 bg-white rounded-xl border-2 border-black shrink-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-black text-white shadow-sm'
                  : 'text-black hover:bg-slate-100'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-black text-white shadow-sm'
                  : 'text-black hover:bg-slate-100'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Horizontal Quick Scroller */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2 border-black ${
                selectedCategory === cat
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Collapsible Advanced Filters Tray */}
        {showFilterDrawer && (
          <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-black" />
                Advanced Multi-Criteria Filters
              </h4>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-bold text-black hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset all filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              {/* Difficulty */}
              <div>
                <label className="font-bold text-black block mb-1.5">Reading Level</label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => {
                    setSelectedDifficulty(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-2.5 rounded-xl bg-white border-2 border-black font-bold text-black"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              {/* Format */}
              <div>
                <label className="font-bold text-black block mb-1.5">Resource Format</label>
                <select
                  value={selectedFormat}
                  onChange={(e) => {
                    setSelectedFormat(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-2.5 rounded-xl bg-white border-2 border-black font-bold text-black"
                >
                  <option value="All">All Formats</option>
                  <option value="ebook">Digital E-Book</option>
                  <option value="physical">Physical Book</option>
                  <option value="pdf">PDF Document</option>
                  <option value="audiobook">Audio Edition</option>
                </select>
              </div>

              {/* Min Rating */}
              <div>
                <label className="font-bold text-black block mb-1.5">Minimum Rating</label>
                <select
                  value={minRating}
                  onChange={(e) => {
                    setMinRating(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full p-2.5 rounded-xl bg-white border-2 border-black font-bold text-black"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5+ Stars</option>
                  <option value={4.8}>4.8+ Stars</option>
                  <option value={4.9}>4.9+ Top Tier</option>
                </select>
              </div>

              {/* Only Available Toggle */}
              <div className="flex items-end">
                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-white border-2 border-black w-full cursor-pointer font-bold select-none text-black">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => {
                      setOnlyAvailable(e.target.checked);
                      setCurrentPage(1);
                    }}
                    className="accent-black rounded"
                  />
                  <span>Available Copies Only</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filteredBooks.length}</strong> books
          {selectedCategory !== 'All Categories' && ` in ${selectedCategory}`}
        </span>
        <span>Page {currentPage} of {totalPages}</span>
      </div>

      {/* Books Display Grid or List */}
      {paginatedBooks.length > 0 ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
              : 'flex flex-col gap-4'
          }
        >
          {paginatedBooks.map(book => (
            <BookCard
              key={book.id}
              book={book}
              viewMode={viewMode}
              onSelectBook={(id) => navigate('book', id)}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No books found matching your criteria
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search terms, clearing filter restrictions, or using our AI Natural Query engine.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
            <button
              key={num}
              onClick={() => setCurrentPage(num)}
              className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                currentPage === num
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {num}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
