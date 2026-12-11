import React, { useState, useMemo } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  Sparkles,
  BookOpen,
  Bookmark,
  Check,
  Star,
  ArrowRight,
  UserPlus,
  Compass,
  Zap,
  Target,
  Brain,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Lightbulb,
  Layers,
  GraduationCap,
  Briefcase,
  Search,
  BookMarked,
  HelpCircle,
  TrendingUp,
  LogIn
} from 'lucide-react';
import { Book } from '../types';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';

interface AIRecommendationsPageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

// Preference Types
type InterestCategory = 'Technology' | 'Science' | 'Business' | 'Fiction' | 'Education' | 'History' | 'Psychology';
type ReadingLevel = 'Beginner' | 'Intermediate' | 'Advanced';
type ReadingGoal = 'Casual reading' | 'Academic learning' | 'Career development' | 'Research' | 'Entertainment';

export const AIRecommendationsPage: React.FC<AIRecommendationsPageProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const { books, addToLibrary, myLibrary } = useLibrary();
  const { isAuthenticated, currentUser } = useAuth();
  const { showToast } = useNotification();

  // 1. Preference Selection States
  const [selectedInterests, setSelectedInterests] = useState<InterestCategory[]>(['Technology', 'Science']);
  const [selectedLevel, setSelectedLevel] = useState<ReadingLevel>('Intermediate');
  const [selectedGoal, setSelectedGoal] = useState<ReadingGoal>('Career development');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Toggle Interest Multi-Select
  const toggleInterest = (interest: InterestCategory) => {
    if (selectedInterests.includes(interest)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter(i => i !== interest));
      } else {
        showToast('Selection Required', 'Please keep at least one interest selected.', 'info');
      }
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  // Re-generate recommendations with simulated synthesis feedback
  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      showToast('AI Recommendations Refreshed', `Synthesized personalized pathway for ${selectedInterests.join(', ')}.`, 'success');
    }, 450);
  };

  // Dynamic AI Recommendation Matching Algorithm
  const recommendedResults = useMemo(() => {
    return (books || [])
      .map(book => {
        let score = 50;
        const reasons: string[] = [];
        const bCat = (book.category || '').toLowerCase();
        const bTags = book.tags || [];
        
        // Match interest category
        const interestMatch = (selectedInterests || []).some(
          interest => {
            const iLower = (interest || '').toLowerCase();
            return bCat.includes(iLower) || bTags.some(t => (t || '').toLowerCase().includes(iLower));
          }
        );

        if (interestMatch) {
          score += 30;
          const matchingInterests = (selectedInterests || []).filter(i => {
            const iLower = (i || '').toLowerCase();
            return bCat.includes(iLower) || bTags.some(t => (t || '').toLowerCase().includes(iLower));
          });
          reasons.push(`Directly aligns with your interest in ${matchingInterests.join(' & ')}`);
        }

        // Match reading level / difficulty
        if ((book.difficulty || '').toLowerCase() === (selectedLevel || '').toLowerCase()) {
          score += 15;
          reasons.push(`Calibrated for ${selectedLevel} level scholars`);
        } else if (selectedLevel === 'Beginner' && (book.pages || 0) < 350) {
          score += 8;
          reasons.push(`Accessible entry structure with digestible chapter progression`);
        } else if (selectedLevel === 'Advanced' && (book.pages || 0) > 400) {
          score += 10;
          reasons.push(`Comprehensive rigorous deep-dive with academic references`);
        }

        // Match reading goal
        if (selectedGoal === 'Career development') {
          if (book.category === 'Technology' || book.category === 'Business' || bTags.includes('Architecture') || bTags.includes('Leadership')) {
            score += 20;
            reasons.push(`Provides actionable industry frameworks tailored for ${selectedGoal}`);
          }
        } else if (selectedGoal === 'Academic learning' || selectedGoal === 'Research') {
          if ((book.rating || 0) >= 4.7 || book.difficulty === 'Advanced' || bTags.includes('Foundations')) {
            score += 20;
            reasons.push(`Features verified empirical citations and academic peer validation`);
          }
        } else if (selectedGoal === 'Casual reading' || selectedGoal === 'Entertainment') {
          if (book.category === 'Fiction' || (book.pages || 0) < 320 || book.difficulty === 'Beginner') {
            score += 20;
            reasons.push(`Engaging narrative flow ideal for relaxed, high-retention reading`);
          }
        }

        // Rating boost
        score += Math.round((book.rating || 4.5) * 3);

        const defaultReason = `Matches your core preferences in ${selectedInterests[0] || 'academic literature'} with high reader satisfaction (${book.rating || 4.8}★).`;

        return {
          book,
          score: Math.min(score, 99),
          whyWeRecommend: reasons.length > 0 ? reasons.join('. ') + '.' : defaultReason
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [books, selectedInterests, selectedLevel, selectedGoal]);

  const handleSaveBook = (book: Book) => {
    addToLibrary(book.id, 'want_to_read');
    showToast('Book Saved', `"${book.title}" added to your personal library.`, 'success');
  };

  const isBookSaved = (bookId: string) => {
    return (myLibrary || []).some(item => item.bookId === bookId);
  };

  return (
    <DashboardWrapper currentView="recommendations" navigate={navigate}>
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-12 bg-white text-black">
        
        {/* 1. HERO SECTION */}
        <section className="bg-white border-2 border-black rounded-3xl p-8 sm:p-12 lg:p-14 shadow-sm relative overflow-hidden">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider shadow-xs">
              <Sparkles className="w-4 h-4 text-black" />
              Your Personal AI Librarian
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-black tracking-tight leading-tight">
              Curated Academic Pathways, Powered by Intelligence
            </h1>

            <p className="text-base sm:text-lg text-black font-medium leading-relaxed max-w-3xl">
              Our recommendation engine synthesizes your specific interests, reading difficulty preference, and target goals to curate personalized reading pathways from our extensive academic library.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => {
                  const el = document.getElementById('preference-selection-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm rounded-xl border-2 border-black flex items-center gap-2 transition-all shadow-sm"
                id="configure-preferences-btn"
              >
                <Sliders className="w-4 h-4" />
                Configure Your Preferences
              </button>

              <button
                onClick={onOpenAISearch}
                className="px-6 py-3.5 bg-white hover:bg-slate-100 text-black font-black text-xs sm:text-sm rounded-xl border-2 border-black flex items-center gap-2 transition-colors"
                id="natural-language-search-btn"
              >
                <Search className="w-4 h-4" />
                Ask AI Librarian Directly (Cmd+K)
              </button>
            </div>
          </div>
        </section>


      {/* 2. PREFERENCE SELECTION SECTION */}
      <section
        id="preference-selection-section"
        className="bg-white border-2 border-black rounded-3xl p-6 sm:p-10 space-y-8 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h2 className="text-2xl font-black text-black tracking-tight">
              Customize Your Reading Profile
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium">
              Select your academic disciplines, preferred density, and objectives to dynamically update recommendations.
            </p>
          </div>

          <button
            onClick={handleRegenerate}
            disabled={isGenerating}
            className="px-4 py-2 bg-black hover:bg-neutral-800 text-white font-black text-xs rounded-xl border-2 border-black flex items-center gap-2 transition-all shrink-0 self-start sm:self-auto disabled:opacity-50"
            id="regenerate-ai-recommendations-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Synthesizing...' : 'Update Recommendations'}</span>
          </button>
        </div>

        {/* 2.1 Interests Selection */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <Layers className="w-4 h-4 text-black" />
              What are you interested in?
            </label>
            <span className="text-xs text-neutral-600 font-bold">
              {selectedInterests.length} Selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {(
              [
                'Technology',
                'Science',
                'Business',
                'Fiction',
                'Education',
                'History',
                'Psychology'
              ] as InterestCategory[]
            ).map(interest => {
              const isSelected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-2.5 rounded-xl border-2 border-black font-black text-xs sm:text-sm transition-all flex items-center gap-2 shadow-xs ${
                    isSelected
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-slate-100'
                  }`}
                  id={`interest-tag-${interest.toLowerCase()}`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{interest}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t-2 border-black/10">
          {/* 2.2 Reading Preference (Level) */}
          <div className="space-y-3">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-black" />
              Reading Preference & Depth
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              {(['Beginner', 'Intermediate', 'Advanced'] as ReadingLevel[]).map(level => {
                const isSelected = selectedLevel === level;
                return (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={`py-3 px-3 rounded-xl border-2 border-black font-black text-xs text-center transition-all shadow-xs ${
                      isSelected
                        ? 'bg-black text-white'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                    id={`level-btn-${level.toLowerCase()}`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2.3 Reading Goal */}
          <div className="space-y-3">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <Target className="w-4 h-4 text-black" />
              Primary Reading Goal
            </label>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  'Casual reading',
                  'Academic learning',
                  'Career development',
                  'Research',
                  'Entertainment'
                ] as ReadingGoal[]
              ).map(goal => {
                const isSelected = selectedGoal === goal;
                return (
                  <button
                    key={goal}
                    onClick={() => setSelectedGoal(goal)}
                    className={`px-3.5 py-2 rounded-xl border-2 border-black font-black text-xs transition-all shadow-xs ${
                      isSelected
                        ? 'bg-black text-white'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                    id={`goal-btn-${goal.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. AI RECOMMENDATION RESULT */}
      <section className="space-y-6" id="ai-recommendation-results">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white text-[11px] font-black uppercase tracking-wider">
              <Brain className="w-3.5 h-3.5" />
              Real-Time AI Affinity Matrix
            </div>
            <h2 className="text-2xl font-black text-black">
              Recommended for You ({recommendedResults.length} Curated Titles)
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium">
              Ranked by semantic relevance to <span className="font-black text-black">{selectedInterests.join(', ')}</span> at <span className="font-black text-black">{selectedLevel}</span> level for <span className="font-black text-black">{selectedGoal}</span>.
            </p>
          </div>
        </div>

        {/* Book Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {recommendedResults.map(({ book, score, whyWeRecommend }) => {
            const isSaved = isBookSaved(book.id);

            return (
              <div
                key={book.id}
                className="bg-white border-2 border-black rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                id={`ai-book-card-${book.id}`}
              >
                <div className="space-y-4">
                  
                  {/* Book Cover & Quick Score */}
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-black bg-white shadow-sm">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      onClick={() => navigate('book', book.id)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                    />

                    {/* AI Score Badge */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-lg bg-black text-white text-xs font-mono font-black border border-white shadow">
                        {score}% Match
                      </span>
                    </div>

                    {/* Category Pill */}
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 rounded-full bg-white text-black text-[11px] font-black border-2 border-black shadow">
                        {book.category}
                      </span>
                    </div>
                  </div>

                  {/* Book Title, Author & Rating */}
                  <div className="space-y-1">
                    <h3
                      onClick={() => navigate('book', book.id)}
                      className="font-black text-base text-black hover:underline cursor-pointer line-clamp-1 leading-snug"
                    >
                      {book.title}
                    </h3>
                    <p className="text-xs font-bold text-neutral-600">
                      by {book.author}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1 text-xs">
                      <div className="flex text-black">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${s <= Math.round(book.rating) ? 'fill-black text-black' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                      <span className="font-black text-black">{book.rating}</span>
                      <span className="text-neutral-500 font-bold">({book.pages} pages)</span>
                    </div>
                  </div>

                  {/* Why We Recommend This AI Box */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-black text-xs text-neutral-900 space-y-1">
                    <div className="flex items-center gap-1.5 font-black text-black text-[11px] uppercase tracking-wider">
                      <Lightbulb className="w-3.5 h-3.5 text-black" />
                      Why We Recommend This
                    </div>
                    <p className="font-medium text-xs leading-relaxed text-neutral-800">
                      {whyWeRecommend}
                    </p>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t-2 border-black/10 flex items-center gap-2">
                  <button
                    onClick={() => navigate('book', book.id)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs border-2 border-black flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    id={`read-more-btn-${book.id}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read More</span>
                  </button>

                  <button
                    onClick={() => handleSaveBook(book)}
                    className={`py-2.5 px-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                      isSaved
                        ? 'bg-black text-white'
                        : 'bg-white hover:bg-slate-100 text-black'
                    }`}
                    title={isSaved ? 'Saved in library' : 'Save Book'}
                    id={`save-book-btn-${book.id}`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Saved' : 'Save Book'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. CALL TO ACTION (CTA) SECTION */}
      <section className="bg-black text-white rounded-3xl p-8 sm:p-12 lg:p-14 border-2 border-black shadow-lg space-y-6">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-black" />
            Unlock Full Academic Capabilities
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            Create an account to receive personalized recommendations.
          </h2>

          <p className="text-sm sm:text-base text-neutral-300 font-medium leading-relaxed max-w-2xl">
            Save your favorite reading lists, sync chapter progress across all devices, receive AI weekly digests, and access digital lending with a verified scholar account.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => navigate('user-dashboard')}
                  className="px-6 py-3.5 bg-white hover:bg-neutral-200 text-black font-black text-xs sm:text-sm rounded-xl border border-white flex items-center gap-2 transition-all shadow-md"
                  id="cta-create-account-btn"
                >
                  <UserPlus className="w-4 h-4 text-black" />
                  Create Free Account
                </button>

                <button
                  onClick={() => navigate('user-dashboard')}
                  className="px-6 py-3.5 bg-black hover:bg-neutral-900 text-white font-black text-xs sm:text-sm rounded-xl border-2 border-white flex items-center gap-2 transition-colors"
                  id="cta-login-btn"
                >
                  <LogIn className="w-4 h-4 text-white" />
                  Sign In
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('dashboard')}
                className="px-6 py-3.5 bg-white hover:bg-neutral-200 text-black font-black text-xs sm:text-sm rounded-xl border border-white flex items-center gap-2 transition-all shadow-md"
                id="cta-my-dashboard-btn"
              >
                <Compass className="w-4 h-4 text-black" />
                Go to Scholar Dashboard ({currentUser?.name})
              </button>
            )}
          </div>
        </div>
      </section>
      </div>
    </DashboardWrapper>
  );
};
