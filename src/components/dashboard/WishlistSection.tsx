import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Gift,
  BookmarkPlus,
  Play,
  Share2,
  Trash2,
  Bell,
  BellRing,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Search,
  Sparkles,
  Layers,
  Star
} from 'lucide-react';
import { Book } from '../../types';

interface WishlistSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const WishlistSection: React.FC<WishlistSectionProps> = ({ navigate }) => {
  const { books, myLibrary, addToLibrary, getBookById } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Wishlist items with priority and availability notifications
  const [wishlistItems, setWishlistItems] = useState([
    {
      id: 'wish-1',
      bookId: 'book-3',
      priority: 'high' as const,
      notifyAvailable: true,
      addedDate: '2026-08-10'
    },
    {
      id: 'wish-2',
      bookId: 'book-4',
      priority: 'medium' as const,
      notifyAvailable: false,
      addedDate: '2026-08-12'
    },
    {
      id: 'wish-3',
      bookId: 'book-5',
      priority: 'high' as const,
      notifyAvailable: true,
      addedDate: '2026-08-14'
    },
    {
      id: 'wish-4',
      bookId: 'book-6',
      priority: 'low' as const,
      notifyAvailable: false,
      addedDate: '2026-08-15'
    }
  ]);

  const handleMoveToReading = (bookId: string) => {
    addToLibrary(bookId, 'reading');
    setWishlistItems(prev => prev.filter(i => i.bookId !== bookId));
    showToast('Moved to Reading', 'Book transferred to your active Reading shelf.', 'success');
  };

  const handleMoveToWantToRead = (bookId: string) => {
    addToLibrary(bookId, 'want_to_read');
    setWishlistItems(prev => prev.filter(i => i.bookId !== bookId));
    showToast('Moved to Want-to-Read', 'Book transferred to Want to Read shelf.', 'success');
  };

  const handleRemove = (id: string) => {
    setWishlistItems(prev => prev.filter(i => i.id !== id));
    showToast('Removed', 'Book removed from wishlist.', 'info');
  };

  const handleToggleNotify = (id: string) => {
    setWishlistItems(prev => prev.map(i => {
      if (i.id === id) {
        const next = !i.notifyAvailable;
        showToast(
          next ? 'Notification Enabled' : 'Notification Disabled',
          next ? 'You will be notified when physical copies return to library.' : 'Availability alerts turned off.',
          'info'
        );
        return { ...i, notifyAvailable: next };
      }
      return i;
    }));
  };

  const handleShareWishlist = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Check out my academic research wishlist with ${wishlistItems.length} books!`);
      showToast('Wishlist Shared', 'Wishlist link copied to clipboard.', 'success');
    }
  };

  const filteredItems = useMemo(() => {
    return wishlistItems.filter(item => {
      const book = getBookById(item.bookId);
      if (!book) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!book.title.toLowerCase().includes(q) && !book.author.toLowerCase().includes(q)) {
          return false;
        }
      }

      if (priorityFilter !== 'all' && item.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [wishlistItems, searchQuery, priorityFilter, getBookById]);

  return (
    <div className="space-y-6" id="wishlist-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Gift className="w-4 h-4 text-white" />
              23. Academic Wishlist & Reservation Queue
            </div>
            <h2 className="text-2xl font-black text-white mt-1">My Book Wishlist ({wishlistItems.length})</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Prioritize upcoming acquisitions, queue library borrowing reservations, and monitor availability alerts.
            </p>
          </div>

          <button
            onClick={handleShareWishlist}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Wishlist</span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search wishlist by title or author..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Wishlist Items List */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map(item => {
            const book = getBookById(item.bookId);
            if (!book) return null;

            return (
              <div
                key={item.id}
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
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded border border-black uppercase ${
                          item.priority === 'high' ? 'bg-black text-white' : 'bg-neutral-200 text-black'
                        }`}>
                          {item.priority} Priority
                        </span>
                        <button
                          onClick={() => handleToggleNotify(item.id)}
                          className="p-1 rounded hover:bg-neutral-200 text-black cursor-pointer"
                          title="Toggle Availability Alert"
                        >
                          {item.notifyAvailable ? <BellRing className="w-4 h-4 text-black" /> : <Bell className="w-4 h-4 text-neutral-400" />}
                        </button>
                      </div>

                      <h3
                        onClick={() => navigate('book', book.id)}
                        className="font-black text-sm text-black line-clamp-2 cursor-pointer hover:underline"
                      >
                        {book.title}
                      </h3>
                      <p className="text-xs text-neutral-800 font-medium truncate">by {book.author}</p>

                      <div className="flex items-center justify-between text-[11px] font-bold text-neutral-700 bg-neutral-100 p-1.5 rounded-lg border border-black mt-1">
                        <span>Copies: {book.availableCopies} available</span>
                        <span className="font-mono text-black">Digital Ready</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transfer Actions */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black">
                  <button
                    onClick={() => handleMoveToReading(book.id)}
                    className="py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Reading</span>
                  </button>
                  <button
                    onClick={() => handleMoveToWantToRead(book.id)}
                    className="py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>To Want-to-Read</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <Gift className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No wishlist items found</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Add books to your wishlist when browsing to queue up future reading plans.
          </p>
        </div>
      )}
    </div>
  );
};
