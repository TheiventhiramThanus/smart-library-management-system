import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useReader } from '../context/ReaderContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { BookCard } from '../components/books/BookCard';
import {
  BookOpen,
  Heart,
  Bookmark,
  Share2,
  Download,
  Star,
  CheckCircle2,
  Calendar,
  Layers,
  Globe,
  Building,
  User,
  ThumbsUp,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  BookMarked,
  Tag,
  Eye,
  FileText,
  Lock,
  ChevronRight,
  ChevronLeft,
  LogIn,
  Maximize2,
  HelpCircle,
  Award,
  BookCheck,
  Clock,
  Volume2,
  Check,
  Compass
} from 'lucide-react';
import { Book } from '../types';

interface BookDetailsPageProps {
  bookId: string;
  navigate: (route: string, param?: string) => void;
}

export const BookDetailsPage: React.FC<BookDetailsPageProps> = ({ bookId, navigate }) => {
  const {
    getBookById,
    books,
    getUserLibraryItem,
    addToLibrary,
    toggleFavorite,
    toggleDownloaded,
    getReviewsForBook,
    addReview,
    voteHelpfulReview,
    borrowPhysicalBook
  } = useLibrary();

  const { openReader } = useReader();
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useNotification();

  const book = getBookById(bookId) || books.find(b => b.id === 'book-1') || books[0];

  if (!book) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <BookOpen className="w-12 h-12 text-black mx-auto" />
        <h2 className="text-xl font-black text-black">Book Not Found</h2>
        <p className="text-sm text-neutral-600">The requested book could not be located in the catalog.</p>
        <button
          onClick={() => navigate('library')}
          className="px-5 py-2.5 bg-black text-white font-black text-xs rounded-xl border border-black"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const libraryItem = getUserLibraryItem(book.id);
  const reviews = getReviewsForBook(book.id);

  // Active Main Navigation / View Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'preview' | 'toc' | 'author' | 'reviews'>('overview');

  // Preview Reader State
  const [previewPage, setPreviewPage] = useState<number>(1);
  const [previewFontSize, setPreviewFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [previewTheme, setPreviewTheme] = useState<'light' | 'sepia' | 'dark'>('light');

  // Review Form Modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewTags, setReviewTags] = useState('Insightful, Highly Recommended');

  // Related Books Calculations
  // 1. Same Author
  const sameAuthorBooks = (books || [])
    .filter(b => b.id !== book.id && (b.author || '').toLowerCase() === (book.author || '').toLowerCase())
    .slice(0, 4);

  // 2. Same Category
  const sameCategoryBooks = (books || [])
    .filter(b => b.id !== book.id && (b.category || '').toLowerCase() === (book.category || '').toLowerCase())
    .slice(0, 4);

  // 3. Similar / Recommended (shared tags or top rated in discipline)
  const bookTags = book.tags || [];
  const similarBooks = (books || [])
    .filter(b => b.id !== book.id && ((b.tags || []).some(t => bookTags.includes(t)) || (b.rating || 0) >= 4.7))
    .slice(0, 4);

  const isFavorite = libraryItem?.isFavorite;
  const isDownloaded = libraryItem?.isDownloaded;
  const progressPercent = libraryItem?.progress?.percentage || 0;

  // Actions
  const handleStartReading = () => {
    openReader(book);
  };

  const handleBorrowPhysical = () => {
    const success = borrowPhysicalBook(book.id);
    if (success) {
      showToast('Physical Copy Borrowed', `Loan registered for "${book.title}". Please collect at the desk.`, 'success');
    } else {
      showToast('Unavailable', 'No physical copies available at this moment.', 'warning');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link Copied', 'Book details link copied to clipboard.', 'success');
    }
  };

  const handleAddToLibrary = (shelf: 'reading' | 'want_to_read' | 'completed' = 'want_to_read') => {
    addToLibrary(book.id, shelf);
    showToast('Saved to Library', `"${book.title}" added to your personal library (${shelf.replace('_', ' ')}).`, 'success');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) return;

    addReview({
      bookId: book.id,
      userId: currentUser?.id || 'guest-user',
      userName: currentUser?.name || 'Academic Scholar',
      userAvatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      userRole: currentUser?.role === 'student' ? 'Student Scholar' : 'Verified Reader',
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
      isVerifiedBorrower: true,
      tags: reviewTags.split(',').map(t => t.trim()).filter(Boolean)
    });

    showToast('Review Submitted', 'Thank you for sharing your academic review!', 'success');
    setReviewTitle('');
    setReviewComment('');
    setShowReviewModal(false);
  };

  // Sample Preview Content (Chapters fallback)
  const samplePages = book.chapters && book.chapters.length > 0 ? book.chapters : [
    {
      id: 'preview-ch1',
      title: 'Chapter 1: Foundational Principles & Architecture',
      pageNumber: 1,
      content: `Welcome to the digital preview of ${book.title}.

"${book.description}"

In this opening chapter, the author sets the context for modern inquiry. The core principles discussed here form the bedrock for subsequent investigations, demonstrating both historical evolution and state-of-the-art methodology.

Key Takeaways from this section:
1. Systematic understanding of core primitives and terminology.
2. Rigorous evaluation of edge cases and systemic failure modes.
3. Practical application across scalable distributed systems and human behavior.`
    },
    {
      id: 'preview-ch2',
      title: 'Chapter 2: Methods, Models, and Structured Analysis',
      pageNumber: 2,
      content: `Continuing from Chapter 1, we delve into concrete analysis and mathematical paradigms.

${book.excerpt || 'Data models and disciplined frameworks are the most important part of developing robust systems, because they determine how we reason about complexity.'}

By formalizing our approach, we can uncover non-obvious insights and construct models that withstand rigorous peer review and real-world deployment.`
    },
    {
      id: 'preview-ch3',
      title: 'Chapter 3: Advanced Insights & Research Frontiers',
      pageNumber: 3,
      content: `This section highlights emerging trends and forward-looking research directions.

Whether evaluating empirical metrics or philosophical implications, the insights presented here serve as a springboard for both practitioners and academic scholars seeking mastery.`
    }
  ];

  const currentSamplePage = samplePages[Math.min(previewPage - 1, samplePages.length - 1)] || samplePages[0];

  // Rating Distribution Calculation
  const ratingCounts = [5, 4, 3, 2, 1].map(stars => {
    const count = reviews.filter(r => r.rating === stars).length;
    const pct = reviews.length > 0 ? (count / reviews.length) * 100 : stars === 5 ? 75 : stars === 4 ? 20 : 5;
    return { stars, count, pct };
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-10 text-black bg-white">
      {/* Top Breadcrumbs & Back Bar */}
      <div className="flex items-center justify-between border-b-2 border-black pb-4">
        <div className="flex items-center gap-2 text-xs font-bold">
          <button
            onClick={() => navigate('home')}
            className="hover:underline text-black"
          >
            Home
          </button>
          <span>/</span>
          <button
            onClick={() => navigate('categories', book.category.toLowerCase())}
            className="hover:underline text-black"
          >
            {book.category}
          </button>
          <span>/</span>
          <span className="font-black truncate max-w-[200px] sm:max-w-xs">{book.title}</span>
        </div>

        <button
          onClick={() => navigate('library')}
          className="text-xs font-black text-black hover:bg-slate-100 border-2 border-black px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
          id="back-to-catalog-btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Catalog
        </button>
      </div>

      {/* 1. BOOK HEADER & HERO SECTION */}
      <section className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Large Book Cover & Quick Floating Badges */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl bg-white border-2 border-black group">
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              
              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {book.isFeatured && (
                  <span className="px-3 py-1 rounded-lg bg-black text-white text-[11px] font-black uppercase tracking-wider border border-white shadow">
                    Featured
                  </span>
                )}
                {book.isTrending && (
                  <span className="px-3 py-1 rounded-lg bg-white text-black text-[11px] font-black uppercase tracking-wider border-2 border-black shadow">
                    🔥 Trending
                  </span>
                )}
              </div>

              {/* Status Pill */}
              <div className="absolute bottom-3 right-3">
                <span className="px-3 py-1 rounded-full bg-white text-black text-[11px] font-black border-2 border-black shadow">
                  {book.isAvailable ? `${book.availableCopies} Available` : 'Reserved'}
                </span>
              </div>
            </div>

            {/* Quick Action Button Group under Cover */}
            <div className="w-full max-w-sm grid grid-cols-4 gap-2 mt-4">
              <button
                onClick={() => {
                  toggleFavorite(book.id);
                  showToast(isFavorite ? 'Removed from Favorites' : 'Saved to Favorites', `"${book.title}" updated.`);
                }}
                className={`py-2 rounded-xl border-2 border-black text-xs font-black flex flex-col items-center justify-center gap-1 transition-all ${
                  isFavorite ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
                title="Favorite Book"
                id="book-details-favorite-btn"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : 'text-black'}`} />
                <span className="text-[10px]">Favorite</span>
              </button>

              <button
                onClick={() => handleAddToLibrary('want_to_read')}
                className="py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex flex-col items-center justify-center gap-1 transition-all"
                title="Add to Library"
                id="book-details-save-shelf-btn"
              >
                <Bookmark className="w-4 h-4 text-black" />
                <span className="text-[10px]">Library</span>
              </button>

              <button
                onClick={() => {
                  toggleDownloaded(book.id);
                  showToast(isDownloaded ? 'Removed Offline Copy' : 'Downloaded for Offline Reading', `"${book.title}" offline storage synced.`);
                }}
                className={`py-2 rounded-xl border-2 border-black text-xs font-black flex flex-col items-center justify-center gap-1 transition-all ${
                  isDownloaded ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
                title="Download for offline"
                id="book-details-download-btn"
              >
                <Download className="w-4 h-4" />
                <span className="text-[10px]">{isDownloaded ? 'Saved' : 'Offline'}</span>
              </button>

              <button
                onClick={handleShare}
                className="py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex flex-col items-center justify-center gap-1 transition-colors"
                title="Share Book"
                id="book-details-share-btn"
              >
                <Share2 className="w-4 h-4 text-black" />
                <span className="text-[10px]">Share</span>
              </button>
            </div>
          </div>

          {/* Book Information & Metadata */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              
              {/* Category, Difficulty & Publication Year */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => navigate('categories', book.category.toLowerCase())}
                  className="px-3.5 py-1 rounded-full bg-black text-white text-xs font-black uppercase tracking-wider hover:bg-neutral-800 transition-colors"
                >
                  {book.category}
                </button>

                {book.difficulty && (
                  <span className="px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-bold">
                    {book.difficulty} Level
                  </span>
                )}

                <span className="px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-bold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Published {book.publishYear}
                </span>

                <span className="px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-bold">
                  {book.pages} Pages
                </span>
              </div>

              {/* Book Title & Author */}
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black text-black tracking-tight leading-tight">
                  {book.title}
                </h1>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-sm sm:text-base font-medium text-neutral-700">Written by</span>
                  <button
                    onClick={() => navigate('authors', book.author)}
                    className="text-base sm:text-lg font-black text-black underline hover:bg-slate-100 px-1 rounded transition-colors"
                  >
                    {book.author}
                  </button>
                  {book.edition && (
                    <span className="text-xs sm:text-sm font-bold text-neutral-600">
                      • {book.edition}
                    </span>
                  )}
                </div>
              </div>

              {/* Rating & Reviews Bar */}
              <div className="flex items-center gap-4 text-sm flex-wrap py-2 border-y-2 border-black/10">
                <div className="flex items-center gap-1.5">
                  <div className="flex text-black">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${s <= Math.round(book.rating) ? 'fill-black text-black' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                  <span className="font-black text-black text-base">{book.rating}</span>
                </div>
                <span className="text-black font-bold">•</span>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="font-bold text-black hover:underline cursor-pointer flex items-center gap-1"
                >
                  <MessageSquare className="w-4 h-4" />
                  {book.reviewCount || reviews.length} Reviews
                </button>
                <span className="text-black font-bold">•</span>
                <span className="font-bold text-black flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  {book.language || 'English'}
                </span>
              </div>

              {/* Full Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-black">
                  Book Synopsis & Overview
                </h3>
                <p className="text-sm sm:text-base text-neutral-800 font-medium leading-relaxed">
                  {book.description}
                </p>
              </div>

              {/* Topic Tags */}
              <div className="flex items-center gap-2 flex-wrap pt-2">
                <div className="flex items-center gap-1 text-xs font-black text-black bg-slate-100 px-2.5 py-1 rounded-lg border-2 border-black">
                  <Tag className="w-3.5 h-3.5 text-black" />
                  <span>Tags:</span>
                </div>
                {(book.tags || []).map((tag, i) => (
                  <button
                    key={i}
                    onClick={() => navigate('library', tag)}
                    className="text-xs font-black px-3 py-1 rounded-lg border-2 border-black bg-white text-black hover:bg-black hover:text-white shadow-xs transition-all cursor-pointer"
                  >
                    #{tag}
                  </button>
                ))}
              </div>

              {/* 2. BOOK INFORMATION METADATA TABLE */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-4 sm:p-5 rounded-2xl bg-white border-2 border-black text-xs mt-4 shadow-sm">
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">ISBN-13 / ID</span>
                  <span className="font-mono font-black text-black text-sm">{book.isbn13 || book.isbn}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Call Number</span>
                  <span className="font-mono font-black text-black text-sm">{book.callNumber || `QA${Math.floor(70 + (book.pages % 20))}.D${book.pages % 99} 2022`}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Dewey Decimal</span>
                  <span className="font-mono font-black text-black text-sm">{book.deweyDecimal || `00${4 + (book.pages % 5)}.${10 + (book.pages % 89)}`}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Publisher</span>
                  <span className="font-black text-black truncate block text-sm">{book.publisher}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Edition / Year</span>
                  <span className="font-black text-black text-sm">{book.edition || '1st Edition'} ({book.publishYear})</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Format / Binding</span>
                  <span className="font-black text-black capitalize text-sm">{book.format || 'Digital E-Book'} • {book.bindingType || 'Hardcover'}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Shelf Location</span>
                  <span className="font-black text-black text-sm">{book.locationShelf || 'Main Stack CS-04B'} {book.shelfRack ? `(${book.shelfRack})` : ''}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Copies & Availability</span>
                  <span className="font-black text-black text-sm">
                    {book.availableCopies} of {book.totalCopies} Available ({book.totalCopies - book.availableCopies} on loan)
                  </span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Accession Barcode</span>
                  <span className="font-mono font-black text-black text-xs">{book.barcode || `BC-${book.id.replace('book-', '100')}`}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">RFID Sensor Tag</span>
                  <span className="font-mono font-black text-black text-xs">{book.rfidTag || `RFID-${book.id.replace('book-', '99')}-SEC`}</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Language / Code</span>
                  <span className="font-black text-black text-xs">{book.language || 'English'} (en-US)</span>
                </div>
                <div>
                  <span className="text-black font-extrabold uppercase tracking-wider block text-[11px]">Physical Condition</span>
                  <span className="font-black text-emerald-800 text-xs">● {book.condition || 'Archival Quality'}</span>
                </div>
              </div>
            </div>

            {/* 3. PRIMARY ACTIONS BAR */}
            <div className="pt-6 border-t-2 border-black space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {/* Read Online */}
                <button
                  onClick={handleStartReading}
                  className="px-6 py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-black flex items-center gap-2 border-2 border-black transition-all flex-1 sm:flex-none justify-center shadow-md"
                  id="book-details-read-online-btn"
                >
                  <BookOpen className="w-4 h-4" />
                  {progressPercent > 0 ? `Resume Reading (${progressPercent}%)` : 'Read Online'}
                </button>

                {/* Download Full PDF */}
                <a
                  href={`/api/books/${encodeURIComponent(book.id)}/download-pdf`}
                  download
                  className="px-5 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black border-2 border-black flex items-center gap-2 transition-all shadow-md"
                  id="book-details-download-pdf-btn"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>

                {/* Sample Preview Trigger */}
                <button
                  onClick={() => setActiveTab('preview')}
                  className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs sm:text-sm font-black border-2 border-black flex items-center gap-2 transition-all"
                  id="book-details-sample-preview-btn"
                >
                  <Eye className="w-4 h-4" />
                  Book Preview (Sample)
                </button>

                {/* Add to Library */}
                <button
                  onClick={() => handleAddToLibrary('want_to_read')}
                  className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs sm:text-sm font-black border-2 border-black flex items-center gap-2 transition-all"
                  id="book-details-add-to-library-btn"
                >
                  <Bookmark className="w-4 h-4" />
                  Add to Library
                </button>

                {/* Borrow Physical */}
                <button
                  onClick={handleBorrowPhysical}
                  className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs sm:text-sm font-black border-2 border-black flex items-center gap-2 transition-all"
                  id="book-details-borrow-desk-btn"
                >
                  <BookMarked className="w-4 h-4" />
                  Borrow Physical Copy
                </button>
              </div>

              {/* Login to Continue Prompt (If Not Logged In) */}
              {!isAuthenticated && (
                <div className="p-3.5 rounded-xl bg-slate-50 border-2 border-black flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-black shrink-0" />
                    <span className="font-bold text-black">
                      Sign in with your academic account to sync bookmarks, highlight notes, and track reading goals.
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('user-dashboard')}
                    className="px-3 py-1.5 rounded-lg bg-black text-white font-black shrink-0 hover:bg-neutral-800 flex items-center gap-1 text-xs"
                    id="book-details-login-to-continue-btn"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login to Continue</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. MAIN NAVIGATION TABS */}
      <div className="border-b-2 border-black">
        <nav className="flex space-x-2 sm:space-x-4 text-xs sm:text-sm font-black overflow-x-auto">
          {[
            { id: 'overview', label: '📖 Full Description & Syllabus' },
            { id: 'preview', label: '👁️ Sample Pages & Reader' },
            { id: 'toc', label: '📑 Table of Contents' },
            { id: 'author', label: '✍️ Author Biography' },
            { id: 'reviews', label: `⭐ Reviews & Ratings (${reviews.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-4 rounded-t-xl border-t-2 border-x-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-black bg-black text-white font-black'
                  : 'border-transparent text-black hover:bg-slate-100'
              }`}
              id={`tab-btn-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* 5. TAB PANELS CONTENT */}
      <div className="pt-2">
        {/* Tab A: Full Description */}
        {activeTab === 'overview' && (
          <div className="space-y-6 text-sm text-black leading-relaxed">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black space-y-4 shadow-sm">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-black" />
                <h3 className="font-black text-black text-lg">Comprehensive Academic Synopsis</h3>
              </div>
              <p className="text-base text-neutral-800 leading-relaxed">{book.description}</p>
              
              {book.excerpt && (
                <div className="mt-4 p-5 rounded-2xl border-2 border-black bg-slate-50 italic text-neutral-900">
                  <span className="font-black not-italic block mb-1 text-xs uppercase tracking-wider text-black">
                    Selected Excerpt:
                  </span>
                  "{book.excerpt}"
                </div>
              )}

              {/* Target Learning Outcomes */}
              <div className="pt-4 border-t-2 border-black/10">
                <h4 className="text-xs font-black uppercase tracking-wider text-black mb-2">Key Pedagogical Insights</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium">
                  <div className="p-3 rounded-xl border border-black bg-white flex items-start gap-2">
                    <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                    <span>In-depth foundational framework and industry-validated best practices.</span>
                  </div>
                  <div className="p-3 rounded-xl border border-black bg-white flex items-start gap-2">
                    <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                    <span>Real-world case studies, architectural trade-offs, and empirical findings.</span>
                  </div>
                  <div className="p-3 rounded-xl border border-black bg-white flex items-start gap-2">
                    <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                    <span>Verified citations, chapter summaries, and self-assessment challenges.</span>
                  </div>
                  <div className="p-3 rounded-xl border border-black bg-white flex items-start gap-2">
                    <Check className="w-4 h-4 text-black shrink-0 mt-0.5" />
                    <span>Compatible with digital reader annotations and AI-guided study prompts.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab B: Book Preview & Sample Pages */}
        {activeTab === 'preview' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white text-[11px] font-black uppercase tracking-wider mb-1">
                    <Eye className="w-3.5 h-3.5" />
                    Interactive Preview Reader
                  </div>
                  <h3 className="text-xl font-black text-black">
                    Sample Reading: {book.title}
                  </h3>
                </div>

                {/* Reader Controls Toolbar */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Font Size Selector */}
                  <div className="flex items-center border-2 border-black rounded-xl p-1 bg-white">
                    {(['sm', 'md', 'lg'] as const).map(size => (
                      <button
                        key={size}
                        onClick={() => setPreviewFontSize(size)}
                        className={`px-2.5 py-1 text-xs font-black rounded-lg transition-colors ${
                          previewFontSize === size ? 'bg-black text-white' : 'text-black hover:bg-slate-100'
                        }`}
                      >
                        {size === 'sm' ? 'A-' : size === 'md' ? 'A' : 'A+'}
                      </button>
                    ))}
                  </div>

                  {/* Theme Selector */}
                  <div className="flex items-center border-2 border-black rounded-xl p-1 bg-white">
                    <button
                      onClick={() => setPreviewTheme('light')}
                      className={`px-2.5 py-1 text-xs font-black rounded-lg ${previewTheme === 'light' ? 'bg-black text-white' : 'text-black'}`}
                    >
                      Light
                    </button>
                    <button
                      onClick={() => setPreviewTheme('sepia')}
                      className={`px-2.5 py-1 text-xs font-black rounded-lg ${previewTheme === 'sepia' ? 'bg-black text-white' : 'text-black'}`}
                    >
                      Sepia
                    </button>
                    <button
                      onClick={() => setPreviewTheme('dark')}
                      className={`px-2.5 py-1 text-xs font-black rounded-lg ${previewTheme === 'dark' ? 'bg-black text-white' : 'text-black'}`}
                    >
                      Dark
                    </button>
                  </div>

                  {/* Open Full Reader */}
                  <button
                    onClick={handleStartReading}
                    className="px-3.5 py-2 rounded-xl bg-black text-white font-black text-xs border-2 border-black hover:bg-neutral-800 flex items-center gap-1.5"
                    title="Launch Full Digital Reader"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Full Reader</span>
                  </button>
                </div>
              </div>

              {/* Sample Page Content Display */}
              <div
                className={`p-6 sm:p-8 rounded-2xl border-2 border-black min-h-[360px] transition-colors leading-relaxed ${
                  previewTheme === 'dark'
                    ? 'bg-neutral-900 text-white border-black'
                    : previewTheme === 'sepia'
                    ? 'bg-amber-50 text-amber-950 border-black'
                    : 'bg-white text-black border-black'
                } ${
                  previewFontSize === 'sm'
                    ? 'text-xs leading-5'
                    : previewFontSize === 'lg'
                    ? 'text-lg leading-8'
                    : 'text-sm sm:text-base leading-7'
                }`}
              >
                <div className="pb-4 mb-4 border-b border-current/20 flex items-center justify-between text-xs font-bold opacity-80">
                  <span>{currentSamplePage.title}</span>
                  <span>Sample Section {previewPage} of {samplePages.length}</span>
                </div>

                <div className="font-serif whitespace-pre-line space-y-4 font-normal">
                  {currentSamplePage.content}
                </div>
              </div>

              {/* Sample Pager Navigation */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setPreviewPage(p => Math.max(p - 1, 1))}
                  disabled={previewPage === 1}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white disabled:opacity-30 disabled:cursor-not-allowed font-black text-xs flex items-center gap-1 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Sample
                </button>

                <div className="flex items-center gap-1">
                  {samplePages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPreviewPage(idx + 1)}
                      className={`w-8 h-8 rounded-xl border-2 border-black text-xs font-black transition-colors ${
                        previewPage === idx + 1 ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPreviewPage(p => Math.min(p + 1, samplePages.length))}
                  disabled={previewPage === samplePages.length}
                  className="px-4 py-2 rounded-xl border-2 border-black bg-white disabled:opacity-30 disabled:cursor-not-allowed font-black text-xs flex items-center gap-1 hover:bg-slate-100"
                >
                  Next Sample
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Callout to open full digital version */}
              <div className="p-4 rounded-2xl bg-black text-white border-2 border-black flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-black text-sm">Enjoying the preview?</p>
                  <p className="text-neutral-300">Access all {book.pages} pages, table of contents, and digital annotations.</p>
                </div>
                <button
                  onClick={handleStartReading}
                  className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded-xl text-xs font-black shrink-0 border border-white"
                >
                  Launch Full Digital Edition →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab C: Table of Contents */}
        {activeTab === 'toc' && (
          <div className="space-y-4">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                <h3 className="font-black text-lg text-black">Digital Chapter Breakdown</h3>
                <span className="text-xs font-bold text-black">{book.tableOfContents?.length || 5} Detailed Modules</span>
              </div>

              {book.tableOfContents && book.tableOfContents.length > 0 ? (
                <div className="divide-y-2 divide-black/10 border-2 border-black rounded-2xl overflow-hidden bg-white">
                  {book.tableOfContents.map((chap, i) => (
                    <div
                      key={i}
                      onClick={handleStartReading}
                      className="p-4 flex items-center justify-between hover:bg-slate-100 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-black text-white text-xs font-black flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="font-bold text-xs sm:text-sm text-black group-hover:underline">{chap.title}</span>
                      </div>
                      <span className="text-xs text-black font-mono font-black">Page {chap.page}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-600">Detailed digital table of contents indexed in the reader.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab D: Author Biography */}
        {activeTab === 'author' && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-black text-white flex items-center justify-center font-black text-2xl shrink-0 border-2 border-black shadow-md">
                {book.author.charAt(0)}
              </div>
              <div className="space-y-2 flex-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-black text-[11px] font-black uppercase">
                  <Award className="w-3.5 h-3.5" />
                  Distinguished Faculty & Author
                </div>
                <h3 className="font-black text-2xl text-black">{book.author}</h3>
                <p className="text-sm text-neutral-800 font-medium leading-relaxed">
                  {book.authorBio || `${book.author} is an esteemed author and researcher in the field of ${book.category}, with extensive publications in international journals and textbook curricula.`}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => navigate('authors', book.author)}
                    className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black transition-colors"
                  >
                    View Full Author Profile & Works →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab E: Reviews & Rating Breakdown */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            {/* Rating Breakdown Banner */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm">
              {/* Overall Score */}
              <div className="md:col-span-4 flex flex-col items-center justify-center p-4 md:border-r-2 md:border-black text-center">
                <div className="text-6xl font-black text-black tracking-tight">{book.rating}</div>
                <div className="flex text-black my-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star
                      key={s}
                      className={`w-5 h-5 ${s <= Math.round(book.rating) ? 'fill-black text-black' : 'text-slate-300'}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-black font-bold">Based on {reviews.length} peer & student reviews</p>

                <button
                  onClick={() => setShowReviewModal(true)}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs border-2 border-black transition-all flex items-center gap-1.5 shadow-sm"
                  id="write-review-modal-trigger-btn"
                >
                  <MessageSquare className="w-4 h-4" />
                  Write a Review
                </button>
              </div>

              {/* Rating Breakdown Bars */}
              <div className="md:col-span-8 space-y-2 flex flex-col justify-center">
                <h4 className="text-xs font-black uppercase tracking-wider text-black mb-1">Rating Breakdown</h4>
                {ratingCounts.map(({ stars, count, pct }) => (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-14 font-black text-black">{stars} Stars</span>
                    <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-black/30">
                      <div className="h-full bg-black rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-black font-mono font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* User Reviews List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b-2 border-black">
                <h4 className="text-base font-black text-black">User Reviews & Academic Feedback</h4>
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="text-xs font-black text-black hover:underline"
                >
                  + Add Your Review
                </button>
              </div>

              {reviews.length > 0 ? (
                reviews.map(rev => (
                  <div
                    key={rev.id}
                    className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-black space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          className="w-10 h-10 rounded-xl object-cover border-2 border-black"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-black">{rev.userName}</span>
                            {rev.isVerifiedBorrower && (
                              <span className="flex items-center gap-1 text-[10px] font-black text-white bg-black px-2 py-0.5 rounded-md">
                                <ShieldCheck className="w-3 h-3" /> Verified Reader
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-600 font-medium">{rev.userRole} • {rev.createdAt}</p>
                        </div>
                      </div>

                      <div className="flex text-black">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-black text-black' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <h5 className="font-black text-sm text-black">{rev.title}</h5>
                    <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed">{rev.comment}</p>

                    {rev.tags && rev.tags.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap pt-1">
                        {rev.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-black border border-black">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between text-xs text-neutral-600 border-t border-black/10">
                      <button
                        onClick={() => voteHelpfulReview(rev.id)}
                        className={`flex items-center gap-1.5 font-bold transition-colors ${
                          rev.isHelpfulByMe ? 'text-black font-black underline' : 'text-neutral-700 hover:text-black'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        Helpful ({rev.helpfulCount})
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center border-2 border-black rounded-2xl bg-white space-y-3">
                  <MessageSquare className="w-8 h-8 text-black mx-auto" />
                  <p className="text-xs font-bold text-neutral-700">No community reviews written yet for this title.</p>
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-4 py-2 bg-black text-white text-xs font-black rounded-xl border border-black"
                  >
                    Be the First to Review
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 6. RELATED BOOKS SECTIONS */}
      <div className="space-y-12 pt-8 border-t-2 border-black">
        
        {/* Same Author Books */}
        {sameAuthorBooks.length > 0 && (
          <section className="space-y-5" id="related-same-author-section">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-black block">Scholarly Works</span>
                <h3 className="text-xl font-black text-black">
                  More Books by {book.author}
                </h3>
              </div>
              <button
                onClick={() => navigate('authors', book.author)}
                className="text-xs font-black text-black hover:underline flex items-center gap-1"
              >
                <span>View Author Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {sameAuthorBooks.map(b => (
                <BookCard
                  key={b.id}
                  book={b}
                  onSelectBook={(id) => navigate('book', id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Same Category Books */}
        {sameCategoryBooks.length > 0 && (
          <section className="space-y-5" id="related-same-category-section">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-black block">Discipline Collection</span>
                <h3 className="text-xl font-black text-black">
                  Top Books in {book.category}
                </h3>
              </div>
              <button
                onClick={() => navigate('categories', book.category.toLowerCase())}
                className="text-xs font-black text-black hover:underline flex items-center gap-1"
              >
                <span>Explore {book.category}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {sameCategoryBooks.map(b => (
                <BookCard
                  key={b.id}
                  book={b}
                  onSelectBook={(id) => navigate('book', id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recommended & Similar Books */}
        {similarBooks.length > 0 && (
          <section className="space-y-5" id="related-recommended-books-section">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-black" />
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-black block">Curated Recommendations</span>
                  <h3 className="text-xl font-black text-black">
                    Scholars Also Read
                  </h3>
                </div>
              </div>
              <button
                onClick={() => navigate('library')}
                className="text-xs font-black text-black hover:underline flex items-center gap-1"
              >
                <span>Browse Full Catalog</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {similarBooks.map(b => (
                <BookCard
                  key={b.id}
                  book={b}
                  onSelectBook={(id) => navigate('book', id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* 7. WRITE REVIEW MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-base sm:text-lg font-black text-black">
                Review: {book.title}
              </h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-xs font-black hover:underline"
              >
                ✕ Close
              </button>
            </div>

            {/* Star selector */}
            <div>
              <label className="text-xs font-black text-black block mb-1">Your Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewRating(num)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star className={`w-6 h-6 ${num <= reviewRating ? 'fill-black text-black' : 'text-slate-300'}`} />
                  </button>
                ))}
                <span className="text-xs font-black ml-2 text-black">{reviewRating} out of 5 Stars</span>
              </div>
            </div>

            {/* Headline */}
            <div>
              <label className="text-xs font-black text-black block mb-1">Review Headline</label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Masterful explanation of storage engines and consensus"
                className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold focus:outline-none text-black"
                required
              />
            </div>

            {/* Comment */}
            <div>
              <label className="text-xs font-black text-black block mb-1">Detailed Review & Critical Takeaways</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your feedback on depth, pedagogical clarity, rigor, and practical takeaways..."
                rows={4}
                className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium focus:outline-none text-black"
                required
              />
            </div>

            {/* Tags */}
            <div>
              <label className="text-xs font-black text-black block mb-1">Tags (Comma separated)</label>
              <input
                type="text"
                value={reviewTags}
                onChange={(e) => setReviewTags(e.target.value)}
                className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-black text-black hover:bg-slate-100 border border-black"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitReview}
                className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-black border-2 border-black shadow-md"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
