import React, { useState, useMemo, useEffect } from 'react';
import logoImg from '../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';
import {
  Sparkles,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Award,
  Zap,
  CheckCircle2,
  Users,
  Search,
  BookMarked,
  Shield,
  Layers,
  ChevronRight,
  Compass,
  Star,
  Clock,
  Flame,
  Check,
  Cpu,
  Atom,
  GraduationCap,
  Briefcase,
  Feather,
  Landmark,
  Brain,
  Code2,
  Cloud,
  Lock,
  LineChart,
  UserCheck,
  Eye,
  Heart,
  Quote
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { useReader } from '../context/ReaderContext';
import { useNotification } from '../context/NotificationContext';
import { BookCard } from '../components/books/BookCard';
import { AboutSection } from '../components/home/AboutSection';
import {
  PencilLibraryHall,
  PencilOpenBookSketch,
  PencilLibraryEmblem,
  PencilDraftingTools,
  PencilCornerFlourish,
  PencilStampBadge
} from '../components/common/PencilArtDecorations';
import { Book } from '../types';

interface HomePageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
  initialSection?: string;
}

// Popular Categories Data
const POPULAR_CATEGORIES = [
  {
    id: 'technology',
    name: 'Technology',
    query: 'Technology',
    icon: Cpu,
    count: '3,840+ Books',
    desc: 'Distributed systems, neural networks, cloud computing, and cybersecurity.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'programming',
    name: 'Programming',
    query: 'Programming',
    icon: Code2,
    count: '4,210+ Books',
    desc: 'TypeScript, Python, clean code principles, full-stack architecture, and algorithms.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'science',
    name: 'Science',
    query: 'Science',
    icon: Atom,
    count: '2,940+ Books',
    desc: 'Astrophysics, quantum mechanics, cosmology, biology, and genetics.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'business',
    name: 'Business',
    query: 'Business',
    icon: Briefcase,
    count: '3,120+ Books',
    desc: 'Venture capital, startup growth, economics, strategy, and management.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'education',
    name: 'Education',
    query: 'Education',
    icon: GraduationCap,
    count: '2,450+ Books',
    desc: 'Pedagogical research, learning science, retention models, and instructional systems.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'literature',
    name: 'Literature',
    query: 'Literature',
    icon: BookOpen,
    count: '5,120+ Books',
    desc: 'Enduring world classics, critical essays, philosophical epics, and anthologies.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'fiction',
    name: 'Fiction',
    query: 'Fiction',
    icon: Feather,
    count: '6,800+ Books',
    desc: 'Classic literature, science fiction epics, speculative futures, and worldbuilding.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'history',
    name: 'History',
    query: 'History',
    icon: Landmark,
    count: '3,670+ Books',
    desc: 'World civilizations, evolutionary history, geopolitics, and revolutions.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'psychology',
    name: 'Psychology',
    query: 'Psychology',
    icon: Brain,
    count: '3,380+ Books',
    desc: 'Behavioral psychology, habit formation, cognitive biases, and mindfulness.',
    color: 'bg-white border-2 border-black text-black'
  },
  {
    id: 'engineering',
    name: 'Engineering',
    query: 'Engineering',
    icon: Layers,
    count: '2,890+ Books',
    desc: 'Systems engineering, structural mechanics, UX principles, and robotics.',
    color: 'bg-white border-2 border-black text-black'
  }
];

// Testimonials Data
const TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Dr. Elena Rostova',
    role: 'Lead Distributed Systems Researcher, TechLab',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'Smart Library is by far the cleanest and most intelligent academic reading platform I have used. The neural AI search mapped complex query topics directly to relevant sub-chapters with pinpoint accuracy.'
  },
  {
    id: 'test-2',
    name: 'Marcus Vance',
    role: 'Computer Science Graduate Student',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'The distraction-free reader and live habit tracking helped me establish a 45-day daily reading streak. Having cloud sync and text-to-speech audio narration in one unified place is incredible.'
  },
  {
    id: 'test-3',
    name: 'Amina Al-Mansoor',
    role: 'Product Strategist & Lifelong Learner',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'The AI recommendations actually understand what I enjoy reading rather than just throwing generic bestsellers. I found three seminal business strategy books within five minutes of joining.'
  }
];

export const HomePage: React.FC<HomePageProps> = ({ navigate, onOpenAISearch, initialSection }) => {
  const { books, getAIRecommendations, getUserLibraryItem, toggleFavorite } = useLibrary();
  const { currentUser, isAuthenticated } = useAuth();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Scroll to section if specified
  useEffect(() => {
    if (initialSection === 'about') {
      const timer = setTimeout(() => {
        const el = document.getElementById('about-smart-library-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [initialSection]);

  // Search Bar State inside Hero
  const [heroSearchQuery, setHeroSearchQuery] = useState('');

  // AI Recommendation Preview State
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Artificial Intelligence',
    'System Architecture'
  ]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([
    'Technology',
    'Programming'
  ]);
  const [hasCalculatedAI, setHasCalculatedAI] = useState(false);

  const interestOptions = [
    'Artificial Intelligence',
    'System Architecture',
    'Distributed Systems',
    'Behavioral Psychology',
    'Quantum Physics',
    'Startup Growth',
    'Cybersecurity',
    'Cognitive Science'
  ];

  const genreOptions = [
    'Technology',
    'Science',
    'Business',
    'Psychology',
    'Fiction',
    'Programming'
  ];

  const handleToggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleToggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  // Filter books for different sections
  const featuredBooks = useMemo(() => (books || []).filter(b => b.isFeatured).slice(0, 4), [books]);
  const trendingBooks = useMemo(() => (books || []).filter(b => b.isTrending || (b.rating || 0) >= 4.8).slice(0, 4), [books]);
  const newArrivals = useMemo(() => (books || []).filter(b => b.isNewArrival || (b.publishYear || 0) >= 2022).slice(0, 4), [books]);

  // Real-time AI preview recommendations based on interactive chips
  const dynamicAIRecommendations = useMemo(() => {
    if (!books || books.length === 0) return [];
    if ((selectedInterests || []).length === 0 && (selectedGenres || []).length === 0) {
      return books.slice(0, 3);
    }
    return books.filter(b => {
      const bCat = (b.category || '').toLowerCase();
      const matchCategory = (selectedGenres || []).some(g =>
        bCat.includes((g || '').toLowerCase())
      );
      const matchTag = (selectedInterests || []).some(i => {
        const iLower = (i || '').toLowerCase();
        return (
          (b.tags || []).some(t => (t || '').toLowerCase().includes(iLower)) ||
          (b.title || '').toLowerCase().includes(iLower) ||
          (b.description || '').toLowerCase().includes(iLower)
        );
      });
      return matchCategory || matchTag;
    }).slice(0, 3);
  }, [books, selectedInterests, selectedGenres]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearchQuery.trim()) {
      navigate('library', heroSearchQuery.trim());
    } else {
      onOpenAISearch();
    }
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-20 bg-[#fcfbf9] text-black paper-canvas">
      {/* 1. HERO SECTION WITH ARCHITECTURAL PENCIL ART MASTERPIECE */}
      <section className="relative overflow-hidden pt-8 pb-14 lg:pt-14 lg:pb-20 border-b-2 border-black w-full text-black paper-grid">
        {/* Decorative Pencil Corner Flourishes */}
        <div className="absolute top-3 left-4 hidden sm:block opacity-70">
          <PencilCornerFlourish position="top-left" className="w-8 h-8 text-black" />
        </div>
        <div className="absolute top-3 right-4 hidden sm:block opacity-70">
          <PencilCornerFlourish position="top-right" className="w-8 h-8 text-black" />
        </div>

        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline & Smart Search */}
            <div className="lg:col-span-7 space-y-6">
              {/* Badges with Pencil Art Seal */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-black text-black text-xs font-bold shadow-xs sketch-card-sm">
                  <img
                    src={logoImg}
                    alt="Smart Library Logo"
                    className="w-4 h-4 object-contain"
                  />
                  <span>Smart Library Archive</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black text-white text-xs font-bold shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Scholarly Knowledge & AI E-Reader</span>
                </div>
                <PencilStampBadge text="EX LIBRIS • EST. 2026" />
              </div>

              {/* Headline with Scholarly Serif and Pencil Underline */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-black tracking-tight leading-[1.15] font-serif-scholarly">
                  Discover. Read.{' '}
                  <span className="pencil-underline pencil-underline-amber">
                    Learn. Master.
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-slate-900 font-medium max-w-2xl leading-relaxed pt-1">
                  Step into the curated digital stacks. Access over 12,000 peer-reviewed volumes, neural semantic discovery, distraction-free reading, and certified academic cataloging.
                </p>
              </div>

              {/* Large Smart Search Bar with Sketch Frame */}
              <div className="pt-2">
                <form
                  onSubmit={handleHeroSearchSubmit}
                  className="bg-white border-2 border-black rounded-2xl p-2 sm:p-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 transition-all hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                  id="hero-smart-search-bar"
                >
                  <div className="flex items-center gap-2.5 pl-3 flex-1 min-w-0">
                    <Search className="w-5 h-5 text-black shrink-0" />
                    <input
                      type="text"
                      value={heroSearchQuery}
                      onChange={e => setHeroSearchQuery(e.target.value)}
                      placeholder="Search by title, author, discipline, ISBN, or research query..."
                      className="w-full text-xs sm:text-sm bg-transparent outline-none text-black font-bold placeholder:text-black/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-4 sm:px-6 py-3 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 border-2 border-black transition-all cursor-pointer shadow-xs"
                  >
                    <Search className="w-4 h-4" />
                    <span className="hidden sm:inline">Search Stacks</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAISearch}
                    className="px-3 sm:px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-black text-xs sm:text-sm font-bold flex items-center gap-1.5 shrink-0 border-2 border-black transition-all cursor-pointer"
                    title="Open Natural Language AI Search"
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span className="hidden md:inline">Ask AI</span>
                  </button>
                </form>

                {/* Search Suggestion Keyword Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-3">
                  <span className="text-[11px] font-mono font-black text-black mr-1 uppercase tracking-wider">Catalog Tags:</span>
                  {['Computer Science', 'Distributed Systems', 'Psychology', 'Astrophysics', 'Business Strategy', 'Fine Arts'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => navigate('library', tag)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-white border-1.5 border-black hover:bg-black hover:text-white text-black font-bold transition-all shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,0.8)]"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Explore & Recommendations Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => navigate('library')}
                  className="px-6 py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-bold text-sm flex items-center gap-2 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] transition-all cursor-pointer"
                  id="hero-btn-explore-library"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Explore Library Stacks</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => navigate('ai-recommendations')}
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-amber-50 text-black font-bold text-sm flex items-center gap-2 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.9)] transition-all cursor-pointer"
                  id="hero-btn-ai-recommendations"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Neural Recommendations</span>
                </button>
              </div>
            </div>

            {/* Right Column: Architectural Pencil Art Illustration + Reading Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none bg-white p-4 sm:p-5 rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                {/* Floating Top Pencil Seal Stamp */}
                <div className="absolute -top-4 -right-3 z-20">
                  <PencilStampBadge text="ARCHITECTURAL ARCHIVE" subtext="PLATE NO. 04" color="bg-amber-100 border-black text-black shadow-md" />
                </div>

                {/* Architectural Pencil Sketch Banner */}
                <div className="rounded-2xl border-2 border-black overflow-hidden bg-[#faf9f5] relative mb-4 p-3 shadow-inner">
                  <div className="flex items-center justify-between pb-2 border-b border-dashed border-black/30 mb-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold">
                      <span className="w-2 h-2 rounded-full bg-black"></span>
                      <span>GRAND READING HALL • SECTION 7-B</span>
                    </div>
                    <span className="text-[10px] font-mono text-black/70">GRAPHITE SKETCH</span>
                  </div>
                  <PencilLibraryHall className="w-full h-auto text-black" />
                </div>

                {/* Live E-Reader Status & Quick Stats */}
                <div className="bg-white rounded-2xl border-2 border-black p-4 shadow-sm space-y-3 text-black">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center text-white">
                        <BookMarked className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-black">Active Study Desk</p>
                        <p className="text-[10px] text-black/80 font-semibold font-mono">Continuous cloud sync & notes</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-black text-white">
                      SYNCHRONIZED
                    </span>
                  </div>

                  {/* Sample Book Preview Inside Visual */}
                  <div className="p-3 rounded-xl bg-[#faf9f5] border-1.5 border-black flex items-start gap-3">
                    <img
                      src={books[0]?.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80'}
                      alt="Sample book"
                      className="w-12 h-16 object-cover rounded-md border border-black shadow-sm shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-black text-white">
                        {books[0]?.category || 'Computer Science'}
                      </span>
                      <h4 className="text-xs font-extrabold text-black truncate">
                        {books[0]?.title || 'Designing Data-Intensive Applications'}
                      </h4>
                      <p className="text-[11px] text-slate-800 font-medium truncate">by {books[0]?.author || 'Martin Kleppmann'}</p>
                      <div className="pt-0.5 flex items-center justify-between text-[10px] font-bold text-black font-mono">
                        <span>Speed: 260 WPM</span>
                        <span className="font-black underline">Progress: 68%</span>
                      </div>
                    </div>
                  </div>

                  {/* Feature Highlights within Card */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px]">
                    <div className="p-2 rounded-xl bg-white border border-black flex items-center gap-2 font-bold text-black shadow-xs">
                      <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Neural Audio TTS</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-black flex items-center gap-2 font-bold text-black shadow-xs">
                      <Brain className="w-3.5 h-3.5 text-black shrink-0" />
                      <span>AI Smart Synopsis</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* HERO ARCHIVAL METRICS BAR */}
          <div className="mt-12 lg:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-center space-y-1 text-black relative">
              <div className="text-2xl sm:text-3xl font-black text-black font-serif-scholarly">
                12,400+
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-wide">
                Cataloged Volumes
              </div>
              <p className="text-[11px] text-slate-700 font-medium font-mono">
                Digital EPUB, PDF & OCR
              </p>
            </div>

            <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-center space-y-1 text-black">
              <div className="text-2xl sm:text-3xl font-black text-black font-serif-scholarly">
                8,950+
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-wide">
                Active Scholars
              </div>
              <p className="text-[11px] text-slate-700 font-medium font-mono">
                Students, faculty & fellows
              </p>
            </div>

            <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-center space-y-1 text-black">
              <div className="text-2xl sm:text-3xl font-black text-black font-serif-scholarly">
                1,420+
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-wide">
                Indexed Authors
              </div>
              <p className="text-[11px] text-slate-700 font-medium font-mono">
                Published academic researchers
              </p>
            </div>

            <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-center space-y-1 text-black">
              <div className="text-2xl sm:text-3xl font-black text-black font-serif-scholarly">
                4,500+
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-wide">
                Special Collections
              </div>
              <p className="text-[11px] text-slate-700 font-medium font-mono">
                Manuscripts & journals
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 space-y-20 lg:space-y-28">
        {/* 2. FEATURED BOOKS SECTION */}
        <section className="space-y-6" id="featured-books-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold text-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-black" />
                Curated Highlights
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
                Featured Books
              </h2>
              <p className="text-xs sm:text-sm text-black font-medium mt-1">
                Hand-picked titles recognized for academic rigor, narrative depth, and high community ratings.
              </p>
            </div>

            <button
              onClick={() => navigate('library')}
              className="text-xs sm:text-sm font-extrabold text-black hover:underline flex items-center gap-1 shrink-0"
            >
              View Full Collection ({books.length})
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBooks.map(book => (
              <BookCard
                key={book.id}
                book={book}
                onSelectBook={id => navigate('book', id)}
              />
            ))}
          </div>
        </section>

        {/* 3. POPULAR CATEGORIES SECTION */}
        <section className="space-y-6" id="popular-categories-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold text-black uppercase tracking-wider">
                <Layers className="w-4 h-4 text-black" />
                Browse by Discipline
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
                Explore Books by Category
              </h2>
              <p className="text-xs sm:text-sm text-black font-medium mt-1">
                Explore curated disciplines spanning modern technology, programming, natural sciences, and literature.
              </p>
            </div>

            <button
              onClick={() => navigate('categories')}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-black border border-black flex items-center gap-1.5 transition-colors shrink-0 shadow-sm"
              id="view-all-categories-home-btn"
            >
              <span>Explore All 10 Categories</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {POPULAR_CATEGORIES.map(cat => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.id}
                  onClick={() => navigate('categories', cat.id)}
                  className="p-5 rounded-2xl bg-white border-2 border-black hover:bg-slate-50 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-4 group text-black"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-black text-white flex items-center justify-center">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-black bg-white text-black">
                      {cat.count}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-black group-hover:underline transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-black font-medium mt-1 line-clamp-2 leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-1 text-xs font-extrabold text-black group-hover:translate-x-1 transition-transform">
                    <span>Explore Category</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. TRENDING BOOKS SECTION */}
        <section className="space-y-6" id="trending-books-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold text-black uppercase tracking-wider">
                <Flame className="w-4 h-4 text-black" />
                Community Favorites
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
                Trending Books
              </h2>
              <p className="text-xs sm:text-sm text-black font-medium mt-1">
                Most engaged, circulated, and actively bookmarked titles across all reader communities.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingBooks.map(book => {
              const libraryItem = getUserLibraryItem(book.id);
              const isFav = libraryItem?.isFavorite;
              return (
                <div
                  key={book.id}
                  onClick={() => navigate('book', book.id)}
                  className="group bg-white border-2 border-black hover:shadow-xl rounded-3xl p-4 transition-all duration-300 flex flex-col justify-between cursor-pointer relative text-black"
                  id={`trending-book-${book.id}`}
                >
                  {/* Top Trending Ribbon */}
                  <div className="absolute top-6 left-6 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black text-white text-[10px] font-extrabold shadow-md">
                    <Flame className="w-3 h-3" />
                    <span>TRENDING</span>
                  </div>

                  <div className="space-y-4">
                    {/* Cover Frame */}
                    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-inner bg-white border border-black">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(book.id);
                          showToast(
                            isFav ? 'Removed Favorite' : 'Saved to Favorites',
                            `"${book.title}" updated in your collection.`,
                            'info'
                          );
                        }}
                        className={`absolute top-3 right-3 p-2 rounded-xl border border-black transition-all ${
                          isFav
                            ? 'bg-black text-white'
                            : 'bg-white text-black hover:bg-black hover:text-white'
                        }`}
                        title="Toggle Favorite"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Book Metadata */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-black bg-white text-black">
                          {book.category}
                        </span>
                        <div className="flex items-center gap-1 font-bold text-black">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{book.rating}</span>
                        </div>
                      </div>

                      <h3 className="font-extrabold text-black text-base group-hover:underline transition-colors line-clamp-1">
                        {book.title}
                      </h3>
                      <p className="text-xs text-black font-medium">
                        by <span className="font-bold text-black">{book.author}</span>
                      </p>
                    </div>
                  </div>

                  {/* Bottom Stats & Read Action */}
                  <div className="pt-4 mt-3 border-t border-black flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-black">
                      <Users className="w-3.5 h-3.5 text-black" />
                      <span>{book.reviewCount * 3 + 120} reading now</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openReader(book);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all border border-black"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. AI RECOMMENDATION PREVIEW */}
        <section
          className="p-6 sm:p-10 rounded-3xl bg-white text-black border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative space-y-8 paper-grid"
          id="ai-recommendation-preview-section"
        >
          {/* Pencil Corner Flourishes */}
          <div className="absolute top-3 left-4 hidden sm:block opacity-60">
            <PencilCornerFlourish position="top-left" className="w-6 h-6 text-black" />
          </div>
          <div className="absolute top-3 right-4 hidden sm:block opacity-60">
            <PencilCornerFlourish position="top-right" className="w-6 h-6 text-black" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
            {/* Left: Explanation & Dynamic Selectors */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Neural Semantic Matcher</span>
                  </div>
                  <PencilStampBadge text="ALGORITHM V3.4" />
                </div>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-black font-serif-scholarly">
                  Find Your Next Certified Read
                </h2>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed max-w-xl">
                  Our neural recommendation algorithm cross-references reading speed, historical book notes, conceptual difficulty preferences, and disciplinary keywords to match you with top-tier titles.
                </p>
              </div>

              {/* Interactive Multi-Select Interest Chips */}
              <div className="space-y-3">
                <label className="block text-xs font-mono font-black uppercase tracking-wider text-black">
                  1. Select Topics of Research & Study:
                </label>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map(interest => {
                    const isSelected = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        onClick={() => handleToggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border-1.5 border-black ${
                          isSelected
                            ? 'bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-white text-black hover:bg-amber-50 shadow-xs'
                        }`}
                      >
                        {isSelected && '✓ '}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Preferred Genre Chips */}
              <div className="space-y-3">
                <label className="block text-xs font-mono font-black uppercase tracking-wider text-black">
                  2. Select Preferred Disciplines:
                </label>
                <div className="flex flex-wrap gap-2">
                  {genreOptions.map(genre => {
                    const isSelected = selectedGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        onClick={() => handleToggleGenre(genre)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border-1.5 border-black ${
                          isSelected
                            ? 'bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'bg-white text-black hover:bg-amber-50 shadow-xs'
                        }`}
                      >
                        {isSelected && '✓ '}
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Get Recommendations CTA Button */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setHasCalculatedAI(true);
                    showToast('AI Recommendations Refreshed', 'Calculated highest affinity matches.', 'success');
                  }}
                  className="px-6 py-3 rounded-xl bg-black hover:bg-neutral-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Calculate Affinities</span>
                </button>

                <button
                  onClick={() => navigate('ai-recommendations')}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-amber-50 text-black border-2 border-black font-bold text-xs sm:text-sm transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                >
                  Open Full AI Studio →
                </button>
              </div>
            </div>

            {/* Right: Live Dynamic Recommendations Feed with Pencil Art Header */}
            <div className="lg:col-span-6 space-y-3 bg-[#faf9f5] rounded-3xl p-5 sm:p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                    <PencilDraftingTools size={20} className="text-white" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-black">
                      Neural Matches for Selected Criteria
                    </h4>
                    <p className="text-[10px] font-mono text-slate-700">Calculated across 12,000+ texts</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black text-white">
                  98.8% AFFINITY
                </span>
              </div>

              <div className="space-y-3 pt-1">
                {dynamicAIRecommendations.map((recBook) => (
                  <div
                    key={recBook.id}
                    onClick={() => navigate('book', recBook.id)}
                    className="p-3.5 rounded-2xl bg-white hover:bg-amber-50/50 border-1.5 border-black transition-all flex items-center justify-between gap-4 cursor-pointer group shadow-[2px_2px_0px_0px_rgba(0,0,0,0.9)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={recBook.coverUrl}
                        alt={recBook.title}
                        className="w-12 h-16 object-cover rounded-md border border-black shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border border-black bg-white text-black">
                            {recBook.category}
                          </span>
                          <span className="text-[10px] text-black font-bold flex items-center gap-0.5 font-mono">
                            ★ {recBook.rating}
                          </span>
                        </div>
                        <h5 className="font-extrabold text-xs sm:text-sm text-black group-hover:underline transition-colors truncate mt-1">
                          {recBook.title}
                        </h5>
                        <p className="text-[11px] text-slate-700 font-medium truncate">by {recBook.author}</p>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openReader(recBook);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-bold shrink-0 border border-black shadow-xs"
                    >
                      Read Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. NEW ARRIVALS */}
        <section className="space-y-6" id="new-arrivals-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold text-black uppercase tracking-wider">
                <Clock className="w-4 h-4 text-black" />
                Latest Acquisitions
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
                New Arrivals
              </h2>
              <p className="text-xs sm:text-sm text-black font-medium mt-1">
                Recently cataloged texts, new edition releases, and freshly indexed research publications.
              </p>
            </div>

            <button
              onClick={() => navigate('library')}
              className="text-xs sm:text-sm font-extrabold text-black hover:underline flex items-center gap-1 shrink-0"
            >
              Explore All New Arrivals
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map(book => (
              <div
                key={book.id}
                onClick={() => navigate('book', book.id)}
                className="group bg-white border-2 border-black hover:shadow-xl rounded-3xl p-4 transition-all duration-300 flex flex-col justify-between cursor-pointer relative text-black"
              >
                <div className="absolute top-6 left-6 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black text-white text-[10px] font-extrabold shadow-md">
                  <Sparkles className="w-3 h-3" />
                  <span>NEW ARRIVAL</span>
                </div>

                <div className="space-y-4">
                  <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-inner bg-white border border-black">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-black bg-white text-black">
                        {book.category}
                      </span>
                      <span className="text-[11px] text-black font-bold">
                        Published: {book.publishYear}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-black text-base group-hover:underline transition-colors line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="text-xs text-black font-medium">
                      by <span className="font-bold text-black">{book.author}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-black flex items-center justify-between">
                  <span className="text-[11px] text-black font-mono font-bold">{book.pages} Pages</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('book', book.id);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-bold transition-colors border border-black"
                  >
                    View Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. HOW IT WORKS */}
        <section className="space-y-10" id="how-it-works-section">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="flex items-center justify-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold">
                <Compass className="w-3.5 h-3.5 text-amber-300" />
                <span>Scholar Blueprint</span>
              </div>
              <PencilStampBadge text="METHODOLOGY" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight font-serif-scholarly">
              How Smart Library Functions
            </h2>
            <p className="text-xs sm:text-sm text-slate-800 font-medium">
              A structured five-step workflow from discovery to certified academic mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                step: '01',
                title: 'Create Account',
                desc: 'Sign up for free and configure your reader profile and academic membership tier.',
                icon: UserCheck
              },
              {
                step: '02',
                title: 'Choose Interests',
                desc: 'Select preferred disciplines, learning goals, and conceptual difficulty scales.',
                icon: Layers
              },
              {
                step: '03',
                title: 'Discover Books',
                desc: 'Utilize neural semantic search or browse thousands of curated volumes.',
                icon: Search
              },
              {
                step: '04',
                title: 'Read & Track',
                desc: 'Read on any device with customizable typography, dark mode, and habit heatmaps.',
                icon: BookOpen
              },
              {
                step: '05',
                title: 'AI Recommendations',
                desc: 'Receive hyper-personalized picks that continuously adapt as you read.',
                icon: Sparkles
              }
            ].map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all relative flex flex-col justify-between space-y-4 text-black"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-bold shadow-xs">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-black text-black font-mono px-2 py-0.5 rounded border border-black bg-amber-50">
                      STEP {item.step}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-sm text-black">{item.title}</h3>
                    <p className="text-xs text-slate-700 font-medium mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. BENEFITS SECTION */}
        <section className="space-y-8" id="benefits-section">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="flex items-center justify-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold">
                <Shield className="w-3.5 h-3.5 text-amber-300" />
                <span>Platform Advantages</span>
              </div>
              <PencilStampBadge text="VERIFIED SPEC" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight font-serif-scholarly">
              Why Scholars Choose Smart Library
            </h2>
            <p className="text-xs sm:text-sm text-slate-800 font-medium">
              Purpose-built tooling designed to elevate reader comprehension, speed, and long-term retention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Personalized Recommendations',
                desc: 'Deep neural embeddings model your unique reading pace, depth, and historical topic affinity.',
                icon: Sparkles,
                badge: 'AI Engine'
              },
              {
                title: 'Distraction-Free Online Reading',
                desc: 'Universal web reader with dyslexia fonts, sepia/dark themes, auto-scroll, and neural TTS voice narration.',
                icon: BookOpen,
                badge: 'E-Reader'
              },
              {
                title: 'Reading Progress Tracking',
                desc: 'Track daily streaks, words-per-minute (WPM), completion percentages, and milestone achievement badges.',
                icon: LineChart,
                badge: 'Analytics'
              },
              {
                title: 'Smart Semantic Search',
                desc: 'Natural language discovery. Ask conceptual questions and find the exact paragraph and page immediately.',
                icon: Search,
                badge: 'Semantic'
              },
              {
                title: 'Instant Cloud Access',
                desc: 'Read seamlessly across laptops, tablets, and phones with instantaneous zero-loss reading state synchronization.',
                icon: Cloud,
                badge: 'Universal'
              },
              {
                title: 'Secure Account & Privacy',
                desc: 'Encrypted reading notes, role-based academic access control, and complete private confidentiality.',
                icon: Lock,
                badge: 'Security'
              }
            ].map((benefit, idx) => {
              const IconComp = benefit.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all space-y-4 text-black"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-xs">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-black bg-amber-50 text-black">
                      {benefit.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-base text-black">
                      {benefit.title}
                    </h3>
                    <p className="text-xs text-slate-700 font-medium leading-relaxed">
                      {benefit.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. ABOUT SMART LIBRARY SECTION (COMPREHENSIVE ABOUT PAGE EMBEDDED IN HOME) */}
        <section id="about">
          <AboutSection navigate={navigate} onOpenAISearch={onOpenAISearch} />
        </section>

        {/* 10. TESTIMONIALS */}
        <section className="space-y-8" id="testimonials-section">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold">
              <Quote className="w-3.5 h-3.5" />
              <span>Reader Community</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Loved by Students & Scholars Worldwide
            </h2>
            <p className="text-xs sm:text-sm text-black font-medium">
              Read real reviews from scholars, software engineers, and university students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(item => (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm flex flex-col justify-between space-y-4 text-black"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-black font-bold">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current text-black" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-black font-medium italic leading-relaxed">
                    "{item.review}"
                  </p>
                </div>

                <div className="pt-4 border-t border-black flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-black"
                  />
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm text-black">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-black font-semibold">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. CALL-TO-ACTION (CTA) */}
        <section
          className="p-8 sm:p-12 lg:p-16 rounded-3xl bg-white text-black border-4 border-black shadow-2xl text-center space-y-6 relative overflow-hidden"
          id="home-cta-section"
        >
          <div className="max-w-2xl mx-auto space-y-3 relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-black">
              Start Your Reading Journey Today
            </h2>
            <p className="text-sm sm:text-base text-black font-semibold leading-relaxed">
              Join over 8,950 registered students, researchers, and book lovers. Unlock smart discovery, habit analytics, and the ultimate digital library experience.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 relative z-10">
            <button
              onClick={() => navigate('register')}
              className="px-8 py-4 rounded-2xl bg-black text-white hover:bg-slate-800 font-black text-sm sm:text-base shadow-xl border-2 border-black transition-all cursor-pointer"
              id="cta-btn-create-account"
            >
              Create Free Account
            </button>

            <button
              onClick={() => navigate('library')}
              className="px-8 py-4 rounded-2xl bg-white hover:bg-slate-100 text-black border-2 border-black font-black text-sm sm:text-base transition-all cursor-pointer"
              id="cta-btn-explore-catalog"
            >
              Explore Full Library
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
