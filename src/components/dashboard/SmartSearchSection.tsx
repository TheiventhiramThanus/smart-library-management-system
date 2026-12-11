import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Search,
  Sparkles,
  Mic,
  MicOff,
  Filter,
  SlidersHorizontal,
  Bookmark,
  History,
  Trash2,
  Play,
  Star,
  BookOpen,
  CheckCircle2,
  TrendingUp,
  Tag,
  ArrowUpDown,
  X,
  Plus
} from 'lucide-react';
import { Book } from '../../types';

interface SmartSearchSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const SmartSearchSection: React.FC<SmartSearchSectionProps> = ({ navigate }) => {
  const { books, addToLibrary, myLibrary } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Search input & mode
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<'all' | 'title' | 'author' | 'isbn' | 'category' | 'publisher' | 'subject'>('all');
  const [isVoiceListening, setIsVoiceListening] = useState(false);

  // Filters
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAuthor, setFilterAuthor] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterLanguage, setFilterLanguage] = useState('all');
  const [filterMinRating, setFilterMinRating] = useState('0');
  const [filterMaxPages, setFilterMaxPages] = useState('all');
  const [filterBookType, setFilterBookType] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState<'all' | 'available' | 'digital'>('all');

  // Sorting
  const [sortBy, setSortBy] = useState<'relevance' | 'popularity' | 'rating' | 'newest' | 'oldest' | 'az'>('relevance');

  // Search History & Saved Searches state
  const [searchHistory, setSearchHistory] = useState<string[]>([
    'Python for Beginners',
    'Distributed Systems',
    'Deep Learning Architectures',
    'Microservices'
  ]);
  const [savedSearches, setSavedSearches] = useState<{ id: string; name: string; query: string }[]>([
    { id: '1', name: 'Under 200 Pages Short Reads', query: 'short books under 200 pages' },
    { id: '2', name: 'High Rated Business Strategy', query: 'highly rated business' }
  ]);

  const trendingSearches = [
    'System Design Interview',
    'Machine Learning',
    'Algorithms & Data Structures',
    'Clean Code & Refactoring',
    'Computer Networks'
  ];

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const matches: string[] = [];
    books.forEach(b => {
      if (b.title.toLowerCase().includes(q) && !matches.includes(b.title)) matches.push(b.title);
      if (b.author.toLowerCase().includes(q) && !matches.includes(b.author)) matches.push(`Author: ${b.author}`);
      if (b.category.toLowerCase().includes(q) && !matches.includes(b.category)) matches.push(`Category: ${b.category}`);
    });
    return matches.slice(0, 5);
  }, [searchQuery, books]);

  // Voice search simulation
  const handleToggleVoice = () => {
    if (!isVoiceListening) {
      setIsVoiceListening(true);
      showToast('Voice Search Active', 'Listening for book titles or query concepts...', 'info');
      setTimeout(() => {
        setIsVoiceListening(false);
        const voiceQuery = 'Find books about Python for beginners';
        setSearchQuery(voiceQuery);
        showToast('Voice Transcribed', `Understood: "${voiceQuery}"`, 'success');
      }, 2000);
    } else {
      setIsVoiceListening(false);
    }
  };

  const handleSaveCurrentSearch = () => {
    if (!searchQuery.trim()) {
      showToast('Empty Query', 'Type a search query first before saving.', 'info');
      return;
    }
    const newSaved = {
      id: Date.now().toString(),
      name: searchQuery,
      query: searchQuery
    };
    setSavedSearches(prev => [newSaved, ...prev]);
    showToast('Search Saved', `Saved search filter: "${searchQuery}"`, 'success');
  };

  const handleExecuteSearch = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && !searchHistory.includes(q.trim())) {
      setSearchHistory(prev => [q.trim(), ...prev.slice(0, 7)]);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    showToast('History Cleared', 'Recent search history has been wiped.', 'info');
  };

  // Filtered & Sorted books
  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      // Natural Language / Query matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();

        // Check for specific natural language keywords
        if (q.includes('under 200 pages') && book.pages >= 200) return false;
        if (q.includes('beginner') && book.difficulty !== 'Beginner') return false;
        if (q.includes('highly rated') && book.rating < 4.8) return false;

        if (searchField === 'title' && !(book.title || '').toLowerCase().includes(q)) return false;
        if (searchField === 'author' && !(book.author || '').toLowerCase().includes(q)) return false;
        if (searchField === 'isbn' && !(book.isbn || '').toLowerCase().includes(q)) return false;
        if (searchField === 'category' && !(book.category || '').toLowerCase().includes(q)) return false;
        if (searchField === 'publisher' && !(book.publisher || '').toLowerCase().includes(q)) return false;

        if (searchField === 'all') {
          const matchTitle = (book.title || '').toLowerCase().includes(q);
          const matchAuthor = (book.author || '').toLowerCase().includes(q);
          const matchCategory = (book.category || '').toLowerCase().includes(q);
          const matchDesc = (book.description || '').toLowerCase().includes(q);
          const matchTags = (book.tags || []).some(t => (t || '').toLowerCase().includes(q));
          const matchIsbn = (book.isbn || '').toLowerCase().includes(q);
          const matchPub = (book.publisher || '').toLowerCase().includes(q);

          if (!matchTitle && !matchAuthor && !matchCategory && !matchDesc && !matchTags && !matchIsbn && !matchPub) {
            return false;
          }
        }
      }

      // Filter: Category
      if (filterCategory !== 'all' && book.category !== filterCategory) return false;

      // Filter: Author
      if (filterAuthor !== 'all' && book.author !== filterAuthor) return false;

      // Filter: Year
      if (filterYear !== 'all') {
        const yr = parseInt(filterYear, 10);
        if (book.publishYear < yr) return false;
      }

      // Filter: Language
      if (filterLanguage !== 'all' && book.language !== filterLanguage) return false;

      // Filter: Rating
      if (parseFloat(filterMinRating) > 0 && book.rating < parseFloat(filterMinRating)) return false;

      // Filter: Max pages
      if (filterMaxPages !== 'all') {
        const max = parseInt(filterMaxPages, 10);
        if (book.pages > max) return false;
      }

      // Filter: Book type
      if (filterBookType !== 'all' && book.format.toLowerCase() !== filterBookType.toLowerCase()) return false;

      // Filter: Availability
      if (filterAvailability === 'available' && book.availableCopies <= 0) return false;
      if (filterAvailability === 'digital' && !book.digitalAvailable) return false;

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          return b.reviewCount - a.reviewCount;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return b.publishYear - a.publishYear;
        case 'oldest':
          return a.publishYear - b.publishYear;
        case 'az':
          return a.title.localeCompare(b.title);
        case 'relevance':
        default:
          return b.rating - a.rating;
      }
    });
  }, [books, searchQuery, searchField, filterCategory, filterAuthor, filterYear, filterLanguage, filterMinRating, filterMaxPages, filterBookType, filterAvailability, sortBy]);

  const authorsList = useMemo(() => Array.from(new Set(books.map(b => b.author))), [books]);
  const categoriesList = useMemo(() => Array.from(new Set(books.map(b => b.category))), [books]);

  return (
    <div className="space-y-6" id="smart-search-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Search className="w-4 h-4 text-white" />
              15. Smart Semantic Search System
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Multi-Dimensional Academic Search</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Natural language queries, ISBN lookup, multi-attribute filtering, voice recognition, and saved searches.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveCurrentSearch}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Bookmark className="w-4 h-4" />
              Save This Search
            </button>
          </div>
        </div>

        {/* Search Bar with Field Dropdown & Voice Action */}
        <div className="flex flex-col md:flex-row items-stretch gap-2 pt-2">
          {/* Target field selector */}
          <select
            value={searchField}
            onChange={e => setSearchField(e.target.value as any)}
            className="px-3.5 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-white text-xs font-bold focus:outline-hidden"
          >
            <option value="all">Search All Fields</option>
            <option value="title">Book Title</option>
            <option value="author">Author</option>
            <option value="isbn">ISBN Number</option>
            <option value="category">Category / Subject</option>
            <option value="publisher">Publisher</option>
          </select>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleExecuteSearch(searchQuery);
              }}
              placeholder="Search by title, author, keyword or ask: 'Find books about Python for beginners'..."
              className="w-full pl-11 pr-20 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-white placeholder:text-neutral-500 text-xs font-bold focus:outline-hidden focus:border-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-10 top-3 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleToggleVoice}
              className={`absolute right-3 top-2.5 p-1.5 rounded-lg transition-colors ${
                isVoiceListening ? 'bg-red-500 text-white animate-pulse' : 'text-neutral-400 hover:text-white'
              }`}
              title="Voice Search"
            >
              {isVoiceListening ? <Mic className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Suggestions Autocomplete Bar */}
        {suggestions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pt-1">
            <span className="text-[10px] text-neutral-400 font-bold uppercase">Suggestions:</span>
            {suggestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleExecuteSearch(sug.replace('Author: ', '').replace('Category: ', ''))}
                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-[11px] font-bold whitespace-nowrap transition-colors border border-neutral-700"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Trending Searches & History Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-800 text-xs">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-[10px] text-neutral-400 font-black uppercase flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-white" />
              Trending:
            </span>
            {trendingSearches.map((term, i) => (
              <button
                key={i}
                onClick={() => handleExecuteSearch(term)}
                className="text-[11px] text-neutral-300 hover:text-white hover:underline whitespace-nowrap"
              >
                #{term}
              </button>
            ))}
          </div>

          {searchHistory.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-neutral-400 font-black uppercase flex items-center gap-1">
                <History className="w-3 h-3 text-white" />
                History:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-xs">
                {searchHistory.slice(0, 3).map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleExecuteSearch(item)}
                    className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 text-[10px] truncate max-w-[100px]"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <button
                onClick={clearHistory}
                className="text-[10px] text-neutral-400 hover:text-white underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Advanced Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
          <div className="flex items-center gap-2 text-xs font-black text-black">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Search Filters & Sorting Options ({filteredBooks.length} Results)</span>
          </div>
          <button
            onClick={() => {
              setFilterCategory('all');
              setFilterAuthor('all');
              setFilterYear('all');
              setFilterLanguage('all');
              setFilterMinRating('0');
              setFilterMaxPages('all');
              setFilterBookType('all');
              setFilterAvailability('all');
              setSortBy('relevance');
              setSearchQuery('');
            }}
            className="text-xs font-bold text-black hover:underline cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {/* Category */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Category</label>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">All</option>
              {categoriesList.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Author */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Author</label>
            <select
              value={filterAuthor}
              onChange={e => setFilterAuthor(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">All</option>
              {authorsList.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Year</label>
            <select
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">Any Year</option>
              <option value="2023">2023+</option>
              <option value="2020">2020+</option>
              <option value="2015">2015+</option>
            </select>
          </div>

          {/* Language */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Language</label>
            <select
              value={filterLanguage}
              onChange={e => setFilterLanguage(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">Any</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="German">German</option>
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Rating</label>
            <select
              value={filterMinRating}
              onChange={e => setFilterMinRating(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="0">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars</option>
            </select>
          </div>

          {/* Pages */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Pages</label>
            <select
              value={filterMaxPages}
              onChange={e => setFilterMaxPages(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">Any Length</option>
              <option value="200">&lt; 200 Pages</option>
              <option value="400">&lt; 400 Pages</option>
              <option value="700">&lt; 700 Pages</option>
            </select>
          </div>

          {/* Book Type */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Format</label>
            <select
              value={filterBookType}
              onChange={e => setFilterBookType(e.target.value)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="all">All Formats</option>
              <option value="pdf">PDF</option>
              <option value="epub">EPUB</option>
              <option value="hardcover">Hardcover</option>
            </select>
          </div>

          {/* Sorting */}
          <div>
            <label className="block text-[10px] font-black text-black uppercase mb-1">Sorting</label>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full px-2 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black bg-white"
            >
              <option value="relevance">Relevance</option>
              <option value="popularity">Popularity</option>
              <option value="rating">Rating</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="az">A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map(book => {
            const inLibrary = (myLibrary || []).some(item => item.bookId === book.id);
            return (
              <div
                key={book.id}
                className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-3 shadow-xs hover:bg-neutral-50 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-20 h-28 object-cover rounded-xl shadow border border-black shrink-0 cursor-pointer"
                      onClick={() => navigate('book', book.id)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                        {book.category}
                      </span>
                      <h3
                        onClick={() => navigate('book', book.id)}
                        className="font-black text-sm text-black line-clamp-2 cursor-pointer hover:underline"
                      >
                        {book.title}
                      </h3>
                      <p className="text-xs text-black font-medium truncate">by {book.author}</p>
                      <div className="flex items-center gap-1 text-xs font-bold text-black">
                        <Star className="w-3.5 h-3.5 fill-black text-black" />
                        <span>{book.rating}</span>
                        <span className="text-[10px] text-neutral-600 font-normal">({book.reviewCount})</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-700 bg-neutral-50 p-2 rounded-xl border border-black">
                    <span>ISBN: {book.isbn}</span>
                    <span>{book.publishYear} • {book.pages} pgs</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-black">
                  <button
                    onClick={() => openReader(book)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Read Now</span>
                  </button>
                  <button
                    onClick={() => {
                      addToLibrary(book.id, 'want_to_read');
                      showToast('Added', `"${book.title}" added to your bookshelf.`, 'success');
                    }}
                    className="px-3 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 transition-colors cursor-pointer"
                  >
                    {inLibrary ? 'In Library' : '+ Add'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <Search className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No matching books found</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Try adjusting your search keywords, clearing specific filters, or choosing "Search All Fields".
          </p>
        </div>
      )}
    </div>
  );
};
