import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Sparkles,
  Sliders,
  Send,
  ThumbsUp,
  ThumbsDown,
  EyeOff,
  Star,
  Play,
  Bookmark,
  ChevronRight,
  BookOpen,
  Zap,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal,
  Flame,
  BrainCircuit,
  MessageSquare
} from 'lucide-react';
import { Book } from '../../types';

interface AIRecommendationsSectionProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

export const AIRecommendationsSection: React.FC<AIRecommendationsSectionProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const { books, addToLibrary, toggleFavorite, myLibrary, getAIRecommendations } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Recommendation Dimension Filter
  const [activeDimension, setActiveDimension] = useState<
    'for_you' | 'history' | 'favorites' | 'ratings' | 'search_history' | 'behavior'
  >('for_you');

  // Natural Language AI Query State
  const [aiQuery, setAiQuery] = useState('');
  const [isProcessingQuery, setIsProcessingQuery] = useState(false);
  const [queryResultCustomWhy, setQueryResultCustomWhy] = useState<string | null>(null);

  // AI Preference Controls (Expandable Drawer / Controls)
  const [showPreferences, setShowPreferences] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Computer Science', 'Artificial Intelligence', 'Software Engineering']);
  const [preferredAuthor, setPreferredAuthor] = useState('Martin Kleppmann');
  const [readingLevel, setReadingLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [topicsOfInterest, setTopicsOfInterest] = useState('Distributed Systems, Microservices, Clean Architecture, React Performance');

  // Hidden recommendations / Feedback tracking state
  const [hiddenBookIds, setHiddenBookIds] = useState<string[]>([]);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'good' | 'not_useful' | 'not_interested'>>({});

  // Prompt samples
  const promptSamples = [
    'Recommend beginner cybersecurity books.',
    'I want a short science book.',
    'Give me books similar to Designing Data-Intensive Applications.',
    'Practical Python for machine learning workflows.',
    'Mental models and cognitive psychology.'
  ];

  const allRecommendations = useMemo(() => {
    return getAIRecommendations();
  }, [getAIRecommendations]);

  // Dimension-based recommendations
  const displayedRecommendations = useMemo(() => {
    let list = allRecommendations.filter(r => !hiddenBookIds.includes(r.book.id));

    // Natural Language Search override if query was submitted
    if (aiQuery.trim()) {
      const q = aiQuery.toLowerCase();
      return books
        .filter(b => !hiddenBookIds.includes(b.id))
        .map(b => {
          let score = 70;
          const reasons: string[] = [];

          if (q.includes('beginner') && b.difficulty === 'Beginner') {
            score += 25;
            reasons.push('Beginner-friendly pedagogy & gentle learning curve');
          }
          if (q.includes('short') && (b.pages || 0) < 350) {
            score += 20;
            reasons.push(`Concise format (${b.pages || 200} pages)`);
          }
          if (q.includes('cyber') && ((b.category || '').includes('Security') || (b.tags || []).some(t => (t || '').toLowerCase().includes('security')))) {
            score += 25;
            reasons.push('High domain overlap with Cybersecurity');
          }
          if ((b.title || '').toLowerCase().includes(q) || (b.category || '').toLowerCase().includes(q) || (b.tags || []).some(t => q.includes((t || '').toLowerCase()))) {
            score += 20;
            reasons.push(`Direct alignment with topic "${b.category || 'General'}"`);
          }

          const matchScore = Math.min(99, Math.max(65, score));
          const whyText = reasons.length > 0
            ? reasons.join(' • ')
            : `AI inferred ${b.difficulty || 'Intermediate'} ${b.category || 'General'} match based on your semantic query prompt.`;

          return {
            book: b,
            score: matchScore,
            why: whyText
          };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
    }

    // Dimension breakdown
    switch (activeDimension) {
      case 'history':
        return list.map((r, idx) => ({
          ...r,
          score: 95 - idx * 2,
          why: `Synthesized from your 14 completed reading sessions in ${r.book.category || 'General'}.`
        }));
      case 'favorites':
        return list.map((r, idx) => ({
          ...r,
          score: 98 - idx * 3,
          why: `Shares deep theoretical foundations with your favorited titles in ${r.book.category || 'General'}.`
        }));
      case 'ratings':
        return list.map((r, idx) => ({
          ...r,
          score: 96 - idx * 2,
          why: `Rated ${r.book.rating || 4.8}★ by readers who gave 5 stars to your previous books.`
        }));
      case 'search_history':
        return list.map((r, idx) => ({
          ...r,
          score: 92 - idx * 3,
          why: `Matches your recent search queries for "${(r.book.tags && r.book.tags[0]) || r.book.category || 'Recommended'}".`
        }));
      case 'behavior':
        return list.map((r, idx) => ({
          ...r,
          score: 94 - idx * 2,
          why: `Optimized for your peak reading velocity (240 WPM) and ${readingLevel} preferences.`
        }));
      default:
        return list;
    }
  }, [allRecommendations, activeDimension, aiQuery, books, hiddenBookIds, readingLevel]);

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setIsProcessingQuery(true);
    setTimeout(() => {
      setIsProcessingQuery(false);
      showToast('AI Query Computed', `Matched ${displayedRecommendations.length} books for: "${aiQuery}"`, 'success');
    }, 400);
  };

  const handleFeedback = (bookId: string, type: 'good' | 'not_useful' | 'not_interested') => {
    setFeedbackMap(prev => ({ ...prev, [bookId]: type }));
    if (type === 'not_interested') {
      setHiddenBookIds(prev => [...prev, bookId]);
      showToast('Recommendation Hidden', 'We will not show this book again.', 'info');
    } else if (type === 'good') {
      showToast('Feedback Logged', 'Thanks! We will recommend more books like this.', 'success');
    } else {
      showToast('Feedback Logged', 'We will refine our matching parameters.', 'info');
    }
  };

  const handleSaveBook = (book: Book) => {
    addToLibrary(book.id, 'want_to_read');
    showToast('Saved to Library', `Saved "${book.title}" to your Want to Read shelf.`, 'success');
  };

  return (
    <div className="space-y-6" id="ai-recommendations-module">
      {/* AI Center Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <BrainCircuit className="w-4 h-4 text-white" />
              14. Personal AI Recommendation Engine
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Smart Neural Recommendation Hub</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Personalized predictive modeling matching academic depth, reading speed, and favorite disciplines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPreferences(!showPreferences)}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showPreferences ? 'Hide AI Preferences' : 'AI Preference Controls'}
            </button>
          </div>
        </div>

        {/* AI Natural Language Query Input */}
        <form onSubmit={handleQuerySubmit} className="pt-2">
          <div className="relative flex items-center">
            <input
              type="text"
              value={aiQuery}
              onChange={e => setAiQuery(e.target.value)}
              placeholder="Ask AI: e.g. 'Recommend beginner cybersecurity books' or 'I want a short science book'..."
              className="w-full pl-4 pr-24 py-3 rounded-2xl bg-neutral-900 border border-neutral-700 text-white placeholder:text-neutral-500 text-xs font-bold focus:outline-hidden focus:border-white"
            />
            <button
              type="submit"
              disabled={isProcessingQuery}
              className="absolute right-1.5 px-4 py-2 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {isProcessingQuery ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Query AI</span>
            </button>
          </div>

          {/* Quick Query Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2.5">
            <span className="text-[10px] text-neutral-400 font-bold uppercase whitespace-nowrap">Examples:</span>
            {promptSamples.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAiQuery(sample);
                  setIsProcessingQuery(true);
                  setTimeout(() => setIsProcessingQuery(false), 300);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] font-bold whitespace-nowrap transition-colors border border-neutral-700 cursor-pointer"
              >
                "{sample}"
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* AI Preference Controls Drawer */}
      {showPreferences && (
        <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black">Tuning AI Recommendation Weights</h3>
            </div>
            <button
              onClick={() => {
                setSelectedGenres(['Computer Science', 'Artificial Intelligence', 'Software Engineering']);
                setPreferredAuthor('Martin Kleppmann');
                setReadingLevel('Intermediate');
                setTopicsOfInterest('Distributed Systems, Microservices, Clean Architecture');
                showToast('Reset Preferences', 'AI parameters reset to defaults.', 'info');
              }}
              className="text-xs font-bold text-black hover:underline cursor-pointer"
            >
              Reset AI Preferences
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Preferred Genres */}
            <div>
              <label className="block text-[11px] font-black text-black uppercase mb-1">
                Favorite Genres
              </label>
              <select
                multiple
                value={selectedGenres}
                onChange={e => setSelectedGenres(Array.from(e.target.selectedOptions, (o: HTMLOptionElement) => o.value))}
                className="w-full h-24 p-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Psychology">Psychology</option>
                <option value="Physics & Science">Physics & Science</option>
                <option value="Philosophy">Philosophy</option>
              </select>
            </div>

            {/* Reading Level */}
            <div>
              <label className="block text-[11px] font-black text-black uppercase mb-1">
                Reading Level
              </label>
              <div className="space-y-1.5">
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setReadingLevel(lvl)}
                    className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold text-left border-2 cursor-pointer transition-all ${
                      readingLevel === lvl
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black border-neutral-300 hover:border-black'
                    }`}
                  >
                    {lvl} Level
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Authors & Language */}
            <div>
              <label className="block text-[11px] font-black text-black uppercase mb-1">
                Preferred Authors & Language
              </label>
              <div className="space-y-2">
                <input
                  type="text"
                  value={preferredAuthor}
                  onChange={e => setPreferredAuthor(e.target.value)}
                  placeholder="e.g. Martin Kleppmann, Robert Martin"
                  className="w-full px-3 py-1.5 rounded-xl border-2 border-black text-xs font-bold text-black"
                />
                <select
                  value={preferredLanguage}
                  onChange={e => setPreferredLanguage(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border-2 border-black text-xs font-bold text-black"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
            </div>

            {/* Topics of Interest */}
            <div>
              <label className="block text-[11px] font-black text-black uppercase mb-1">
                Topics of Interest
              </label>
              <textarea
                rows={3}
                value={topicsOfInterest}
                onChange={e => setTopicsOfInterest(e.target.value)}
                placeholder="Keywords or topics..."
                className="w-full p-2 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* Dimension Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b-2 border-black">
        {[
          { id: 'for_you', label: 'Recommended For You' },
          { id: 'history', label: 'Based on Reading History' },
          { id: 'favorites', label: 'Based on Favorites' },
          { id: 'ratings', label: 'Based on Ratings' },
          { id: 'search_history', label: 'Based on Search History' },
          { id: 'behavior', label: 'Based on Reading Behavior' },
        ].map(dim => (
          <button
            key={dim.id}
            onClick={() => {
              setAiQuery('');
              setActiveDimension(dim.id as any);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 cursor-pointer ${
              activeDimension === dim.id && !aiQuery
                ? 'bg-black text-white border-black shadow-sm'
                : 'bg-white text-black border-transparent hover:border-black'
            }`}
          >
            {dim.label}
          </button>
        ))}
      </div>

      {/* Recommendation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedRecommendations.map(({ book, score, why }) => {
          const isFav = (myLibrary || []).some(item => item.bookId === book.id && item.isFavorite);
          const feedback = feedbackMap[book.id];

          return (
            <div
              key={book.id}
              className="p-5 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-4 shadow-xs hover:bg-neutral-50 transition-all"
            >
              <div className="space-y-3">
                {/* Match percentage & Why Badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black text-white text-[11px] font-black font-mono">
                    <Sparkles className="w-3 h-3" />
                    <span>{score}% Match</span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded border border-black uppercase text-black bg-neutral-100">
                    {book.category}
                  </span>
                </div>

                <div className="flex gap-4">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-20 h-28 object-cover rounded-xl shadow border border-black shrink-0 cursor-pointer"
                    onClick={() => navigate('book', book.id)}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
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

                {/* Why this book card section */}
                <div className="p-2.5 rounded-xl bg-neutral-100 border border-black text-xs text-black space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-black" />
                    Why this book?
                  </div>
                  <p className="text-xs font-medium leading-tight">
                    {why}
                  </p>
                </div>
              </div>

              {/* Actions & Feedback */}
              <div className="space-y-2.5 pt-2 border-t border-black">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openReader(book)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Read</span>
                  </button>
                  <button
                    onClick={() => handleSaveBook(book)}
                    className="px-3 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-neutral-100 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>

                {/* Feedback Bar: Good / Not Useful / Not Interested / Hide */}
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-black pt-1 border-t border-neutral-200">
                  <span className="text-[10px] text-neutral-500 uppercase">Feedback:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleFeedback(book.id, 'good')}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        feedback === 'good' ? 'bg-black text-white border-black' : 'border-neutral-300 hover:border-black'
                      }`}
                      title="Good recommendation"
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleFeedback(book.id, 'not_useful')}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        feedback === 'not_useful' ? 'bg-black text-white border-black' : 'border-neutral-300 hover:border-black'
                      }`}
                      title="Not useful"
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleFeedback(book.id, 'not_interested')}
                      className="p-1.5 rounded-lg border border-neutral-300 hover:border-black text-neutral-600 hover:text-black transition-colors cursor-pointer flex items-center gap-1 text-[10px]"
                      title="Not interested / Hide"
                    >
                      <EyeOff className="w-3 h-3" />
                      <span>Hide</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
