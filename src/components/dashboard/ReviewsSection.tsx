import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useNotification } from '../../context/NotificationContext';
import {
  MessageSquare,
  Star,
  Plus,
  Edit2,
  Trash2,
  Share2,
  ThumbsUp,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  X,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { Book } from '../../types';

interface ReviewsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ navigate }) => {
  const { books, getBookById } = useLibrary();
  const { showToast } = useNotification();

  // User reviews state
  const [reviews, setReviews] = useState([
    {
      id: 'rev-1',
      bookId: 'book-1',
      rating: 5,
      title: 'The single most comprehensive text on distributed systems',
      reviewText: 'Martin Kleppmann breaks down partition tolerance, raft consensus, and LSM-tree storage engines with unmatched lucidity. A mandatory textbook for every software engineer.',
      hasSpoiler: false,
      recommended: true,
      helpfulVotes: 42,
      createdAt: '2026-08-10'
    },
    {
      id: 'rev-2',
      bookId: 'book-2',
      rating: 5,
      title: 'Timeless architectural paradigms',
      reviewText: 'Clean Architecture explains hexagonal and onion architectures in a practical, pragmatic manner. Strongly recommend reading with team members.',
      hasSpoiler: false,
      recommended: true,
      helpfulVotes: 29,
      createdAt: '2026-08-12'
    },
    {
      id: 'rev-3',
      bookId: 'book-3',
      rating: 4,
      title: 'Rigorous algorithmic proofs with modern examples',
      reviewText: 'The CLRS handbook is dense but rewarding. Dynamic programming and network flow chapters are masterclasses.',
      hasSpoiler: false,
      recommended: true,
      helpfulVotes: 18,
      createdAt: '2026-08-14'
    }
  ]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [activeRevId, setActiveRevId] = useState<string | null>(null);

  // Form
  const [bookId, setBookId] = useState(books[0]?.id || 'book-1');
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [hasSpoiler, setHasSpoiler] = useState(false);
  const [recommended, setRecommended] = useState(true);

  const starDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (dist[r.rating as keyof typeof dist] !== undefined) {
        dist[r.rating as keyof typeof dist]++;
      }
    });
    return dist;
  }, [reviews]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '0.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setBookId(books[0]?.id || 'book-1');
    setRating(5);
    setReviewTitle('');
    setReviewText('');
    setHasSpoiler(false);
    setRecommended(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rev: typeof reviews[0]) => {
    setModalMode('edit');
    setActiveRevId(rev.id);
    setBookId(rev.bookId);
    setRating(rev.rating);
    setReviewTitle(rev.title);
    setReviewText(rev.reviewText);
    setHasSpoiler(rev.hasSpoiler);
    setRecommended(rev.recommended);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setReviews(prev => prev.filter(r => r.id !== id));
    showToast('Review Deleted', 'Your book review was removed.', 'info');
  };

  const handleShare = (rev: typeof reviews[0]) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Review for "${getBookById(rev.bookId)?.title}": "${rev.title}" - ${rev.rating}★`);
      showToast('Shared', 'Review link copied to clipboard.', 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewText.trim()) return;

    if (modalMode === 'create') {
      const newRev = {
        id: `rev-${Date.now()}`,
        bookId,
        rating,
        title: reviewTitle.trim(),
        reviewText: reviewText.trim(),
        hasSpoiler,
        recommended,
        helpfulVotes: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setReviews(prev => [newRev, ...prev]);
      showToast('Review Published', 'Your scholastic review has been recorded.', 'success');
    } else if (modalMode === 'edit' && activeRevId) {
      setReviews(prev => prev.map(r => {
        if (r.id === activeRevId) {
          return {
            ...r,
            rating,
            title: reviewTitle.trim(),
            reviewText: reviewText.trim(),
            hasSpoiler,
            recommended
          };
        }
        return r;
      }));
      showToast('Review Updated', 'Your review was modified successfully.', 'success');
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6" id="reviews-section-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <MessageSquare className="w-4 h-4 text-white" />
              24. Scholastic Reviews & Critiques
            </div>
            <h2 className="text-2xl font-black text-white mt-1">My Submitted Reviews ({reviews.length})</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Academic book critiques, qualitative notes, ratings distribution, and community helpfulness votes.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Write New Review</span>
          </button>
        </div>

        {/* Reviews Overview Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-neutral-800">
          <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-700 space-y-1">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Total Reviews</div>
            <div className="text-2xl font-black text-white font-mono">{reviews.length}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-700 space-y-1">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Average Rating Given</div>
            <div className="text-2xl font-black text-white font-mono flex items-center gap-1">
              <span>{avgRating}</span>
              <Star className="w-5 h-5 fill-white text-white" />
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-700 space-y-1">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Total Helpfulness Upvotes</div>
            <div className="text-2xl font-black text-white font-mono flex items-center gap-1">
              <span>{reviews.reduce((acc, r) => acc + r.helpfulVotes, 0)}</span>
              <ThumbsUp className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Star Distribution Breakdown */}
      <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-3 shadow-xs">
        <div className="flex items-center gap-2 font-black text-xs text-black uppercase">
          <BarChart2 className="w-4 h-4" />
          <span>Star Rating Distribution</span>
        </div>
        <div className="space-y-1.5 font-mono text-xs">
          {[5, 4, 3, 2, 1].map(stars => {
            const count = starDistribution[stars as keyof typeof starDistribution];
            const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={stars} className="flex items-center gap-3">
                <span className="w-12 font-bold">{stars} Stars</span>
                <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden border border-black p-0.5">
                  <div className="h-full bg-black rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-10 text-right font-bold">{count} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map(rev => {
          const book = getBookById(rev.bookId);
          return (
            <div
              key={rev.id}
              className="p-5 rounded-2xl bg-white border-2 border-black space-y-3 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {book && (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-16 h-22 object-cover rounded-lg shadow border border-black shrink-0 cursor-pointer"
                      onClick={() => navigate('book', book.id)}
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-black text-black' : 'text-neutral-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-neutral-500 font-mono">Posted {rev.createdAt}</span>
                    </div>

                    <h3 className="font-black text-base text-black">{rev.title}</h3>
                    {book && (
                      <p className="text-xs font-bold text-neutral-700">Reviewed for: {book.title}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleShare(rev)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Share Review"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(rev)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Edit Review"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rev.id)}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Delete Review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Review Body */}
              <p className="text-xs text-neutral-800 leading-relaxed font-medium bg-neutral-50 p-3 rounded-xl border border-black">
                "{rev.reviewText}"
              </p>

              <div className="flex items-center justify-between text-xs pt-1">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 font-bold text-black bg-neutral-100 px-2.5 py-1 rounded-lg border border-black">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {rev.helpfulVotes} Found Helpful
                  </span>
                  {rev.recommended && (
                    <span className="flex items-center gap-1 font-bold text-black bg-neutral-100 px-2.5 py-1 rounded-lg border border-black">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Recommended
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-black w-full max-w-lg p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-black" />
                <h3 className="font-black text-base text-black">
                  {modalMode === 'create' ? 'Write Academic Book Review' : 'Edit Book Review'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Select Book
                </label>
                <select
                  value={bookId}
                  onChange={e => setBookId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.title} (by {b.author})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Star Rating (1 - 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-black text-black' : 'text-neutral-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="font-black font-mono text-sm ml-2">{rating} / 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Review Headline / Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Masterclass on storage engine internals"
                  value={reviewTitle}
                  onChange={e => setReviewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">
                  Detailed Scholastic Review
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Write your comprehensive assessment, chapter takeaways, and critiques..."
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-medium text-black focus:outline-hidden resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recommended}
                    onChange={e => setRecommended(e.target.checked)}
                    className="rounded border-black text-black"
                  />
                  I recommend this book to others
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasSpoiler}
                    onChange={e => setHasSpoiler(e.target.checked)}
                    className="rounded border-black text-black"
                  />
                  Contains plot spoilers
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border-2 border-black"
                >
                  {modalMode === 'create' ? 'Publish Review' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
