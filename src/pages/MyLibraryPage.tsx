import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useReader } from '../context/ReaderContext';
import { useNotification } from '../context/NotificationContext';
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
  Sparkles
} from 'lucide-react';
import { ShelfType } from '../types';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';

interface MyLibraryPageProps {
  navigate: (route: string, param?: string) => void;
}

export const MyLibraryPage: React.FC<MyLibraryPageProps> = ({ navigate }) => {
  const {
    myLibrary,
    customShelves,
    removeFromLibrary,
    updateShelf,
    toggleFavorite,
    toggleDownloaded,
    createCustomShelf,
    getBookById
  } = useLibrary();

  const { openReader } = useReader();
  const { showToast } = useNotification();

  const [activeTab, setActiveTab] = useState<ShelfType | 'favorites' | 'downloaded' | string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddShelfModal, setShowAddShelfModal] = useState(false);
  const [newShelfName, setNewShelfName] = useState('');
  const [newShelfDesc, setNewShelfDesc] = useState('');

  // Filter library items based on tab & search
  const filteredItems = myLibrary.filter(item => {
    const book = getBookById(item.bookId);
    if (!book) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = book.title.toLowerCase().includes(q);
      const matchAuthor = book.author.toLowerCase().includes(q);
      if (!matchTitle && !matchAuthor) return false;
    }

    // Tabs
    if (activeTab === 'all') return true;
    if (activeTab === 'favorites') return item.isFavorite;
    if (activeTab === 'downloaded') return item.isDownloaded;
    if (activeTab === 'reading' || activeTab === 'want_to_read' || activeTab === 'completed' || activeTab === 'on_hold') {
      return item.shelf === activeTab;
    }
    // Custom shelf match
    return item.customShelfId === activeTab || item.customShelfName === activeTab;
  });

  const handleCreateShelf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShelfName.trim()) return;
    createCustomShelf(newShelfName.trim(), newShelfDesc.trim());
    showToast('Custom Shelf Created', `Shelf "${newShelfName}" is ready.`, 'success');
    setNewShelfName('');
    setNewShelfDesc('');
    setShowAddShelfModal(false);
  };

  const readingCount = myLibrary.filter(i => i.shelf === 'reading').length;
  const wantCount = myLibrary.filter(i => i.shelf === 'want_to_read').length;
  const completedCount = myLibrary.filter(i => i.shelf === 'completed').length;
  const favCount = myLibrary.filter(i => i.isFavorite).length;
  const downloadedCount = myLibrary.filter(i => i.isDownloaded).length;

  return (
    <DashboardWrapper currentView="my-library" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Bookmark className="w-3.5 h-3.5" />
              Personal Repository & Cloud Bookshelf
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              My Library
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Organize reading materials, custom collections, offline downloads, and active bookmark progress.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddShelfModal(true)}
              className="px-4 py-2.5 rounded-xl border-2 border-black hover:bg-neutral-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              New Custom Shelf
            </button>

            <button
              onClick={() => navigate('library')}
              className="px-4 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-all border-2 border-black"
            >
              <BookOpen className="w-4 h-4" />
              Add Books from Catalog
            </button>
          </div>
        </div>


      {/* Tabs & Search Toolbar */}
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-black absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within your personal shelves..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-black text-sm text-black placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* Shelves Tab Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 border-black ${
              activeTab === 'all'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            All Titles ({myLibrary.length})
          </button>

          <button
            onClick={() => setActiveTab('reading')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
              activeTab === 'reading'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Currently Reading ({readingCount})
          </button>

          <button
            onClick={() => setActiveTab('want_to_read')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
              activeTab === 'want_to_read'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Want to Read ({wantCount})
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
              activeTab === 'completed'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed ({completedCount})
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
              activeTab === 'favorites'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Favorites ({favCount})
          </button>

          <button
            onClick={() => setActiveTab('downloaded')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
              activeTab === 'downloaded'
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Offline Ready ({downloadedCount})
          </button>

          {/* Custom Shelves tabs */}
          {customShelves.map((shelfName, sIdx) => {
            const count = myLibrary.filter(i => i.customShelfName === shelfName || i.customShelfId === shelfName).length;
            return (
              <button
                key={`custom-shelf-${shelfName}-${sIdx}`}
                onClick={() => setActiveTab(shelfName)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 border-2 border-black ${
                  activeTab === shelfName
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-neutral-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {shelfName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Library Grid of Items */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => {
            const book = getBookById(item.bookId);
            if (!book) return null;
            return (
              <div
                key={`my-library-item-${item.bookId}-${idx}`}
                className="bg-white border-2 border-black rounded-3rd p-5 shadow-sm hover:bg-neutral-50 transition-all flex flex-col justify-between space-y-4 rounded-3xl"
              >
                <div className="flex gap-4">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    onClick={() => navigate('book', book.id)}
                    className="w-20 h-28 object-cover rounded-xl shadow-md shrink-0 cursor-pointer hover:scale-105 transition-transform border border-black"
                  />

                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black text-white">
                        {book.category}
                      </span>
                      <h4
                        onClick={() => navigate('book', book.id)}
                        className="font-black text-sm text-black mt-1.5 line-clamp-1 cursor-pointer hover:underline"
                      >
                        {book.title}
                      </h4>
                      <p className="text-xs text-black font-medium line-clamp-1">by {book.author}</p>
                    </div>

                    {/* Shelf Selector Dropdown */}
                    <div className="mt-2">
                      <select
                        value={item.shelf}
                        onChange={(e) => {
                          updateShelf(book.id, e.target.value as ShelfType);
                          showToast('Shelf Updated', `Moved to ${e.target.value.replace('_', ' ')}`);
                        }}
                        className="w-full text-xs font-black p-1.5 rounded-lg bg-white border-2 border-black text-black cursor-pointer"
                      >
                        <option value="reading">Currently Reading</option>
                        <option value="want_to_read">Want to Read</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Progress Bar for Reading Books */}
                <div className="space-y-1.5 pt-2 border-t-2 border-black">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-black font-medium">Progress: Page {item.progress?.currentPage || 1} / {book.pages}</span>
                    <span className="font-black text-black">{item.progress?.percentage || 0}%</span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border-2 border-black">
                    <div
                      className="h-full bg-black rounded-full"
                      style={{ width: `${item.progress?.percentage || 0}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => openReader(book)}
                    className="px-4 py-2 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-black flex items-center gap-1.5 shadow-sm border-2 border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Read Book
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleFavorite(book.id)}
                      className={`p-2 rounded-xl border-2 border-black text-xs transition-colors ${
                        item.isFavorite
                          ? 'bg-black text-white'
                          : 'bg-white text-black hover:bg-neutral-100'
                      }`}
                      title="Favorite"
                    >
                      <Heart className={`w-4 h-4 ${item.isFavorite ? 'fill-white' : ''}`} />
                    </button>

                    <button
                      onClick={() => toggleDownloaded(book.id)}
                      className={`p-2 rounded-xl border-2 border-black text-xs transition-colors ${
                        item.isDownloaded
                          ? 'bg-black text-white'
                          : 'bg-white text-black hover:bg-neutral-100'
                      }`}
                      title="Offline Sync"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        removeFromLibrary(book.id);
                        showToast('Removed', `Removed "${book.title}" from library.`);
                      }}
                      className="p-2 rounded-xl border-2 border-black hover:bg-neutral-100 text-black transition-colors"
                      title="Remove from Library"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3 bg-white rounded-3xl border-2 border-black p-8">
          <Bookmark className="w-12 h-12 text-black mx-auto" />
          <h3 className="text-base font-black text-black">
            No books found in this shelf
          </h3>
          <p className="text-xs text-black font-medium max-w-sm mx-auto">
            Discover thousands of titles in our catalog and add them to your custom collections.
          </p>
          <button
            onClick={() => navigate('library')}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black"
          >
            Explore Smart Catalog
          </button>
        </div>
      )}

      {/* New Custom Shelf Modal */}
      {showAddShelfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-black text-black flex items-center gap-2">
              <FolderPlus className="w-5 h-5" />
              Create Custom Collection Shelf
            </h3>

            <div>
              <label className="text-xs font-black text-black block mb-1">Shelf Name</label>
              <input
                type="text"
                value={newShelfName}
                onChange={(e) => setNewShelfName(e.target.value)}
                placeholder="e.g. Master Thesis Research, Summer Reading 2026"
                className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-black text-black"
                required
              />
            </div>

            <div>
              <label className="text-xs font-black text-black block mb-1">Description (Optional)</label>
              <textarea
                value={newShelfDesc}
                onChange={(e) => setNewShelfDesc(e.target.value)}
                placeholder="Notes about the focus and scope of this collection..."
                rows={3}
                className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-black text-black"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddShelfModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-black text-black hover:bg-neutral-100 border-2 border-black"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateShelf}
                className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-black shadow-md border-2 border-black"
              >
                Create Shelf
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </DashboardWrapper>
  );
};
