import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Star,
  Heart,
  Search,
  Filter,
  Trash2,
  Play,
  Share2,
  BookOpen,
  Sparkles,
  ArrowUpDown,
  FileText,
  CheckCircle2,
  Plus
} from 'lucide-react';
import { Book } from '../../types';

interface FavoritesSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const FavoritesSection: React.FC<FavoritesSectionProps> = ({ navigate }) => {
  const { books, myLibrary, toggleFavorite, getBookById } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'rating' | 'title'>('date');

  // Favorite notes state
  const [notesMap, setNotesMap] = useState<Record<string, string>>({
    'book-1': 'Essential reference text for distributed state replication and transactions.',
    'book-2': 'Foundational rules for component separation and clean interfaces.'
  });

  // Get favorite books
  const favoriteItems = useMemo(() => {
    // Collect all library items marked favorite or first few mock favorites
    const favIds = myLibrary.filter(i => i.isFavorite).map(i => i.bookId);
    // If empty, provide standard initial set
    const activeFavIds = favIds.length > 0 ? favIds : ['book-1', 'book-2', 'book-3'];

    return activeFavIds.map(id => getBookById(id)).filter(Boolean) as Book[];
  }, [myLibrary, books, getBookById]);

  const filteredFavorites = useMemo(() => {
    return favoriteItems.filter(book => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = book.title.toLowerCase().includes(q);
        const matchAuthor = book.author.toLowerCase().includes(q);
        const matchNote = (notesMap[book.id] || '').toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchNote) return false;
      }

      if (categoryFilter !== 'all' && book.category !== categoryFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });
  }, [favoriteItems, searchQuery, categoryFilter, sortBy, notesMap]);

  const handleShareList = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Check out my favorite academic books list with ${favoriteItems.length} curated volumes!`);
      showToast('Favorites Shared', 'Curated favorites list link copied to clipboard.', 'success');
    }
  };

  const handleUpdateNote = (bookId: string) => {
    const currentNote = notesMap[bookId] || '';
    const newNote = prompt('Add/Update personal favorite note for this book:', currentNote);
    if (newNote !== null) {
      setNotesMap(prev => ({ ...prev, [bookId]: newNote }));
      showToast('Note Saved', 'Favorite note updated successfully.', 'success');
    }
  };

  const categories = useMemo(() => Array.from(new Set(favoriteItems.map(b => b.category))), [favoriteItems]);

  return (
    <div className="space-y-6" id="favorites-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Star className="w-4 h-4 fill-white text-white" />
              22. Starred & Favorite Books Repository
            </div>
            <h2 className="text-2xl font-black text-white mt-1">My Starred Favorites ({favoriteItems.length})</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Personal bookshelf of highest-priority literature, custom study annotations, and quick reading launchers.
            </p>
          </div>

          <button
            onClick={handleShareList}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Favorite List</span>
          </button>
        </div>
      </div>

      {/* Toolbar: Search, Filter, Sort */}
      <div className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search favorites by title, author, or personal note..."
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
            <option value="all">All Categories ({favoriteItems.length})</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
          >
            <option value="date">Date Added</option>
            <option value="rating">Highest Rating</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Favorites Grid */}
      {filteredFavorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFavorites.map(book => {
            const note = notesMap[book.id];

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
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                          {book.category}
                        </span>
                        <button
                          onClick={() => {
                            toggleFavorite(book.id);
                            showToast('Favorites Updated', `Removed "${book.title}" from favorites`, 'info');
                          }}
                          className="p-1 text-black hover:scale-110 transition-transform cursor-pointer"
                          title="Remove Favorite"
                        >
                          <Star className="w-4 h-4 fill-black text-black" />
                        </button>
                      </div>

                      <h3
                        onClick={() => navigate('book', book.id)}
                        className="font-black text-sm text-black line-clamp-2 cursor-pointer hover:underline"
                      >
                        {book.title}
                      </h3>
                      <p className="text-xs text-neutral-800 font-medium truncate">by {book.author}</p>
                      <div className="flex items-center gap-1 text-xs font-bold text-black pt-1">
                        <Star className="w-3.5 h-3.5 fill-black text-black" />
                        <span>{book.rating}</span>
                        <span className="text-[10px] text-neutral-600 font-normal">({book.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Personal Note Box */}
                  <div
                    onClick={() => handleUpdateNote(book.id)}
                    className="p-2.5 rounded-xl bg-neutral-100 border border-black text-xs cursor-pointer hover:bg-neutral-200 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[10px] font-black text-black uppercase mb-0.5">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        Personal Note
                      </span>
                      <span className="text-neutral-600 font-bold underline">Edit</span>
                    </div>
                    <p className="text-neutral-800 font-medium italic line-clamp-2">
                      {note ? `"${note}"` : 'Click to add personal study notes or key takeaways...'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-black">
                  <button
                    onClick={() => openReader(book)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Quick Read</span>
                  </button>
                  <button
                    onClick={() => navigate('book', book.id)}
                    className="px-3 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 transition-colors cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-2xl border-2 border-dashed border-black text-center space-y-3 bg-neutral-50">
          <Star className="w-10 h-10 text-black mx-auto" />
          <h4 className="text-sm font-black text-black">No favorite books found</h4>
          <p className="text-xs text-black max-w-sm mx-auto">
            Star books as you browse the library or discover new titles to curate your private favorites list.
          </p>
        </div>
      )}
    </div>
  );
};
