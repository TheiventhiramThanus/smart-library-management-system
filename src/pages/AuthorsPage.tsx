import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Star,
  BookOpen,
  Award,
  ExternalLink,
  Globe,
  Quote,
  ArrowRight,
  ArrowLeft,
  X,
  Bookmark,
  CheckCircle2,
  Sparkles,
  Filter,
  SlidersHorizontal,
  Mail,
  UserPlus,
  BookMarked
} from 'lucide-react';
import { MOCK_AUTHORS } from '../data/mockAuthors';
import { useLibrary } from '../context/LibraryContext';
import { useReader } from '../context/ReaderContext';
import { useNotification } from '../context/NotificationContext';
import { Author, Book } from '../types';

interface AuthorsPageProps {
  navigate: (route: string, param?: string) => void;
  initialAuthorId?: string;
}

const CATEGORY_CHIPS = [
  'All',
  'Technology',
  'Programming',
  'Science',
  'Business',
  'Education',
  'Literature',
  'Fiction',
  'History',
  'Psychology',
  'Engineering'
];

export const AuthorsPage: React.FC<AuthorsPageProps> = ({
  navigate,
  initialAuthorId
}) => {
  const { books, addToLibrary, myLibrary } = useLibrary();
  const { openBook } = useReader();
  const { showToast } = useNotification();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'rating' | 'followers' | 'works' | 'name'>('rating');

  // Selected Author for modal view
  const [activeAuthor, setActiveAuthor] = useState<Author | null>(() => {
    if (initialAuthorId) {
      const match = MOCK_AUTHORS.find(
        a => a.id.toLowerCase() === initialAuthorId.toLowerCase() ||
             a.name.toLowerCase() === initialAuthorId.toLowerCase()
      );
      return match || null;
    }
    return null;
  });

  // Follow author mock state
  const [followedAuthors, setFollowedAuthors] = useState<Record<string, boolean>>({});

  const toggleFollow = (authorId: string, authorName: string) => {
    setFollowedAuthors(prev => {
      const next = !prev[authorId];
      if (next) {
        showToast('Author Followed', `You will now receive alerts for new releases by ${authorName}.`, 'success');
      } else {
        showToast('Unfollowed', `You unfollowed ${authorName}.`, 'info');
      }
      return { ...prev, [authorId]: next };
    });
  };

  // Filtered & Sorted Authors
  const filteredAuthors = useMemo(() => {
    let list = [...MOCK_AUTHORS];

    if (selectedCategory !== 'All') {
      const catLower = selectedCategory.toLowerCase();
      list = list.filter(a =>
        (a.categories || []).some(c => (c || '').toLowerCase() === catLower) ||
        (a.genres || []).some(g => (g || '').toLowerCase().includes(catLower))
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(a =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.role || '').toLowerCase().includes(q) ||
        (a.affiliation && a.affiliation.toLowerCase().includes(q)) ||
        (a.nationality && a.nationality.toLowerCase().includes(q)) ||
        (a.notableWorks || []).some(w => (w || '').toLowerCase().includes(q))
      );
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'followers') return (b.followersCount || 0) - (a.followersCount || 0);
      if (sortBy === 'works') return (b.notableWorks || []).length - (a.notableWorks || []).length;
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return 0;
    });

    return list;
  }, [searchQuery, selectedCategory, sortBy]);

  // Find books by this author
  const getAuthorBooks = (authorName: string): Book[] => {
    const aLower = (authorName || '').toLowerCase();
    return (books || []).filter(b => {
      const bAuthor = (b.author || '').toLowerCase();
      return bAuthor.includes(aLower) || aLower.includes(bAuthor);
    });
  };

  return (
    <div className="min-h-screen bg-white text-black pb-20">
      {/* Authors Hero */}
      <section className="bg-white border-b-2 border-black py-12 sm:py-16 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="w-full text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider mb-4">
            <Users className="w-4 h-4 text-black" />
            Distinguished Faculty & Scholars
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-black tracking-tight leading-tight max-w-5xl mx-auto">
            Authors & Academic Luminaries
          </h1>

          <p className="mt-4 text-base sm:text-lg text-black font-medium max-w-3xl mx-auto leading-relaxed">
            Discover renowned professors, Nobel laureates, computer scientists, and classic authors shaping global knowledge and literature.
          </p>

          {/* Search Input Bar */}
          <div className="mt-8 max-w-2xl mx-auto relative flex items-center">
            <Search className="w-5 h-5 text-black absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by author name, institution, or book..."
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
        </div>
      </section>

      {/* Filter and Sorting Controls */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          {/* Category Chips Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {CATEGORY_CHIPS.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-colors border-2 border-black ${
                  selectedCategory === cat ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <SlidersHorizontal className="w-4 h-4 text-black" />
            <span className="text-xs font-black text-black">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white border-2 border-black rounded-xl px-3 py-1.5 text-xs font-black text-black focus:outline-none cursor-pointer"
            >
              <option value="rating">Highest Rated ★</option>
              <option value="followers">Most Followed</option>
              <option value="works">Catalog Works</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Authors Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-6 sm:gap-8">
          {filteredAuthors.map((author) => {
            const isFollowed = !!followedAuthors[author.id];
            const authorBooks = getAuthorBooks(author.name);

            return (
              <div
                key={author.id}
                className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all flex flex-col justify-between group text-black"
                id={`author-card-${author.id}`}
              >
                {/* Header with Cover / Avatar */}
                <div className="p-5 sm:p-6 pb-0">
                  <div className="flex items-start gap-4">
                    <img
                      src={author.avatar}
                      alt={author.name}
                      className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover border-2 border-black shrink-0 shadow-sm group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        {author.categories.slice(0, 2).map((c, i) => (
                          <span
                            key={i}
                            onClick={() => navigate('categories', c.toLowerCase())}
                            className="px-2.5 py-0.5 rounded-full bg-black text-white text-xs font-black border border-black hover:bg-neutral-800 cursor-pointer shadow-2xs"
                          >
                            {c}
                          </span>
                        ))}
                      </div>

                      <h3
                        onClick={() => setActiveAuthor(author)}
                        className="font-black text-lg text-black leading-snug hover:underline cursor-pointer truncate"
                      >
                        {author.name}
                      </h3>

                      <p className="text-xs font-black text-black/90 truncate mt-0.5">
                        {author.role}
                      </p>
                    </div>
                  </div>

                  {/* Bio snippet */}
                  <p className="text-xs text-black font-medium line-clamp-3 mt-4 leading-relaxed">
                    {author.bio}
                  </p>

                  {/* Notable Works Tags */}
                  <div className="mt-4 pt-3 border-t-2 border-black/10">
                    <p className="text-xs font-black uppercase tracking-wider text-black mb-2">
                      Key Works in Library:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {author.notableWorks.map((work, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-slate-100 text-black border-2 border-black rounded-lg text-xs font-black truncate max-w-[200px] shadow-2xs"
                        >
                          {work}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 sm:p-6 pt-4 mt-4 border-t-2 border-black bg-slate-50/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-black bg-white px-2 py-1 rounded-md border border-black">
                      ★ {author.rating.toFixed(2)}
                    </span>
                    <span className="text-xs font-bold text-black">
                      {(author.followersCount / 1000).toFixed(0)}k followers
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFollow(author.id, author.name)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black border border-black transition-colors ${
                        isFollowed ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                      }`}
                      title={isFollowed ? 'Following' : 'Follow Author'}
                    >
                      {isFollowed ? 'Following' : '+ Follow'}
                    </button>

                    <button
                      onClick={() => setActiveAuthor(author)}
                      className="px-3 py-1.5 bg-black text-white hover:bg-neutral-800 rounded-xl text-xs font-black border border-black transition-colors flex items-center gap-1"
                    >
                      Profile
                      <ArrowRight className="w-3 h-3 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredAuthors.length === 0 && (
          <div className="py-16 text-center border-2 border-black rounded-2xl bg-white p-8">
            <Users className="w-10 h-10 text-black mx-auto mb-3" />
            <h3 className="text-lg font-black text-black">No authors match your query</h3>
            <p className="text-xs text-black font-medium mt-1">
              Try searching for "Martin Kleppmann", "Robert C. Martin", "James Clear", or reset the category filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 px-4 py-2 bg-black text-white text-xs font-bold rounded-xl border border-black"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Author Details Modal / Drawer */}
      {activeAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div
            className="bg-white border-2 border-black w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-black"
            id="author-details-modal"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center border border-black">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-black">
                    Author Profile & Library Works
                  </h3>
                  <p className="text-xs text-black font-medium">
                    Scholarly overview and indexed volumes
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveAuthor(null)}
                className="p-2 rounded-xl text-black hover:bg-black hover:text-white border border-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Profile Card */}
              <div className="flex flex-col sm:flex-row items-start gap-5 p-5 border-2 border-black rounded-2xl bg-white shadow-xs">
                <img
                  src={activeAuthor.avatar}
                  alt={activeAuthor.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-black shrink-0 shadow-md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-black text-black">
                      {activeAuthor.name}
                    </h2>
                    <button
                      onClick={() => toggleFollow(activeAuthor.id, activeAuthor.name)}
                      className={`px-3 py-1 rounded-xl text-xs font-black border border-black transition-colors ${
                        followedAuthors[activeAuthor.id] ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                      }`}
                    >
                      {followedAuthors[activeAuthor.id] ? '✓ Following' : '+ Follow Author'}
                    </button>
                  </div>

                  <p className="text-xs font-bold text-black/80 mt-1">
                    {activeAuthor.role} • {activeAuthor.affiliation || activeAuthor.nationality}
                  </p>

                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <span className="px-2.5 py-1 bg-black text-white rounded-lg text-xs font-black border border-black">
                      ★ {activeAuthor.rating.toFixed(2)} Rating
                    </span>
                    <span className="text-xs font-bold text-black">
                      {(activeAuthor.followersCount / 1000).toFixed(0)}k Global Followers
                    </span>
                    {activeAuthor.born && (
                      <span className="text-xs font-bold text-black/70">
                        Born: {activeAuthor.born}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Biography Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-black">
                  Biography & Scholarly Background
                </h4>
                <p className="text-xs sm:text-sm text-black font-medium leading-relaxed bg-slate-50 p-4 rounded-xl border border-black">
                  {activeAuthor.bio}
                </p>
              </div>

              {/* Author Quote if present */}
              {activeAuthor.quote && (
                <div className="p-4 rounded-xl border-2 border-black bg-white flex items-start gap-3">
                  <Quote className="w-5 h-5 text-black shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm italic font-bold text-black leading-relaxed">
                    "{activeAuthor.quote}"
                  </p>
                </div>
              )}

              {/* Awards and Disciplines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeAuthor.awards && activeAuthor.awards.length > 0 && (
                  <div className="p-4 border-2 border-black rounded-xl bg-white space-y-2">
                    <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                      <Award className="w-4 h-4" /> Honors & Awards
                    </h5>
                    <ul className="space-y-1 text-xs font-bold text-black">
                      {activeAuthor.awards.map((award, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-black rounded-full" />
                          {award}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-4 border-2 border-black rounded-xl bg-white space-y-2">
                  <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Primary Disciplines
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {activeAuthor.categories.map((cat, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveAuthor(null);
                          navigate('categories', cat.toLowerCase());
                        }}
                        className="px-2.5 py-1 bg-white text-black border border-black rounded-lg text-xs font-bold hover:bg-black hover:text-white transition-colors"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Books in Library by this Author */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between border-b-2 border-black pb-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Available Volumes by {activeAuthor.name}
                  </h4>
                  <span className="text-xs font-bold text-black">
                    {getAuthorBooks(activeAuthor.name).length} Titles Found
                  </span>
                </div>

                <div className="space-y-3">
                  {getAuthorBooks(activeAuthor.name).map((book) => {
                    const isSaved = (myLibrary || []).some(item => item.bookId === book.id);

                    return (
                      <div
                        key={book.id}
                        className="p-4 rounded-xl border-2 border-black bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-12 h-16 object-cover rounded-lg border border-black shrink-0"
                          />
                          <div>
                            <h5
                              onClick={() => {
                                setActiveAuthor(null);
                                navigate('book', book.id);
                              }}
                              className="font-black text-sm text-black hover:underline cursor-pointer"
                            >
                              {book.title}
                            </h5>
                            <p className="text-xs font-medium text-black/70 mt-0.5">
                              {book.publishYear} • {book.pages} pages • {book.category}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <Star className="w-3 h-3 fill-black text-black" />
                              <span className="text-xs font-bold text-black">{book.rating.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => {
                              openBook(book);
                              setActiveAuthor(null);
                            }}
                            className="px-3 py-1.5 bg-black text-white hover:bg-neutral-800 rounded-xl text-xs font-black border border-black flex items-center gap-1 transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-white" />
                            Read
                          </button>
                          <button
                            onClick={() => {
                              setActiveAuthor(null);
                              navigate('book', book.id);
                            }}
                            className="px-3 py-1.5 bg-white text-black hover:bg-slate-100 rounded-xl text-xs font-black border border-black transition-colors"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => {
                              if (isSaved) {
                                showToast('Library Item', `"${book.title}" is in your shelf.`, 'info');
                              } else {
                                addToLibrary(book.id, 'reading');
                                showToast('Added to Shelf', `"${book.title}" added to your Active Shelf.`, 'success');
                              }
                            }}
                            className={`p-1.5 rounded-xl border border-black text-xs font-bold transition-colors ${
                              isSaved ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                            }`}
                            title={isSaved ? 'In Library' : 'Save'}
                          >
                            <Bookmark className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t-2 border-black bg-slate-50 flex items-center justify-between">
              {activeAuthor.website ? (
                <a
                  href={activeAuthor.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-black text-black hover:underline flex items-center gap-1"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Official Scholar Website
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-xs font-bold text-black/60">Smart Library Verified Scholar</span>
              )}

              <button
                onClick={() => setActiveAuthor(null)}
                className="px-4 py-2 bg-black text-white text-xs font-bold rounded-xl border border-black hover:bg-neutral-800"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
