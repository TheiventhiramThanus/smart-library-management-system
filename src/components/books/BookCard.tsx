import React from 'react';
import { Book } from '../../types';
import { Star, BookOpen, Heart, Check, Clock, Bookmark, Sparkles, ChevronRight, Eye } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';

interface BookCardProps {
  book: Book;
  viewMode?: 'grid' | 'list' | 'compact';
  onSelectBook: (id: string) => void;
  onQuickPreview?: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  viewMode = 'grid',
  onSelectBook,
  onQuickPreview
}) => {
  const { getUserLibraryItem, toggleFavorite, addToLibrary, myLibrary } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  const libraryItem = getUserLibraryItem(book.id);
  const isFav = libraryItem?.isFavorite;
  const progressPercent = libraryItem?.progress?.percentage || 0;
  const isReading = libraryItem?.shelf === 'reading';
  const isCompleted = libraryItem?.shelf === 'completed';

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(book.id);
    showToast(
      isFav ? 'Removed Favorite' : 'Added to Favorites',
      `"${book.title}" ${isFav ? 'removed from' : 'saved to'} favorites.`,
      'info'
    );
  };

  const handleReadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openReader(book);
  };

  const handleAddShelfClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToLibrary(book.id, 'want_to_read');
    showToast('Added to My Library', `"${book.title}" added to your Want to Read shelf.`, 'success');
  };

  if (viewMode === 'list') {
    return (
      <div
        onClick={() => onSelectBook(book.id)}
        className="group bg-white border-2 border-black hover:border-black rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all duration-200 hover:shadow-lg cursor-pointer"
        id={`book-card-list-${book.id}`}
      >
        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
          <div className="relative w-20 sm:w-24 h-28 sm:h-32 rounded-xl overflow-hidden shadow-md shrink-0 bg-slate-100 border-2 border-black">
            <img
              src={book.coverUrl}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            {book.isFeatured && (
              <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-black text-white text-[11px] font-black tracking-wider border border-white shadow">
                FEATURED
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-black text-white shadow-xs">
                {book.category}
              </span>
              <span className="text-xs font-bold text-black bg-slate-100 px-2 py-0.5 rounded-md border border-black/30">
                {book.publishYear} • {book.pages} pp
              </span>
              {book.difficulty && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-white text-black border-2 border-black shadow-xs">
                  {book.difficulty}
                </span>
              )}
            </div>

            <h3 className="font-black text-black text-base sm:text-lg group-hover:underline transition-colors mt-1 truncate">
              {book.title}
            </h3>
            <p className="text-xs text-black mt-0.5 font-semibold">
              by <span className="font-black text-black underline">{book.author}</span>
            </p>

            <p className="text-xs text-black mt-1.5 line-clamp-2 leading-relaxed font-medium">
              {book.description}
            </p>

            {/* Reading progress in list mode */}
            {progressPercent > 0 && (
              <div className="mt-3 max-w-xs">
                <div className="flex items-center justify-between text-xs mb-1 font-bold text-black">
                  <span>
                    {isCompleted ? 'Finished Reading' : `${progressPercent}% Completed`}
                  </span>
                  <span className="font-mono font-bold">
                    p. {libraryItem?.progress?.currentPage} / {book.pages}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 border-2 border-black rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* List Action Buttons */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-black/10">
          <div className="flex items-center gap-1.5 font-bold text-black">
            <Star className="w-4 h-4 text-black fill-black" />
            <span className="text-sm font-extrabold text-black">{book.rating}</span>
            <span className="text-xs text-black">({book.reviewCount})</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFavoriteClick}
              className={`p-2.5 rounded-xl border-2 border-black transition-all ${
                isFav
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
              title="Save to favorites"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
            </button>

            <button
              onClick={handleReadClick}
              className="px-4 py-2 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm border-2 border-black transition-all"
            >
              <BookOpen className="w-4 h-4" />
              {progressPercent > 0 ? 'Resume' : 'Read Now'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Grid View (Standard Archetype)
  return (
    <div
      onClick={() => onSelectBook(book.id)}
      className="group bg-white border-2 border-black hover:border-black rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:-translate-y-1 cursor-pointer text-black"
      id={`book-card-grid-${book.id}`}
    >
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Cover Presentation */}
        <div className="relative w-full h-52 sm:h-56 rounded-xl overflow-hidden shadow-inner bg-slate-100 border border-black mb-4">
          <img
            src={book.coverUrl}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges Overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {book.isFeatured && (
              <span className="px-2.5 py-1 rounded-lg bg-black text-white text-[11px] font-black tracking-wider border-2 border-white shadow-md">
                FEATURED
              </span>
            )}
            {book.isTrending && (
              <span className="px-2.5 py-1 rounded-lg bg-black text-white text-[11px] font-black tracking-wider border-2 border-white shadow-md">
                TRENDING
              </span>
            )}
            {book.isNewArrival && (
              <span className="px-2.5 py-1 rounded-lg bg-black text-white text-[11px] font-black tracking-wider border-2 border-white shadow-md">
                NEW
              </span>
            )}
          </div>

          {/* Quick Favorite & Preview buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button
              onClick={handleFavoriteClick}
              className={`p-2.5 rounded-xl transition-all shadow-md border-2 border-black ${
                isFav
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
              title="Save to favorites"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
            </button>
            {onQuickPreview && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickPreview(book);
                }}
                className="p-2.5 rounded-xl bg-white border-2 border-black text-black hover:bg-black hover:text-white shadow-md transition-all font-black"
                title="Quick Overview"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Availability Pill */}
          <div className="absolute bottom-2.5 left-2.5 z-10">
            <span
              className={`text-xs font-black px-2.5 py-1 rounded-lg shadow-md border-2 border-black ${
                book.isAvailable
                  ? 'bg-white text-black'
                  : 'bg-black text-white'
              }`}
            >
              {book.isAvailable ? `${book.availableCopies} Available` : 'Reserved'}
            </span>
          </div>
        </div>

        {/* Category & Rating */}
        <div className="flex items-center justify-between gap-2 text-xs mb-2 font-bold">
          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-black text-white truncate uppercase tracking-wider">
            {book.category}
          </span>
          <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 px-2 py-0.5 rounded-md border border-black/20">
            <Star className="w-3.5 h-3.5 text-black fill-black" />
            <span className="font-black text-black text-xs">{book.rating}</span>
            <span className="text-[11px] text-black font-semibold">({book.reviewCount})</span>
          </div>
        </div>

        {/* Title & Author */}
        <h3 className="font-black text-black text-base sm:text-lg leading-snug group-hover:underline transition-colors line-clamp-2">
          {book.title}
        </h3>
        <p className="text-xs text-black font-bold mt-1">
          by <span className="font-black text-black underline">{book.author}</span>
        </p>

        {/* Description snippet */}
        <p className="text-xs text-black font-medium mt-2 line-clamp-2 leading-relaxed flex-1">
          {book.description}
        </p>

        {/* Reading progress bar if started */}
        {progressPercent > 0 && (
          <div className="mt-3 pt-2 border-t-2 border-black">
            <div className="flex items-center justify-between text-xs mb-1 font-black text-black">
              <span>
                {isCompleted ? 'Completed' : `${progressPercent}% Read`}
              </span>
              <span className="text-black text-xs font-mono font-bold">
                p. {libraryItem?.progress?.currentPage} of {book.pages}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 border-2 border-black rounded-full overflow-hidden">
              <div
                className="h-full bg-black rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-4 pt-0 border-t-2 border-black mt-2 flex items-center gap-2">
        <button
          onClick={handleReadClick}
          className="flex-1 py-2 px-3 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all border-2 border-black"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {progressPercent > 0 ? 'Resume Reading' : 'Start Reading'}
        </button>

        {!libraryItem && (
          <button
            onClick={handleAddShelfClick}
            className="p-2 rounded-xl bg-white border-2 border-black hover:bg-slate-100 text-black text-xs font-bold transition-colors"
            title="Add to Want to Read"
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
