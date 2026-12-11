import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Heart,
  Clock,
  Trash2,
  Download,
  FolderPlus,
  Play,
  Search,
  Filter,
  Layers,
  ChevronRight,
  Share2,
  Grid,
  List,
  Sparkles,
  Star,
  Plus,
  X,
  Tag
} from 'lucide-react';
import { Book, ShelfType } from '../../types';

interface MyLibrarySectionProps {
  navigate: (route: string, param?: string) => void;
}

export const MyLibrarySection: React.FC<MyLibrarySectionProps> = ({ navigate }) => {
  const {
    myLibrary,
    customShelves,
    removeFromLibrary,
    updateShelf,
    toggleFavorite,
    toggleDownloaded,
    createCustomShelf,
    getBookById,
    addToLibrary
  } = useLibrary();

  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Tabs: All Books, Currently Reading, Want to Read, Completed, Downloaded, Bookmarked
  const [activeTab, setActiveTab] = useState<'all' | 'reading' | 'want_to_read' | 'completed' | 'downloaded' | 'bookmarked' | string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'progress' | 'rating' | 'recent'>('recent');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Custom collection modal state
  const [showAddCollectionModal, setShowAddCollectionModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');

  // Default initial custom collections if none exist
  const defaultCollections = [
    { id: 'col-programming', name: 'Programming Books', count: 4, desc: 'Algorithms, Architecture & Systems' },
    { id: 'col-university', name: 'University Books', count: 3, desc: 'Semester 4 Core Coursework' },
    { id: 'col-personal', name: 'Personal Development', count: 2, desc: 'Focus, Habits & Mental Models' },
    { id: 'col-later', name: 'To Read Later', count: 5, desc: 'Queued for Upcoming Breaks' },
  ];

  // Filtered and sorted library items
  const filteredItems = useMemo(() => {
    return myLibrary.filter(item => {
      const book = getBookById(item.bookId);
      if (!book) return false;

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = book.title.toLowerCase().includes(q);
        const matchAuthor = book.author.toLowerCase().includes(q);
        const matchCategory = book.category.toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchCategory) return false;
      }

      // Category filter
      if (categoryFilter !== 'all' && book.category !== categoryFilter) {
        return false;
      }

      // Tab filter
      if (activeTab === 'all') return true;
      if (activeTab === 'reading') return item.shelf === 'reading';
      if (activeTab === 'want_to_read') return item.shelf === 'want_to_read';
      if (activeTab === 'completed') return item.shelf === 'completed';
      if (activeTab === 'downloaded') return item.isDownloaded;
      if (activeTab === 'bookmarked') return item.isFavorite || (item.progress && item.progress.currentPage > 1);

      // Custom shelf match
      return item.customShelfId === activeTab || item.customShelfName === activeTab;
    }).sort((a, b) => {
      const bookA = getBookById(a.bookId);
      const bookB = getBookById(b.bookId);
      if (!bookA || !bookB) return 0;

      if (sortBy === 'title') return bookA.title.localeCompare(bookB.title);
      if (sortBy === 'rating') return bookB.rating - bookA.rating;
      if (sortBy === 'progress') {
        const pA = a.progress?.percentage || 0;
        const pB = b.progress?.percentage || 0;
        return pB - pA;
      }
      return 0;
    });
  }, [myLibrary, searchQuery, categoryFilter, activeTab, sortBy, getBookById]);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    createCustomShelf(newCollectionName.trim(), newCollectionDesc.trim());
    showToast('Collection Created', `Custom Collection "${newCollectionName}" is ready.`, 'success');
    setNewCollectionName('');
    setNewCollectionDesc('');
    setShowAddCollectionModal(false);
  };

  const handleShareBook = (book: Book) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/book/${book.id}`);
      showToast('Link Copied', `Shareable link for "${book.title}" copied to clipboard!`, 'success');
    }
  };

  const counts = {
    all: myLibrary.length,
    reading: myLibrary.filter(i => i.shelf === 'reading').length,
    want_to_read: myLibrary.filter(i => i.shelf === 'want_to_read').length,
    completed: myLibrary.filter(i => i.shelf === 'completed').length,
    downloaded: myLibrary.filter(i => i.isDownloaded).length,
    bookmarked: myLibrary.filter(i => i.isFavorite).length,
  };

  return (
    <div className="space-y-6" id="my-library-module">
      {/* Header & Stats Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Bookmark className="w-4 h-4 text-white" />
              12. Personal Library Hub
            </div>
            <h2 className="text-2xl font-black text-white mt-1">My Personal Bookshelf</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Manage your active reading shelf, offline downloads, bookmarks, and curated collections.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowAddCollectionModal(true)}
              className="px-3.5 py-2 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              New Collection
            </button>
            <button
              onClick={() => navigate('library')}
              className="px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Browse Catalog
            </button>
          </div>
        </div>

        {/* Custom Collections Bar */}
        <div className="pt-3 border-t border-neutral-800">
          <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400 mb-2">
            Custom Collections
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {defaultCollections.map(col => (
              <button
                key={col.id}
                onClick={() => setActiveTab(col.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === col.id
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                }`}
              >
                📁 {col.name} ({col.count})
              </button>
            ))}
            {customShelves.map(shelf => (
              <button
                key={shelf.id}
                onClick={() => setActiveTab(shelf.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === shelf.id
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                }`}
              >
                📁 {shelf.name} ({shelf.bookIds.length})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b-2 border-black">
        {[
          { id: 'all', label: 'All Books', count: counts.all },
          { id: 'reading', label: 'Currently Reading', count: counts.reading },
          { id: 'want_to_read', label: 'Want to Read', count: counts.want_to_read },
          { id: 'completed', label: 'Completed', count: counts.completed },
          { id: 'downloaded', label: 'Downloaded', count: counts.downloaded },
          { id: 'bookmarked', label: 'Bookmarked', count: counts.bookmarked },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 cursor-pointer flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-black text-white border-black shadow-sm'
                : 'bg-white text-black border-transparent hover:border-black'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              activeTab === tab.id ? 'bg-white text-black' : 'bg-neutral-200 text-black'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar: Search, Filter, Sort, Grid/List */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search within personal collection..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="all">All Categories</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
            <option value="Psychology">Psychology</option>
            <option value="Mathematics">Mathematics</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="recent">Recently Added</option>
            <option value="progress">Reading Progress</option>
            <option value="rating">Rating (Highest)</option>
            <option value="title">Title (A-Z)</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center border-2 border-black rounded-xl overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'}`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Book Cards Grid / List */}
      {filteredItems.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(item => {
              const book = getBookById(item.bookId);
              if (!book) return null;
              const page = item.progress?.currentPage || 1;
              const totalPages = book.pages || 300;
              const progressPct = item.progress?.percentage || Math.round((page / totalPages) * 100);

              return (
                <div
                  key={item.bookId}
                  className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-3 shadow-xs hover:bg-neutral-50 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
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
                        <div className="flex items-center gap-1 text-[11px] font-bold text-black">
                          <Star className="w-3 h-3 fill-black text-black" />
                          <span>{book.rating}</span>
                          <span className="text-[10px] text-neutral-600 font-normal">({book.reviewCount})</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar & Last Read */}
                    <div className="space-y-1 bg-neutral-50 p-2.5 rounded-xl border border-black">
                      <div className="flex items-center justify-between text-xs font-black">
                        <span>Page {page} of {totalPages}</span>
                        <span className="font-mono">{progressPct}%</span>
                      </div>
                      <div className="h-2 bg-white rounded-full overflow-hidden border border-black">
                        <div className="h-full bg-black transition-all" style={{ width: `${progressPct}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-black pt-1">
                        <span>Last read: {item.progress?.lastReadAt ? new Date(item.progress.lastReadAt).toLocaleDateString() : 'Recently'}</span>
                        <span className="font-bold uppercase text-[9px] px-1.5 py-0.5 rounded bg-neutral-200">{item.shelf.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Grid */}
                  <div className="space-y-2 pt-2 border-t border-black">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openReader(book)}
                        className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{progressPct > 0 && progressPct < 100 ? 'Continue Reading' : 'Start Reading'}</span>
                      </button>

                      <button
                        onClick={() => toggleFavorite(book.id)}
                        className={`p-2 rounded-xl border-2 border-black transition-colors ${
                          item.isFavorite ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'
                        }`}
                        title={item.isFavorite ? 'Remove Favorite' : 'Add to Favorites'}
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                      </button>

                      <button
                        onClick={() => toggleDownloaded(book.id)}
                        className={`p-2 rounded-xl border-2 border-black transition-colors ${
                          item.isDownloaded ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'
                        }`}
                        title={item.isDownloaded ? 'Downloaded Offline' : 'Download Book'}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      {progressPct < 100 ? (
                        <button
                          onClick={() => {
                            updateShelf(book.id, 'completed');
                            showToast('Book Completed', `Marked "${book.title}" as completed!`, 'success');
                          }}
                          className="text-black hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Mark Completed</span>
                        </button>
                      ) : (
                        <span className="text-black flex items-center gap-1 font-black">
                          <CheckCircle2 className="w-3 h-3 text-black" />
                          Finished
                        </span>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleShareBook(book)}
                          className="p-1 text-black hover:opacity-70 cursor-pointer"
                          title="Share Book"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            removeFromLibrary(book.id);
                            showToast('Removed', `Removed "${book.title}" from bookshelf.`, 'info');
                          }}
                          className="p-1 text-black hover:opacity-70 cursor-pointer"
                          title="Remove from Library"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="space-y-3">
            {filteredItems.map(item => {
              const book = getBookById(item.bookId);
              if (!book) return null;
              const page = item.progress?.currentPage || 1;
              const totalPages = book.pages || 300;
              const progressPct = item.progress?.percentage || Math.round((page / totalPages) * 100);

              return (
                <div
                  key={item.bookId}
                  className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-neutral-50 transition-colors shadow-xs"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-14 h-20 object-cover rounded-lg shadow border border-black shrink-0 cursor-pointer"
                      onClick={() => navigate('book', book.id)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white">
                          {book.category}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-neutral-600">
                          {book.format.toUpperCase()} • {book.pages} Pages
                        </span>
                      </div>
                      <h3
                        onClick={() => navigate('book', book.id)}
                        className="font-black text-sm text-black truncate cursor-pointer hover:underline"
                      >
                        {book.title}
                      </h3>
                      <p className="text-xs text-black font-medium truncate">by {book.author}</p>
                    </div>
                  </div>

                  <div className="w-full md:w-48 space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono font-black">
                      <span>Page {page} / {totalPages}</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden border border-black">
                      <div className="h-full bg-black" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                    <button
                      onClick={() => openReader(book)}
                      className="flex-1 md:flex-initial px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer border border-black"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Read</span>
                    </button>
                    <button
                      onClick={() => toggleFavorite(book.id)}
                      className={`p-2 rounded-xl border border-black transition-colors ${
                        item.isFavorite ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <button
                      onClick={() => handleShareBook(book)}
                      className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <BookOpen className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No books match this view or collection</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Try adjusting your search keywords, clear active filters, or browse the main library catalog.
          </p>
          <button
            onClick={() => { setActiveTab('all'); setSearchQuery(''); setCategoryFilter('all'); }}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Add Custom Collection Modal */}
      {showAddCollectionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-black w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-black" />
                <h3 className="font-black text-base text-black">Create Custom Collection</h3>
              </div>
              <button
                onClick={() => setShowAddCollectionModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Collection Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Systems Masterclass"
                  value={newCollectionName}
                  onChange={e => setNewCollectionName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Description / Topic Focus
                </label>
                <textarea
                  rows={3}
                  placeholder="Curated reading collection for semester preparation..."
                  value={newCollectionDesc}
                  onChange={e => setNewCollectionDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCollectionModal(false)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border-2 border-black"
                >
                  Create Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
