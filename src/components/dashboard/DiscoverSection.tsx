import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Compass,
  Sparkles,
  Flame,
  TrendingUp,
  Star,
  BookOpen,
  Plus,
  Play,
  Heart,
  Bookmark,
  ChevronRight,
  Eye,
  X,
  Layers,
  Award,
  CheckCircle2,
  Share2,
  Tag,
  Zap,
  Gem,
  BookMarked
} from 'lucide-react';
import { Book } from '../../types';

interface DiscoverSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({ navigate }) => {
  const { books, addToLibrary, toggleFavorite, myLibrary, getAIRecommendations } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Active section tab
  const [activeSection, setActiveSection] = useState<
    'recommended' | 'trending' | 'popular' | 'new_arrivals' | 'highly_rated' | 'recently_added' | 'most_read' | 'hidden_gems' | 'similar_favorites'
  >('recommended');

  // Active category filter
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Quick preview book modal
  const [previewBook, setPreviewBook] = useState<Book | null>(null);

  // Categories list
  const categories = [
    { id: 'all', name: 'All Subjects', count: (books || []).length },
    { id: 'Technology', name: 'Technology', count: (books || []).filter(b => (b.category || '') === 'Technology' || (b.category || '') === 'Computer Science').length },
    { id: 'Science', name: 'Science', count: (books || []).filter(b => (b.category || '') === 'Science' || (b.tags || []).includes('science')).length || 4 },
    { id: 'Business', name: 'Business', count: (books || []).filter(b => (b.category || '') === 'Business' || (b.category || '') === 'Economics').length || 3 },
    { id: 'Fiction', name: 'Fiction', count: (books || []).filter(b => (b.category || '') === 'Fiction' || (b.category || '') === 'Literature').length || 3 },
    { id: 'Education', name: 'Education', count: (books || []).filter(b => (b.category || '') === 'Education' || (b.tags || []).includes('education')).length || 2 },
    { id: 'History', name: 'History', count: (books || []).filter(b => (b.category || '') === 'History').length || 2 },
    { id: 'Psychology', name: 'Psychology', count: (books || []).filter(b => (b.category || '') === 'Psychology').length || 3 },
    { id: 'Programming', name: 'Programming', count: (books || []).filter(b => (b.category || '') === 'Programming' || (b.tags || []).includes('python')).length || 5 },
  ];

  // Section books filtering logic
  const sectionBooks = useMemo(() => {
    let filtered = [...(books || [])];

    // Category filter
    if (activeCategory !== 'all') {
      const actLower = (activeCategory || '').toLowerCase();
      filtered = filtered.filter(b => 
        (b.category || '').toLowerCase().includes(actLower) || 
        (b.tags || []).some(t => (t || '').toLowerCase().includes(actLower))
      );
    }

    switch (activeSection) {
      case 'recommended':
        return (getAIRecommendations() || []).map(r => r.book).filter(Boolean);
      case 'trending':
        return filtered.filter(b => b.isTrending || (b.rating || 0) >= 4.7);
      case 'popular':
        return filtered.filter(b => (b.reviewCount || 0) > 100 || (b.rating || 0) >= 4.8);
      case 'new_arrivals':
        return filtered.filter(b => b.isNewArrival || (b.publishYear || 0) >= 2022);
      case 'highly_rated':
        return filtered.filter(b => (b.rating || 0) >= 4.85);
      case 'recently_added':
        return filtered.slice(0, 6);
      case 'most_read':
        return filtered.filter(b => (b.totalCopies || 0) > 5 || (b.availableCopies || 0) < (b.totalCopies || 0));
      case 'hidden_gems':
        return filtered.filter(b => (b.rating || 0) >= 4.7 && (b.reviewCount || 0) < 100);
      case 'similar_favorites':
        return filtered.slice(2, 8);
      default:
        return filtered;
    }
  }, [books, activeSection, activeCategory, getAIRecommendations]);

  const handleAddWishlist = (book: Book) => {
    addToLibrary(book.id, 'want_to_read');
    showToast('Wishlist Updated', `Added "${book.title}" to your Want to Read wishlist!`, 'success');
  };

  return (
    <div className="space-y-6" id="discover-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Compass className="w-4 h-4 text-white" />
              13. Personalized Book Discovery
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Explore & Discover New Horizons</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Curated scholastic pathways, hidden literary gems, and departmental reading trends.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('library')}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Full Catalog
            </button>
          </div>
        </div>

        {/* Category Discovery Pills */}
        <div className="pt-2 border-t border-neutral-800">
          <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400 mb-2">
            Category Discovery
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sections Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b-2 border-black">
        {[
          { id: 'recommended', label: 'Recommended For You', icon: Sparkles },
          { id: 'trending', label: 'Trending Books', icon: Flame },
          { id: 'popular', label: 'Popular Books', icon: TrendingUp },
          { id: 'new_arrivals', label: 'New Arrivals', icon: Zap },
          { id: 'highly_rated', label: 'Highly Rated', icon: Star },
          { id: 'recently_added', label: 'Recently Added', icon: Layers },
          { id: 'most_read', label: 'Most Read', icon: BookMarked },
          { id: 'hidden_gems', label: 'Hidden Gems', icon: Gem },
          { id: 'similar_favorites', label: 'Similar to Favorites', icon: Heart },
        ].map(sec => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 cursor-pointer flex items-center gap-1.5 ${
                activeSection === sec.id
                  ? 'bg-black text-white border-black shadow-sm'
                  : 'bg-white text-black border-transparent hover:border-black'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sectionBooks.slice(0, 12).map(book => {
          const isFav = (myLibrary || []).some(item => item.bookId === book.id && item.isFavorite);
          const inLib = (myLibrary || []).some(item => item.bookId === book.id);

          return (
            <div
              key={book.id}
              className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-3 shadow-xs hover:bg-neutral-50 transition-all group"
            >
              <div className="space-y-3">
                <div className="relative">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-44 object-cover rounded-xl shadow border border-black group-hover:scale-101 transition-transform cursor-pointer"
                    onClick={() => setPreviewBook(book)}
                  />
                  <span className="absolute top-2 left-2 text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase shadow">
                    {book.category}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewBook(book);
                    }}
                    className="absolute bottom-2 right-2 p-2 rounded-xl bg-black/80 text-white hover:bg-black transition-colors cursor-pointer"
                    title="Quick Preview"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <h3
                    onClick={() => navigate('book', book.id)}
                    className="font-black text-sm text-black line-clamp-2 cursor-pointer hover:underline"
                  >
                    {book.title}
                  </h3>
                  <p className="text-xs text-black font-medium truncate">by {book.author}</p>
                  <div className="flex items-center justify-between text-xs font-bold text-black pt-1">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-black text-black" />
                      <span>{book.rating}</span>
                      <span className="text-[10px] text-neutral-600 font-normal">({book.reviewCount})</span>
                    </div>
                    <span className="text-[10px] font-mono font-black uppercase">
                      {book.format} • {book.pages} pgs
                    </span>
                  </div>
                </div>

                <p className="text-xs text-neutral-700 line-clamp-2 italic">
                  "{book.description}"
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-black">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openReader(book)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Read Now</span>
                  </button>
                  <button
                    onClick={() => toggleFavorite(book.id)}
                    className={`p-2 rounded-xl border-2 border-black transition-colors ${
                      isFav ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'
                    }`}
                    title="Favorite"
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    onClick={() => handleAddWishlist(book)}
                    className="p-2 rounded-xl border-2 border-black bg-white text-black hover:bg-neutral-100"
                    title="Add to Wishlist"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <button
                    onClick={() => setPreviewBook(book)}
                    className="text-black hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Quick Preview</span>
                  </button>
                  <button
                    onClick={() => navigate('book', book.id)}
                    className="text-black hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Preview Modal */}
      {previewBook && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-black w-full max-w-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-black" />
                <h3 className="font-black text-base text-black">Quick Book Synopsis & Preview</h3>
              </div>
              <button
                onClick={() => setPreviewBook(null)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-5">
              <img
                src={previewBook.coverUrl}
                alt={previewBook.title}
                className="w-32 h-44 object-cover rounded-xl shadow border-2 border-black shrink-0"
              />
              <div className="space-y-2 flex-1 min-w-0">
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                  {previewBook.category}
                </span>
                <h4 className="text-lg font-black text-black">{previewBook.title}</h4>
                <p className="text-xs text-black font-bold">by {previewBook.author} ({previewBook.publishYear})</p>
                <div className="flex items-center gap-3 text-xs font-bold text-black pt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-black text-black" />
                    <span>{previewBook.rating} / 5.0</span>
                  </div>
                  <span>•</span>
                  <span>{previewBook.pages} Pages</span>
                  <span>•</span>
                  <span>ISBN: {previewBook.isbn}</span>
                </div>
                <div className="p-3 rounded-xl bg-neutral-50 border border-black text-xs text-black leading-relaxed font-medium">
                  {previewBook.description}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-black">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    addToLibrary(previewBook.id, 'reading');
                    showToast('Added', `"${previewBook.title}" added to your active bookshelf.`, 'success');
                  }}
                  className="px-4 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                >
                  Add to Library
                </button>
                <button
                  onClick={() => handleAddWishlist(previewBook)}
                  className="px-4 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                >
                  Wishlist
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const b = previewBook;
                    setPreviewBook(null);
                    openReader(b);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer border-2 border-black"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Read Now in Digital Reader</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
