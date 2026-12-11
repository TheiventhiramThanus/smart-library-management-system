import React, { useState, useMemo } from 'react';
import {
  Cpu,
  Code2,
  Atom,
  Briefcase,
  GraduationCap,
  BookOpen,
  Feather,
  Landmark,
  Brain,
  Layers,
  Search,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Star,
  BookMarked,
  Users,
  Flame,
  Clock,
  Compass,
  CheckCircle2,
  Filter,
  TrendingUp,
  Bookmark,
  Share2,
  ExternalLink
} from 'lucide-react';
import { FEATURED_CATEGORIES } from '../data/mockCategories';
import { MOCK_AUTHORS } from '../data/mockAuthors';
import { useLibrary } from '../context/LibraryContext';
import { useReader } from '../context/ReaderContext';
import { useNotification } from '../context/NotificationContext';
import { Category, Book, Author } from '../types';

interface CategoriesPageProps {
  navigate: (route: string, param?: string) => void;
  initialCategoryId?: string;
  onOpenAISearch?: () => void;
}

// Icon mapping helper
const getCategoryIcon = (iconName: string, className = "w-6 h-6") => {
  switch (iconName) {
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Atom':
      return <Atom className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Feather':
      return <Feather className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  navigate,
  initialCategoryId,
  onOpenAISearch
}) => {
  const { books, categories, addToLibrary, myLibrary } = useLibrary();
  const { openBook } = useReader();
  const { showToast } = useNotification();

  // Active categories list from context or fallback
  const allCategories = categories && categories.length > 0 ? categories : FEATURED_CATEGORIES;
  const activeCategories = useMemo(() => {
    return allCategories
      .filter(c => c.isActive !== false && c.status !== 'inactive')
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }, [allCategories]);

  // Selected category state (null for grid view, or a Category object for detail view)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(() => {
    if (initialCategoryId) {
      const match = allCategories.find(
        c => c.id.toLowerCase() === initialCategoryId.toLowerCase() ||
             c.name.toLowerCase() === initialCategoryId.toLowerCase()
      );
      return match ? match.id : null;
    }
    return null;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'popular' | 'new' | 'top-rated' | 'authors'>('all');

  const selectedCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return allCategories.find(c => c.id === selectedCategoryId) || null;
  }, [selectedCategoryId, allCategories]);

  // Filtered categories for the overview grid
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return activeCategories;
    const q = searchQuery.toLowerCase();
    return activeCategories.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.shortDescription && c.shortDescription.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.topics && c.topics.some(t => (t || '').toLowerCase().includes(q))) ||
      (c.subcategories && c.subcategories.some(s => (s.name || '').toLowerCase().includes(q)))
    );
  }, [searchQuery, activeCategories]);

  // Books belonging to the currently selected category
  const categoryBooks = useMemo(() => {
    if (!selectedCategory) return [];
    return (books || []).filter(b => {
      const bCat = (b.category || '').toLowerCase();
      const sCat = (selectedCategory.name || '').toLowerCase();
      const sId = (selectedCategory.id || '').toLowerCase();
      return bCat === sCat || bCat.includes(sId) || (b.tags || []).some(t => (t || '').toLowerCase().includes(sId));
    });
  }, [books, selectedCategory]);

  // Popular Books: sorted by reviewCount descending
  const popularBooks = useMemo(() => {
    return [...categoryBooks].sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0)).slice(0, 6);
  }, [categoryBooks]);

  // New Books: sorted by publishYear descending or isNewArrival
  const newBooks = useMemo(() => {
    return [...categoryBooks].sort((a, b) => (b.publishYear || 0) - (a.publishYear || 0)).slice(0, 6);
  }, [categoryBooks]);

  // Top-Rated Books: sorted by rating descending
  const topRatedBooks = useMemo(() => {
    return [...categoryBooks].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 6);
  }, [categoryBooks]);

  // Authors in this category
  const categoryAuthors = useMemo(() => {
    if (!selectedCategory) return [];
    const sCatName = (selectedCategory.name || '').toLowerCase();
    const sCatId = (selectedCategory.id || '').toLowerCase();
    return (MOCK_AUTHORS || []).filter(a =>
      (a.categories || []).some(c => (c || '').toLowerCase() === sCatName || (c || '').toLowerCase() === sCatId) ||
      categoryBooks.some(b => (b.author || '').toLowerCase().includes((a.name || '').toLowerCase()) || (a.name || '').toLowerCase().includes((b.author || '').toLowerCase()))
    );
  }, [selectedCategory, categoryBooks]);

  // Related categories objects
  const relatedCategoriesList = useMemo(() => {
    if (!selectedCategory || !selectedCategory.relatedCategories) return [];
    return FEATURED_CATEGORIES.filter(c => selectedCategory.relatedCategories.includes(c.id));
  }, [selectedCategory]);

  const handleSelectCategory = (catId: string) => {
    setSelectedCategoryId(catId);
    setActiveTab('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToGrid = () => {
    setSelectedCategoryId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick book card sub-component inside category details
  const renderBookItem = (book: Book, badgeText?: string) => {
    const isSaved = (myLibrary || []).some(item => item.bookId === book.id);

    return (
      <div
        key={book.id}
        className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all flex flex-col group text-black"
        id={`category-book-${book.id}`}
      >
        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden border-b-2 border-black">
          <img
            src={book.coverUrl}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
            {badgeText && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-black text-white border border-black shadow-xs">
                {badgeText}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white text-black border border-black shadow-xs">
              {book.publishYear}
            </span>
          </div>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full border border-black shadow-xs">
            <Star className="w-3.5 h-3.5 fill-black text-black" />
            <span className="text-xs font-black text-black">{book.rating.toFixed(1)}</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-black/70 uppercase tracking-wider mb-1">
              {book.category}
            </p>
            <h4
              onClick={() => navigate('book', book.id)}
              className="font-black text-base text-black leading-snug line-clamp-2 hover:underline cursor-pointer transition-colors"
            >
              {book.title}
            </h4>
            <p
              onClick={() => navigate('authors', book.author)}
              className="text-xs font-bold text-black hover:underline cursor-pointer mt-1"
            >
              by {book.author}
            </p>
            <p className="text-xs text-black/80 font-medium line-clamp-2 mt-2 leading-relaxed">
              {book.description}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t-2 border-black flex items-center gap-2">
            <button
              onClick={() => openBook(book)}
              className="flex-1 py-2 px-3 bg-black text-white hover:bg-neutral-800 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 border border-black transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-white" />
              Read
            </button>
            <button
              onClick={() => navigate('book', book.id)}
              className="py-2 px-3 bg-white text-black hover:bg-slate-100 rounded-xl text-xs font-black border border-black transition-colors"
              title="Book Details"
            >
              Details
            </button>
            <button
              onClick={() => {
                if (isSaved) {
                  showToast('Library Item', `"${book.title}" is already in your shelf.`, 'info');
                } else {
                  addToLibrary(book.id, 'reading');
                  showToast('Added to Shelf', `"${book.title}" added to your Active Shelf.`, 'success');
                }
              }}
              className={`p-2 rounded-xl border border-black text-xs font-bold transition-colors ${
                isSaved ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
              }`}
              title={isSaved ? 'In Library' : 'Save to Library'}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white text-black pb-20">
      {/* If No Category is Selected: Render Main Categories Grid & Hero */}
      {!selectedCategory ? (
        <div className="w-full">
          {/* Category Hero Section */}
          <section className="bg-white border-b-2 border-black py-12 sm:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
            <div className="w-full text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider mb-4">
                <Compass className="w-4 h-4 text-black" />
                Academic & Research Disciplines
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-black tracking-tight leading-tight max-w-5xl mx-auto">
                Explore Books by Category
              </h1>

              <p className="mt-4 text-base sm:text-lg text-black font-medium max-w-3xl mx-auto leading-relaxed">
                Discover specialized collections, peer-reviewed textbooks, classic literature, and groundbreaking research across 10 academic disciplines.
              </p>

              {/* Search Bar within Categories */}
              <div className="mt-8 max-w-2xl mx-auto relative flex items-center">
                <Search className="w-5 h-5 text-black absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter categories (e.g. Technology, Science, Fiction)..."
                  className="w-full pl-12 pr-28 py-3.5 bg-white border-2 border-black rounded-2xl text-sm font-bold text-black placeholder:text-black/50 focus:outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 px-2.5 py-1 bg-black text-white text-xs font-black rounded-lg hover:bg-neutral-800"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* High-level category metrics */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
                <div className="p-4 bg-white border-2 border-black rounded-2xl text-center shadow-xs">
                  <p className="text-2xl sm:text-3xl font-black text-black">10</p>
                  <p className="text-xs font-bold text-black uppercase tracking-wider mt-0.5">Core Disciplines</p>
                </div>
                <div className="p-4 bg-white border-2 border-black rounded-2xl text-center shadow-xs">
                  <p className="text-2xl sm:text-3xl font-black text-black">35,000+</p>
                  <p className="text-xs font-bold text-black uppercase tracking-wider mt-0.5">Digital Volumes</p>
                </div>
                <div className="p-4 bg-white border-2 border-black rounded-2xl text-center shadow-xs">
                  <p className="text-2xl sm:text-3xl font-black text-black">1,200+</p>
                  <p className="text-xs font-bold text-black uppercase tracking-wider mt-0.5">Distinguished Authors</p>
                </div>
                <div className="p-4 bg-white border-2 border-black rounded-2xl text-center shadow-xs">
                  <p className="text-2xl sm:text-3xl font-black text-black">4.9 / 5.0</p>
                  <p className="text-xs font-bold text-black uppercase tracking-wider mt-0.5">Average Reader Rating</p>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Category Cards Grid */}
          <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-12">
            <div className="flex items-center justify-between mb-8 pb-3 border-b-2 border-black">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-black">
                  Featured Academic Categories
                </h2>
                <p className="text-xs font-semibold text-black/70 mt-0.5">
                  Showing {filteredCategories.length} structured knowledge domains
                </p>
              </div>

              {onOpenAISearch && (
                <button
                  onClick={onOpenAISearch}
                  className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-white text-black hover:bg-black hover:text-white border-2 border-black rounded-xl text-xs font-black transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask AI Matcher
                </button>
              )}
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 sm:gap-6">
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all flex flex-col justify-between group text-black"
                  id={`category-card-${category.id}`}
                >
                  {/* Category Image & Icon Header */}
                  <div className="relative h-44 w-full overflow-hidden border-b-2 border-black bg-slate-100">
                    <img
                      src={category.coverImage}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                    {/* Category Icon Badge */}
                    <div className="absolute top-3 left-3 w-10 h-10 rounded-xl bg-white border-2 border-black flex items-center justify-center text-black shadow-md">
                      {getCategoryIcon(category.iconName, "w-5 h-5")}
                    </div>

                    {/* Book Count Pill */}
                    <div className="absolute top-3 right-3 px-3 py-1 bg-black text-white text-xs font-black rounded-full border border-white/40 shadow-md">
                      {category.bookCount.toLocaleString()}+ Books
                    </div>

                    {/* Category Title on image overlay */}
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="text-xl font-black text-white tracking-tight drop-shadow-md">
                        {category.name}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-black font-medium leading-relaxed">
                        {category.shortDescription}
                      </p>

                      {/* Sub-topics / Tag Pills */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {category.topics.slice(0, 3).map((topic, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 bg-white text-black border-2 border-black rounded-lg text-xs font-black shadow-2xs"
                          >
                            {topic}
                          </span>
                        ))}
                        {category.topics.length > 3 && (
                          <span className="px-2.5 py-1 bg-slate-100 text-black border-2 border-black rounded-lg text-xs font-black shadow-2xs">
                            +{category.topics.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Footer with Explore Button */}
                    <div className="pt-5 mt-5 border-t-2 border-black flex items-center justify-between">
                      <div className="text-xs font-black text-black bg-slate-100 px-2.5 py-1 rounded-md border border-black/30 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-black text-black" />
                        <span>{category.avgRating}</span>
                      </div>

                      <button
                        onClick={() => handleSelectCategory(category.id)}
                        className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 border border-black shadow-sm transition-all"
                        id={`explore-btn-${category.id}`}
                      >
                        Explore Category
                        <ArrowRight className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredCategories.length === 0 && (
              <div className="py-16 text-center border-2 border-black rounded-2xl bg-white p-8">
                <Search className="w-10 h-10 text-black mx-auto mb-3" />
                <h3 className="text-lg font-black text-black">No categories match "{searchQuery}"</h3>
                <p className="text-xs text-black font-medium mt-1">
                  Try searching for Technology, Programming, Science, Fiction, or History.
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-2 bg-black text-white text-xs font-bold rounded-xl border border-black"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Category Details View (When a Category is Selected) */
        <div className="w-full">
          {/* Breadcrumbs & Navigation Header */}
          <div className="border-b-2 border-black bg-white sticky top-16 z-20 py-3 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 shadow-xs">
            <div className="w-full flex items-center justify-between">
              <button
                onClick={handleBackToGrid}
                className="flex items-center gap-2 text-xs font-black text-black hover:underline px-3 py-1.5 rounded-xl border border-black bg-white hover:bg-slate-100 transition-colors"
                id="back-to-all-categories-btn"
              >
                <ArrowLeft className="w-4 h-4 text-black" />
                All Categories
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-black/60 hidden sm:inline">Category View:</span>
                <span className="text-xs font-black text-black px-2.5 py-1 bg-black text-white rounded-lg border border-black">
                  {selectedCategory.name}
                </span>
                <button
                  onClick={() => navigate('library', selectedCategory.name)}
                  className="text-xs font-black text-black hover:underline px-3 py-1 rounded-lg border border-black bg-white hover:bg-slate-100 transition-colors flex items-center gap-1"
                >
                  View in Catalog
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Hero Banner */}
          <section className="bg-white border-b-2 border-black py-10 sm:py-14 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border-2 border-black bg-white text-xs font-black uppercase tracking-wider">
                  {getCategoryIcon(selectedCategory.iconName, "w-4 h-4")}
                  {selectedCategory.name} Discipline
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-black tracking-tight leading-tight">
                  {selectedCategory.name} Books & Research
                </h1>

                <p className="text-sm sm:text-base text-black font-medium leading-relaxed max-w-4xl">
                  {selectedCategory.description}
                </p>

                {/* Subcategories Cloud */}
                {selectedCategory.subcategories && selectedCategory.subcategories.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2 items-center">
                    <span className="text-xs font-black text-black mr-1 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Subcategories:</span>
                    </span>
                    {selectedCategory.subcategories.map((sub, idx) => (
                      <span
                        key={sub.id || idx}
                        className="px-3 py-1 bg-black text-white border-2 border-black rounded-lg text-xs font-black shadow-xs flex items-center gap-1.5"
                      >
                        <span>{sub.name}</span>
                        {sub.bookCount !== undefined && sub.bookCount > 0 && (
                          <span className="px-1.5 py-0.2 bg-white text-black text-[10px] rounded-full font-bold">
                            {sub.bookCount}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {/* Sub-topics Cloud */}
                <div className="pt-1 flex flex-wrap gap-2 items-center">
                  <span className="text-xs font-black text-black mr-1">Core Topics:</span>
                  {selectedCategory.topics.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-white text-black border-2 border-black rounded-lg text-xs font-black shadow-xs"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Side Stats Panel */}
              <div className="lg:col-span-4 bg-white border-2 border-black rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-black border-b-2 border-black pb-2">
                  Discipline Metrics
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 border-2 border-black rounded-xl text-center">
                    <p className="text-xl font-black text-black">{selectedCategory.bookCount.toLocaleString()}+</p>
                    <p className="text-xs font-black uppercase text-black mt-0.5">Total Volumes</p>
                  </div>
                  <div className="p-3 bg-slate-50 border-2 border-black rounded-xl text-center">
                    <p className="text-xl font-black text-black">{selectedCategory.activeLearners?.toLocaleString() || '12,000+'}</p>
                    <p className="text-xs font-black uppercase text-black mt-0.5">Active Readers</p>
                  </div>
                  <div className="p-3 bg-slate-50 border-2 border-black rounded-xl text-center">
                    <p className="text-xl font-black text-black">★ {selectedCategory.avgRating}</p>
                    <p className="text-xs font-black uppercase text-black mt-0.5">Avg Book Score</p>
                  </div>
                  <div className="p-3 bg-slate-50 border-2 border-black rounded-xl text-center">
                    <p className="text-xl font-black text-black">+{selectedCategory.newThisMonth || 24}</p>
                    <p className="text-xs font-black uppercase text-black mt-0.5">New This Month</p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('library', selectedCategory.name)}
                  className="w-full py-2.5 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-black border border-black flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4 text-white" />
                  Browse All {selectedCategory.name} Books
                </button>
              </div>
            </div>
          </section>

          {/* Category Detail Navigation Tabs */}
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-8">
            <div className="flex items-center gap-2 border-b-2 border-black pb-4 overflow-x-auto">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-colors border border-black ${
                  activeTab === 'all' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                All Sections Overview
              </button>
              <button
                onClick={() => setActiveTab('popular')}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-colors border border-black ${
                  activeTab === 'popular' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                🔥 Popular Books ({popularBooks.length})
              </button>
              <button
                onClick={() => setActiveTab('new')}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-colors border border-black ${
                  activeTab === 'new' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                ✨ New Arrivals ({newBooks.length})
              </button>
              <button
                onClick={() => setActiveTab('top-rated')}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-colors border border-black ${
                  activeTab === 'top-rated' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                ⭐ Top-Rated Books ({topRatedBooks.length})
              </button>
              <button
                onClick={() => setActiveTab('authors')}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-colors border border-black ${
                  activeTab === 'authors' ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                👥 Distinguished Authors ({categoryAuthors.length})
              </button>
            </div>
          </div>

          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-12">
            {/* 1. POPULAR BOOKS SECTION */}
            {(activeTab === 'all' || activeTab === 'popular') && (
              <section id="category-popular-books">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-black">
                        Popular Books in {selectedCategory.name}
                      </h2>
                      <p className="text-xs font-bold text-black/70">
                        Most borrowed and discussed titles by learners
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('library', selectedCategory.name)}
                    className="text-xs font-black text-black hover:underline flex items-center gap-1"
                  >
                    View more
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {popularBooks.map(book => renderBookItem(book, 'Popular'))}
                </div>
              </section>
            )}

            {/* 2. NEW BOOKS / NEW ARRIVALS SECTION */}
            {(activeTab === 'all' || activeTab === 'new') && (
              <section id="category-new-books">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-black">
                        New Books & Recent Editions
                      </h2>
                      <p className="text-xs font-bold text-black/70">
                        Fresh releases, updated curricula, and newly indexed papers
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('library', selectedCategory.name)}
                    className="text-xs font-black text-black hover:underline flex items-center gap-1"
                  >
                    View more
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {newBooks.map(book => renderBookItem(book, 'New'))}
                </div>
              </section>
            )}

            {/* 3. TOP-RATED BOOKS SECTION */}
            {(activeTab === 'all' || activeTab === 'top-rated') && (
              <section id="category-top-rated-books">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                      <Star className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-black">
                        Top-Rated Books
                      </h2>
                      <p className="text-xs font-bold text-black/70">
                        Highest student & faculty evaluation scores
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('library', selectedCategory.name)}
                    className="text-xs font-black text-black hover:underline flex items-center gap-1"
                  >
                    View more
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                  {topRatedBooks.map(book => renderBookItem(book, 'Top Rated'))}
                </div>
              </section>
            )}

            {/* 4. AUTHORS IN THIS CATEGORY */}
            {(activeTab === 'all' || activeTab === 'authors') && (
              <section id="category-authors-section">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-black">
                        Authors & Researchers in {selectedCategory.name}
                      </h2>
                      <p className="text-xs font-bold text-black/70">
                        Prominent educators, researchers, and field pioneers
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('authors')}
                    className="text-xs font-black text-black hover:underline flex items-center gap-1"
                  >
                    View all authors
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {categoryAuthors.map((author) => (
                    <div
                      key={author.id}
                      className="bg-white border-2 border-black rounded-2xl p-5 shadow-md hover:shadow-xl transition-all flex flex-col justify-between text-black"
                      id={`category-author-${author.id}`}
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={author.avatar}
                          alt={author.name}
                          className="w-14 h-14 rounded-xl object-cover border-2 border-black shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4
                            onClick={() => navigate('authors', author.id)}
                            className="font-black text-base text-black hover:underline cursor-pointer truncate"
                          >
                            {author.name}
                          </h4>
                          <p className="text-xs font-bold text-black/70 truncate mt-0.5">
                            {author.role}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[11px] font-black px-2 py-0.5 rounded bg-black text-white border border-black">
                              ★ {author.rating}
                            </span>
                            <span className="text-[11px] font-bold text-black/70">
                              {author.notableWorks.length} Works
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-black/80 font-medium line-clamp-2 mt-3 leading-relaxed">
                        {author.bio}
                      </p>

                      <div className="pt-3 mt-3 border-t-2 border-black flex items-center justify-between">
                        <span className="text-[11px] font-bold text-black/70 truncate max-w-[150px]">
                          {author.affiliation || author.nationality}
                        </span>
                        <button
                          onClick={() => navigate('authors', author.id)}
                          className="text-xs font-black text-black hover:underline flex items-center gap-1"
                        >
                          View Profile
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 5. RELATED CATEGORIES */}
            <section className="pt-6 border-t-2 border-black" id="category-related-categories">
              <div className="flex items-center gap-2 mb-5">
                <Compass className="w-5 h-5 text-black" />
                <h2 className="text-xl font-black text-black">
                  Related Categories to Explore
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {relatedCategoriesList.map((relCat) => (
                  <div
                    key={relCat.id}
                    onClick={() => handleSelectCategory(relCat.id)}
                    className="p-4 bg-white border-2 border-black rounded-2xl shadow-sm hover:shadow-md hover:bg-slate-50 cursor-pointer transition-all flex items-center gap-3.5 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 border border-black group-hover:scale-105 transition-transform">
                      {getCategoryIcon(relCat.iconName, "w-5 h-5")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-sm text-black truncate group-hover:underline">
                        {relCat.name}
                      </h4>
                      <p className="text-[11px] font-bold text-black/70 truncate">
                        {relCat.bookCount.toLocaleString()}+ Books
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-black shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
