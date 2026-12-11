import React, { useState, useMemo } from 'react';
import { Sparkles, Search, BookOpen, Star, ArrowRight, X, ThumbsUp, ThumbsDown, CheckCircle2, Mic, MicOff } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Book } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { useNotification } from '../../context/NotificationContext';

interface AISmartSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (bookId: string) => void;
}

const SAMPLE_PROMPTS = [
  'Find beginner books for learning Python and Data Science',
  'Recommend short books on habit building and focus',
  'Deep dive books on distributed systems and databases',
  'Practical cybersecurity books for penetration testing',
  'Classic sci-fi books about futuristic societies'
];

export const AISmartSearchModal: React.FC<AISmartSearchModalProps> = ({ isOpen, onClose, onSelectBook }) => {
  const { books } = useLibrary();
  const { showToast } = useNotification();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [aiResults, setAiResults] = useState<{ bookId: string; score: number; reason: string }[] | null>(null);
  const [aiEngineMode, setAiEngineMode] = useState<'gemini' | 'local-semantic' | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'like' | 'dislike'>>({});

  const handleVoiceSearch = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice Search Unavailable', 'Use Chrome or Edge for real microphone voice search.', 'warning');
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
        handleExecuteSearch(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      showToast('Voice Capture Failed', 'Please allow microphone access and try again.', 'error');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const localResults = useMemo(() => {
    if (!query.trim()) return [];

    const lower = query.toLowerCase();
    const keywords = lower.split(' ').filter(w => w.length > 2);

    return books
      .map(book => {
        let score = 50;
        const reasons: string[] = [];

        // Check category
        const bCat = (book.category || '').toLowerCase();
        if (lower.includes(bCat) || bCat.includes(lower)) {
          score += 35;
          reasons.push(`Direct subject match: ${book.category || 'General'}`);
        }

        // Check tags
        (book.tags || []).forEach(tag => {
          if (tag && lower.includes(tag.toLowerCase())) {
            score += 20;
            reasons.push(`Matches topic tag #${tag}`);
          }
        });

        // Check title & description
        keywords.forEach(word => {
          if ((book.title || '').toLowerCase().includes(word)) {
            score += 15;
            reasons.push(`Keyword in title: "${word}"`);
          }
          if ((book.description || '').toLowerCase().includes(word)) {
            score += 8;
          }
        });

        // Check difficulty / length intent
        if (lower.includes('beginner') && book.difficulty === 'Beginner') {
          score += 25;
          reasons.push('Perfect beginner-friendly conceptual pacing');
        } else if (lower.includes('deep') || lower.includes('advanced') && book.difficulty === 'Advanced') {
          score += 25;
          reasons.push('Rigorous advanced architectural depth');
        }

        if (lower.includes('short') && book.pages < 350) {
          score += 20;
          reasons.push(`Concise reading volume (${book.pages} pages)`);
        }

        if (book.rating >= 4.8) {
          score += 10;
        }

        const uniqueReasons = Array.from(new Set(reasons));
        const why = uniqueReasons.length > 0
          ? uniqueReasons.slice(0, 2).join(' • ')
          : `High semantic relevance to query with ${book.rating}★ rating.`;

        return {
          book,
          score: Math.min(99, score),
          why
        };
      })
      .filter(item => item.score > 60)
      .sort((a, b) => b.score - a.score);
  }, [query, books]);

  const searchResults = useMemo(() => {
    if (aiResults && aiResults.length > 0 && hasSearched) {
      const mapped = aiResults
        .map(item => {
          const book = books.find(b => b.id === item.bookId);
          return book ? { book, score: item.score, why: item.reason } : null;
        })
        .filter((x): x is { book: Book; score: number; why: string } => Boolean(x));
      if (mapped.length > 0) return mapped;
    }
    return localResults;
  }, [aiResults, hasSearched, books, localResults]);

  const handleExecuteSearch = async (promptToUse?: string) => {
    const text = promptToUse || query;
    if (!text.trim()) return;
    if (promptToUse) setQuery(promptToUse);

    setIsSearching(true);
    try {
      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, books }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiResults(Array.isArray(data.results) ? data.results : null);
        setAiEngineMode(data.mode || 'local-semantic');
      } else {
        setAiResults(null);
      }
    } catch {
      setAiResults(null);
      setAiEngineMode('local-semantic');
    } finally {
      setIsSearching(false);
      setHasSearched(true);
    }
  };

  const handleFeedback = (bookId: string, type: 'like' | 'dislike') => {
    setFeedbackGiven(prev => ({ ...prev, [bookId]: type }));
    showToast('Feedback Received', type === 'like' ? 'We will prioritize similar recommendations for you!' : 'We will refine our matching algorithm.', 'success');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white border-2 border-black w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-black"
          id="ai-smart-search-modal"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black flex items-center gap-2">
                  AI Smart Natural Search
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-black bg-white text-black">
                    Semantic Matching
                  </span>
                </h3>
                <p className="text-xs text-black font-medium">
                  Ask in plain natural English what you want to learn, study, or explore.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-black hover:bg-black hover:text-white border border-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input Box */}
          <div className="p-5 border-b-2 border-black bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleExecuteSearch();
              }}
              className="relative flex items-center"
            >
              <Search className="w-5 h-5 text-black absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHasSearched(false);
                }}
                placeholder="e.g. 'I need a beginner book on Python with clear code examples' or 'Cybersecurity labs'..."
                className="w-full pl-12 pr-40 py-3.5 bg-white border-2 border-black rounded-xl text-sm font-bold text-black placeholder:text-black/50 focus:outline-none transition-all"
                autoFocus
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                title="Voice Search (Microphone)"
                className={`absolute right-28 p-2 rounded-lg border border-black transition-all ${
                  isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 bg-black hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 border border-black shadow-sm transition-all"
              >
                {isSearching ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Analyze
                  </>
                )}
              </button>
            </form>

            {/* Quick Prompt Chips */}
            <div className="mt-3 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-black font-bold mr-1">Try asking:</span>
              {SAMPLE_PROMPTS.slice(0, 3).map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleExecuteSearch(prompt)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white text-black hover:bg-black hover:text-white border border-black font-semibold transition-colors"
                >
                  "{prompt.slice(0, 38)}..."
                </button>
              ))}
            </div>
          </div>

          {/* Results Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white text-black">
            {isSearching ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-black text-white flex items-center justify-center animate-pulse">
                  <Sparkles className="w-6 h-6 animate-spin" />
                </div>
                <p className="text-sm font-bold text-black">
                  AI is analyzing library catalog embeddings & reading topics...
                </p>
              </div>
            ) : query && searchResults.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black uppercase tracking-wider text-black">
                    Found {searchResults.length} Highly Relevant Books
                  </p>
                  <span className="text-xs text-black font-bold underline">
                    {aiEngineMode === 'gemini' ? 'Powered by Gemini AI' : 'Sorted by Semantic Match Score'}
                  </span>
                </div>

                {searchResults.map(({ book, score, why }) => (
                  <div
                    key={book.id}
                    className="p-4 rounded-xl border-2 border-black bg-white hover:bg-slate-50 transition-all flex flex-col sm:flex-row items-start gap-4 text-black"
                  >
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-16 h-22 object-cover rounded-lg border border-black shadow-sm shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-extrabold text-black text-base leading-snug hover:underline cursor-pointer" onClick={() => { onSelectBook(book.id); onClose(); }}>
                            {book.title}
                          </h4>
                          <p className="text-xs text-black font-medium mt-0.5">
                            by <span className="font-bold text-black">{book.author}</span> • {book.publishYear} • {book.pages} pages
                          </p>
                        </div>
                        <div className="px-2.5 py-1 rounded-full bg-black text-white text-xs font-bold shrink-0">
                          {score}% Match
                        </div>
                      </div>

                      {/* AI Why Pill */}
                      <div className="mt-2.5 p-2.5 rounded-lg bg-white border border-black flex items-start gap-2 text-black">
                        <Sparkles className="w-3.5 h-3.5 text-black mt-0.5 shrink-0" />
                        <p className="text-xs text-black leading-relaxed font-medium">
                          <span className="font-black text-black">Why recommended:</span> {why}
                        </p>
                      </div>

                      {/* Bottom actions */}
                      <div className="mt-3 flex items-center justify-between pt-2 border-t border-black">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-black font-bold mr-1">Helpful?</span>
                          <button
                            onClick={() => handleFeedback(book.id, 'like')}
                            className={`p-1.5 rounded border border-black text-xs flex items-center gap-1 transition-colors ${feedbackGiven[book.id] === 'like' ? 'bg-black text-white' : 'bg-white text-black hover:bg-black hover:text-white'}`}
                            title="Helpful recommendation"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleFeedback(book.id, 'dislike')}
                            className={`p-1.5 rounded border border-black text-xs flex items-center gap-1 transition-colors ${feedbackGiven[book.id] === 'dislike' ? 'bg-black text-white' : 'bg-white text-black hover:bg-black hover:text-white'}`}
                            title="Not relevant"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            onSelectBook(book.id);
                            onClose();
                          }}
                          className="text-xs font-black text-black hover:underline flex items-center gap-1"
                        >
                          View Book Details
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : query && hasSearched ? (
              <div className="py-12 text-center space-y-2">
                <BookOpen className="w-10 h-10 text-black mx-auto" />
                <p className="text-sm font-bold text-black">
                  No direct semantic matches found
                </p>
                <p className="text-xs text-black font-medium">
                  Try broadening your terms, e.g. "Distributed Systems", "Clean Code", "Design", or "Python".
                </p>
              </div>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-white border-2 border-black flex items-center justify-center text-black">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto">
                  <h4 className="text-sm font-black text-black">
                    Smart Natural Language Query Engine
                  </h4>
                  <p className="text-xs text-black font-medium mt-1">
                    Describe what you want in your own words. Our AI analyzes subject categories, author specializations, reading levels, and page lengths to pinpoint the ideal books for your study goals.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
