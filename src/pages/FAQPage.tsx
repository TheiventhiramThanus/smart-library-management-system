import React, { useState, useMemo } from 'react';
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Layers,
  BookOpen,
  User,
  FileText,
  Brain,
  ShieldCheck,
  CheckCircle2,
  Phone,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Zap
} from 'lucide-react';
import { MOCK_FAQS, FAQ_CATEGORIES, FAQItem } from '../data/mockFaqs';
import { useNotification } from '../context/NotificationContext';

interface FAQPageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

export const FAQPage: React.FC<FAQPageProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const { showToast } = useNotification();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Accordion Expanded Items State (set of FAQ IDs)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['faq-acc-1', 'faq-book-1']));

  // Helpful Voting Feedback State (mapped by FAQ id: 'up' | 'down')
  const [userVotes, setUserVotes] = useState<Record<string, 'up' | 'down'>>({});

  // Category Icon Mapping
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Account': return User;
      case 'Books': return BookOpen;
      case 'Digital Resources': return FileText;
      case 'Reading': return BookOpen;
      case 'AI Recommendations': return Brain;
      case 'Privacy & Security': return ShieldCheck;
      case 'Features': return Sparkles;
      default: return Layers;
    }
  };

  // Toggle single FAQ accordion item
  const toggleFaq = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand All
  const handleExpandAll = () => {
    setExpandedIds(new Set(filteredFaqs.map(f => f.id)));
  };

  // Collapse All
  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  // Helpful Voting Handler
  const handleVote = (id: string, vote: 'up' | 'down') => {
    if (userVotes[id]) {
      showToast('Already Voted', 'You have already submitted feedback for this question.', 'info');
      return;
    }

    setUserVotes(prev => ({ ...prev, [id]: vote }));
    showToast('Feedback Received', 'Thank you for helping us improve our knowledge base!', 'success');
  };

  // Filter FAQs based on active category and search query
  const filteredFaqs = useMemo(() => {
    return MOCK_FAQS.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        (item.question || '').toLowerCase().includes(q) ||
        (item.answer || '').toLowerCase().includes(q) ||
        (item.tags || []).some(tag => (tag || '').toLowerCase().includes(q)) ||
        (item.category || '').toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Category Count Map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: MOCK_FAQS.length };
    MOCK_FAQS.forEach(faq => {
      counts[faq.category] = (counts[faq.category] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-10 bg-white text-black">
      
      {/* 1. HERO HEADER */}
      <section className="bg-white border-2 border-black rounded-3xl p-8 sm:p-12 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider shadow-xs">
            <HelpCircle className="w-4 h-4 text-black" />
            Knowledge Base & Frequently Asked Questions
          </div>
          <span className="text-xs font-mono font-bold text-neutral-600">
            {MOCK_FAQS.length} Verified Answers
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-5xl font-black text-black tracking-tight leading-tight">
              How Can We Help You Today?
            </h1>
            <p className="text-sm sm:text-base text-neutral-800 font-medium leading-relaxed">
              Find instant answers regarding user accounts, reading features, digital resource borrowing, AI recommendations, and privacy protocols.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('contact')}
              className="px-5 py-3 bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm rounded-xl border-2 border-black flex items-center gap-2 transition-all shadow-sm"
              id="faq-contact-librarian-btn"
            >
              <Phone className="w-4 h-4" />
              <span>Contact Help Desk</span>
            </button>
          </div>
        </div>

        {/* Live Search Bar */}
        <div className="relative pt-2">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by question, keyword (e.g. 'borrow', 'citations', 'TTS', 'passwords', 'WPM')..."
              className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 border-black bg-white text-black font-bold text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-black shadow-sm"
              id="faq-search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-slate-100 text-neutral-600 font-black text-xs"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. CATEGORY FILTER PILLS & ACCORDION ACTION CONTROLS */}
      <div className="space-y-4">
        
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {FAQ_CATEGORIES.map(category => {
            const isSelected = selectedCategory === category;
            const CategoryIcon = getCategoryIcon(category);
            const count = categoryCounts[category] || 0;

            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-black text-white shadow-xs'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
                id={`faq-cat-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <CategoryIcon className="w-3.5 h-3.5" />
                <span>{category}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    isSelected ? 'bg-white text-black' : 'bg-slate-100 text-black border border-black/20'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results Bar & Expand/Collapse All Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-b-2 border-black pb-3">
          <div className="text-xs font-bold text-neutral-700 flex items-center gap-2">
            <span>
              Showing <strong>{filteredFaqs.length}</strong> of {MOCK_FAQS.length} questions
            </span>
            {selectedCategory !== 'All' && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-black text-[11px] font-black text-black">
                Category: {selectedCategory}
              </span>
            )}
            {searchQuery && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-black text-[11px] font-black text-black">
                Query: "{searchQuery}"
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExpandAll}
              className="px-3 py-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black transition-colors"
              id="faq-expand-all-btn"
            >
              Expand All
            </button>
            <button
              onClick={handleCollapseAll}
              className="px-3 py-1.5 rounded-lg border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black transition-colors"
              id="faq-collapse-all-btn"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* 3. FAQ ACCORDION LIST */}
      {filteredFaqs.length === 0 ? (
        <div className="p-12 rounded-3xl border-2 border-black bg-slate-50 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center mx-auto shadow-sm">
            <Search className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-black">No Matching Questions Found</h3>
            <p className="text-xs sm:text-sm text-neutral-700 max-w-md mx-auto font-medium">
              We couldn't find any questions matching "{searchQuery}". Try a different keyword or reach out directly to our librarian desk.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 font-black text-xs text-black"
            >
              Reset Filters
            </button>
            <button
              onClick={() => navigate('contact')}
              className="px-4 py-2 rounded-xl border-2 border-black bg-black text-white hover:bg-neutral-800 font-black text-xs"
            >
              Contact Help Desk
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFaqs.map(faq => {
            const isExpanded = expandedIds.has(faq.id);
            const CategoryIcon = getCategoryIcon(faq.category);
            const userVote = userVotes[faq.id];

            return (
              <div
                key={faq.id}
                className="rounded-2xl border-2 border-black bg-white shadow-xs overflow-hidden transition-all hover:border-black"
                id={`faq-item-${faq.id}`}
              >
                {/* Question Row Header */}
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-xl bg-black text-white shrink-0 mt-0.5">
                      <CategoryIcon className="w-4 h-4" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border border-black bg-slate-100 text-black">
                          {faq.category}
                        </span>
                        {(faq.tags || []).slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] font-bold text-neutral-500 font-mono">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-black leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  <div className="p-2 rounded-xl border-2 border-black bg-white text-black shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Answer Content */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 space-y-4 border-t-2 border-black/10 bg-slate-50 animate-in fade-in">
                    <p className="text-xs sm:text-sm text-neutral-900 font-medium leading-relaxed">
                      {faq.answer}
                    </p>

                    {/* Bottom Feedback Bar */}
                    <div className="pt-3 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-neutral-700">
                        <span>Was this answer helpful?</span>
                        <button
                          onClick={() => handleVote(faq.id, 'up')}
                          className={`p-1.5 rounded-lg border border-black flex items-center gap-1 text-xs transition-colors ${
                            userVote === 'up'
                              ? 'bg-black text-white'
                              : 'bg-white hover:bg-slate-200 text-black'
                          }`}
                          title="Yes, helpful"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Yes</span>
                        </button>
                        <button
                          onClick={() => handleVote(faq.id, 'down')}
                          className={`p-1.5 rounded-lg border border-black flex items-center gap-1 text-xs transition-colors ${
                            userVote === 'down'
                              ? 'bg-black text-white'
                              : 'bg-white hover:bg-slate-200 text-black'
                          }`}
                          title="No, needs improvement"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>No</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-bold text-neutral-600">
                        <span className="font-mono">ID: {faq.id}</span>
                        <span>•</span>
                        <span>{faq.helpfulCount || 100}+ readers found this helpful</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. STILL HAVE QUESTIONS? CALLOUT BOX */}
      <section className="p-8 sm:p-10 rounded-3xl bg-black text-white border-2 border-black shadow-md space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              Librarian & Research Support
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Still Can't Find What You're Looking For?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-medium leading-relaxed">
              Our university librarians and AI specialists can assist with manuscript citations, faculty loan requests, and personalized research trajectories.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              onClick={() => navigate('contact')}
              className="w-full py-3.5 px-6 rounded-xl bg-white text-black hover:bg-neutral-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              id="faq-footer-contact-btn"
            >
              <Phone className="w-4 h-4" />
              <span>Contact Help Desk</span>
            </button>

            <button
              onClick={onOpenAISearch}
              className="w-full py-3.5 px-6 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border-2 border-white/20 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Search Assistant</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
