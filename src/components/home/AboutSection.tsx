import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  Target,
  Compass,
  Award,
  Layers,
  Search,
  Cpu,
  Cloud,
  LineChart,
  Users,
  Feather,
  CheckCircle2,
  Brain,
  Zap,
  Globe,
  Lock,
  ArrowRight,
  ShieldCheck,
  Code2,
  FileText,
  Bookmark,
  Share2,
  GraduationCap
} from 'lucide-react';
import logoImg from '../../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';

interface AboutSectionProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const [activeTechTab, setActiveTechTab] = useState<'ai' | 'cloud' | 'search' | 'library'>('ai');

  // Platform Statistics Data
  const STATS = [
    {
      label: 'Digital Books',
      value: '15,400+',
      subtext: 'Fully indexed & categorized',
      icon: BookOpen,
      route: 'library'
    },
    {
      label: 'Active Users',
      value: '8,950+',
      subtext: 'Scholars, students & researchers',
      icon: Users,
      route: 'register'
    },
    {
      label: 'Global Authors',
      value: '1,240+',
      subtext: 'Thought leaders & faculty',
      icon: Feather,
      route: 'authors'
    },
    {
      label: 'Digital Resources',
      value: '48,000+',
      subtext: 'Papers, journals & study kits',
      icon: FileText,
      route: 'digital-resources'
    }
  ];

  // Why Smart Library Pillars
  const WHY_SMART_LIBRARY = [
    {
      id: 'smart-discovery',
      title: 'Smart Discovery',
      description:
        'Move beyond rigid keyword matching. Explore books and research materials via natural language conceptual questions, contextual search, and disciplinary facets.',
      icon: Search,
      badge: 'Semantic Search'
    },
    {
      id: 'ai-recommendations',
      title: 'AI Recommendations',
      description:
        'Powered by advanced neural models that evaluate your reading history, comprehension depth, and thematic preferences to suggest books that truly resonate.',
      icon: Sparkles,
      badge: 'Cognitive AI'
    },
    {
      id: 'digital-access',
      title: 'Digital Access',
      description:
        'Read anywhere, anytime on any device. Cloud-synchronized reading positions, offline capabilities, and instant browser rendering without mandatory software installs.',
      icon: Globe,
      badge: 'Universal 24/7'
    },
    {
      id: 'personalized-learning',
      title: 'Personalized Learning',
      description:
        'Customize your typography, line height, contrast themes, dyslexia-friendly fonts, and ambient narration to tailor the library to your cognitive workflow.',
      icon: Brain,
      badge: 'Adaptive Reader'
    },
    {
      id: 'progress-tracking',
      title: 'Progress Tracking',
      description:
        'Stay accountable with real-time reading speed (WPM) telemetry, daily habit heatmaps, custom monthly book challenges, and milestone achievement trophies.',
      icon: LineChart,
      badge: 'Live Analytics'
    }
  ];

  // Technology Specs Breakdown
  const TECH_DETAILS = {
    ai: {
      title: 'Artificial Intelligence & Neural Models',
      subtitle: 'Gemini Models & Semantic Vector Embeddings',
      description:
        'Smart Library integrates cutting-edge generative AI and vector embedding pipelines to interpret complex scholarly queries, extract chapter summaries, and formulate hyper-relevant reading roadmaps.',
      highlights: [
        'Natural language semantic search mapping conceptual ideas to precise paragraphs',
        'Gemini-driven book takeaways, executive summaries, and study guides',
        'Dynamic affinity matrices recommending cross-disciplinary literature',
        'Neural text-to-speech (TTS) synthesis for hands-free audio listening'
      ],
      icon: Brain,
      tag: 'Gemini AI'
    },
    cloud: {
      title: 'Cloud Architecture & Global Sync',
      subtitle: 'High-Availability Serverless & Edge Distribution',
      description:
        'Built on a distributed cloud topology ensuring sub-50ms query response times, instantaneous reading state replication across devices, and 99.99% uptime for global academic institutions.',
      highlights: [
        'Real-time multi-device bookmarking and annotation synchronization',
        'Low-latency edge caching for lightning-fast digital asset delivery',
        'Encrypted user profiles and GDPR/FERPA compliant reading privacy',
        'Automated daily backup pipelines and multi-region failover resilience'
      ],
      icon: Cloud,
      tag: 'Cloud Native'
    },
    search: {
      title: 'Smart Search & Discovery Engine',
      subtitle: 'Hybrid Lexical & Vector Search with Instant Filtering',
      description:
        'Our custom search engine combines inverted-index lexical retrieval with high-dimensional dense vector embeddings, delivering accurate results even for conversational and misspelled queries.',
      highlights: [
        'Sub-millisecond query execution with instant typeahead suggestions',
        'Multi-facet filtering across subjects, authors, languages, and publication years',
        'DOI and ISBN cross-referencing with global academic repository federations',
        'Contextual snippet extraction highlighting search intent in full books'
      ],
      icon: Search,
      tag: 'Vector Search'
    },
    library: {
      title: 'Digital Library & Reader Engine',
      subtitle: 'Accessible, Accessible & Distraction-Free Reading Tech',
      description:
        'A distraction-free web reader engineered from the ground up for maximum accessibility, cognitive flow, and custom typography for extended reading sessions.',
      highlights: [
        'Responsive EPUB and PDF dynamic layout rendering engine',
        'Dyslexia-friendly OpenDyslexic font support and customizable kerning',
        'Sepia, Solarized, High-Contrast Light, and Pure Dark reading palettes',
        'Integrated dictionary lookups, margin annotations, and citation generator'
      ],
      icon: BookOpen,
      tag: 'Reader Engine'
    }
  };

  return (
    <div className="space-y-16 py-8" id="about-smart-library-section">
      
      {/* 1. SECTION HEADER: ABOUT SMART LIBRARY & INTRODUCTION */}
      <div className="bg-white border-2 border-black rounded-3xl p-8 sm:p-12 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider shadow-xs">
            <BookOpen className="w-4 h-4 text-black" />
            Platform Introduction
          </div>
          <span className="text-xs font-mono font-bold text-neutral-600">
            About Smart Library • Version 3.4
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-3xl sm:text-5xl font-black text-black tracking-tight leading-tight">
              Reimagining the Modern Digital Reading Experience
            </h2>
            <p className="text-sm sm:text-base text-neutral-800 font-medium leading-relaxed">
              <strong>Smart Library</strong> is an advanced, AI-powered academic and digital literature portal designed to make knowledge discovery frictionless, personalized, and engaging. By pairing comprehensive digital collections with intelligent cognitive search, automated habit analytics, and a distraction-free reader, we empower students, educators, and avid readers across the globe to learn faster and read deeper.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('library')}
                className="px-5 py-3 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm border-2 border-black transition-all flex items-center gap-2 shadow-sm"
                id="about-explore-catalog-btn"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Catalog</span>
              </button>

              <button
                onClick={onOpenAISearch}
                className="px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-black font-black text-xs sm:text-sm border-2 border-black transition-all flex items-center gap-2 shadow-xs"
                id="about-ai-search-btn"
              >
                <Sparkles className="w-4 h-4 text-black" />
                <span>Try AI Search</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-black bg-slate-50 space-y-3 text-center">
            <div className="w-20 h-20 rounded-2xl bg-white border-2 border-black p-3 shadow-md flex items-center justify-center overflow-hidden">
              <img src={logoImg} alt="Smart Library" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="text-lg font-black text-black">Smart Library</h3>
              <p className="text-xs font-bold text-neutral-600">Universal Digital Knowledge Portal</p>
            </div>
            <div className="w-full pt-2 border-t-2 border-black/10 flex items-center justify-around text-xs font-bold text-black">
              <span>⚡ AI-Assisted</span>
              <span>•</span>
              <span>🔒 100% Free</span>
              <span>•</span>
              <span>🌐 Open Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. VISION, MISSION & OBJECTIVES TRIAD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Vision */}
        <div className="p-7 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">Our Aspiration</span>
              <h3 className="text-2xl font-black text-black">Our Vision</h3>
            </div>
            <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed">
              To democratize world-class literature, scientific breakthroughs, and academic research through cutting-edge artificial intelligence, universal open access, and intuitive digital reading technologies.
            </p>
          </div>
          <div className="pt-4 border-t-2 border-black/10 flex items-center gap-2 text-xs font-black text-black">
            <CheckCircle2 className="w-4 h-4 text-black" />
            <span>Universal Knowledge for Everyone</span>
          </div>
        </div>

        {/* Mission */}
        <div className="p-7 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-xs">
              <Target className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">Our Purpose</span>
              <h3 className="text-2xl font-black text-black">Our Mission</h3>
            </div>
            <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed">
              To empower learners, educators, and researchers worldwide by providing an intuitive, hyper-personalized, and distraction-free digital ecosystem for lifelong reading and intellectual discovery.
            </p>
          </div>
          <div className="pt-4 border-t-2 border-black/10 flex items-center gap-2 text-xs font-black text-black">
            <CheckCircle2 className="w-4 h-4 text-black" />
            <span>Empowering Lifelong Readers</span>
          </div>
        </div>

        {/* Objectives */}
        <div className="p-7 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shadow-xs">
              <Compass className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">Strategic Goals</span>
              <h3 className="text-2xl font-black text-black">Our Objectives</h3>
            </div>
            <ul className="space-y-2 text-xs text-neutral-800 font-semibold">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-black mt-1.5 shrink-0" />
                <span>Accelerate scholastic literacy & open-access research discovery</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-black mt-1.5 shrink-0" />
                <span>Eliminate learning friction via distraction-free reading modes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-black mt-1.5 shrink-0" />
                <span>Cultivate daily reading habits through goal pacing and telemetry</span>
              </li>
            </ul>
          </div>
          <div className="pt-4 border-t-2 border-black/10 flex items-center gap-2 text-xs font-black text-black">
            <CheckCircle2 className="w-4 h-4 text-black" />
            <span>Measured Impact & Quality</span>
          </div>
        </div>
      </div>

      {/* 3. PLATFORM STATISTICS */}
      <div className="space-y-6" id="about-platform-statistics">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-black uppercase tracking-wider">
              <LineChart className="w-4 h-4 text-black" />
              Verified Metrics
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-black tracking-tight mt-1">
              Platform Statistics
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium mt-1">
              Real-time platform reach across books, academic users, authors, and digital resources.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STATS.map((stat, idx) => {
            const IconComp = stat.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(stat.route)}
                className="p-6 rounded-3xl bg-white border-2 border-black hover:bg-slate-50 transition-all shadow-sm flex flex-col justify-between space-y-4 cursor-pointer group"
                id={`about-stat-card-${idx}`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border border-black bg-white text-black">
                    Live Data
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-3xl sm:text-4xl font-black text-black font-mono">
                    {stat.value}
                  </div>
                  <h4 className="text-sm font-black text-black group-hover:underline">
                    {stat.label}
                  </h4>
                  <p className="text-xs text-neutral-600 font-medium">
                    {stat.subtext}
                  </p>
                </div>

                <div className="pt-2 border-t border-black/10 flex items-center justify-between text-xs font-black text-black">
                  <span>Explore Section</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. WHY SMART LIBRARY? (5 CORE PILLARS) */}
      <div className="space-y-6" id="why-smart-library-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-black pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-black uppercase tracking-wider">
              <Award className="w-4 h-4 text-black" />
              Core Advantages
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-black tracking-tight mt-1">
              Why Smart Library?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium mt-1">
              Engineered with advanced cognitive tools to transform how you absorb and retain written wisdom.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHY_SMART_LIBRARY.map(item => {
            const IconComp = item.icon;
            return (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
                id={`why-sl-card-${item.id}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full border border-black bg-white text-black">
                      {item.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-black text-black">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-black/10 flex items-center gap-2 text-xs font-black text-black">
                  <CheckCircle2 className="w-4 h-4 text-black shrink-0" />
                  <span>Built-in & Available to All Readers</span>
                </div>
              </div>
            );
          })}

          {/* Quick Action Card inside the 6-grid */}
          <div className="p-6 rounded-3xl bg-black text-white border-2 border-black shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">
                Ready to Experience Next-Gen Reading?
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 font-medium leading-relaxed">
                Join thousands of students and lifelong learners enjoying a streamlined, intelligent reading environment.
              </p>
            </div>

            <button
              onClick={() => navigate('register')}
              className="w-full py-3 px-4 rounded-xl bg-white text-black hover:bg-neutral-200 font-black text-xs transition-colors flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. TECHNOLOGY SECTION (AI, CLOUD, SMART SEARCH, DIGITAL LIBRARY) */}
      <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-10 space-y-8 shadow-sm" id="about-technology-section">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-black uppercase tracking-wider">
              <Cpu className="w-4 h-4 text-black" />
              Under The Hood
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-black tracking-tight mt-1">
              Technology & Architecture
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium mt-1">
              Discover how AI, cloud distributed infrastructure, and advanced indexing power Smart Library.
            </p>
          </div>

          {/* Technology Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'ai', label: 'AI Engine', icon: Brain },
              { key: 'cloud', label: 'Cloud Technology', icon: Cloud },
              { key: 'search', label: 'Smart Search', icon: Search },
              { key: 'library', label: 'Digital Library', icon: BookOpen }
            ].map(tab => {
              const TabIcon = tab.icon;
              const isSelected = activeTechTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTechTab(tab.key as any)}
                  className={`px-3.5 py-2 rounded-xl border-2 border-black text-xs font-black flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? 'bg-black text-white shadow-xs'
                      : 'bg-white hover:bg-slate-100 text-black'
                  }`}
                  id={`tech-tab-${tab.key}`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Tech Tab Content */}
        {(() => {
          const currentTech = TECH_DETAILS[activeTechTab];
          const IconComponent = currentTech.icon;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-black bg-slate-100 text-xs font-black text-black">
                  <IconComponent className="w-3.5 h-3.5" />
                  <span>{currentTech.tag}</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-black text-black">
                    {currentTech.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-neutral-600">
                    {currentTech.subtitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed">
                  {currentTech.description}
                </p>

                <div className="pt-2 space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black">
                    Core Technical Capabilities
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentTech.highlights.map((h, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl border-2 border-black bg-slate-50 text-xs text-neutral-900 font-semibold flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-black shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Architectural Summary Card */}
              <div className="lg:col-span-5 p-6 rounded-2xl border-2 border-black bg-slate-50 space-y-4">
                <h4 className="font-black text-sm text-black flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-black" />
                  Engine Specifications
                </h4>

                <div className="space-y-2 text-xs font-bold text-black">
                  <div className="p-3 rounded-xl bg-white border border-black flex items-center justify-between">
                    <span className="text-neutral-600">Query Latency:</span>
                    <span className="font-mono">&lt; 45ms P99</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black flex items-center justify-between">
                    <span className="text-neutral-600">Availability SLA:</span>
                    <span className="font-mono">99.99% Global Uptime</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black flex items-center justify-between">
                    <span className="text-neutral-600">Full-Text OCR Index:</span>
                    <span className="font-mono">100% Vectorized</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-black flex items-center justify-between">
                    <span className="text-neutral-600">Privacy & Security:</span>
                    <span className="font-mono">Zero Third-Party Ads</span>
                  </div>
                </div>

                <button
                  onClick={onOpenAISearch}
                  className="w-full py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-neutral-800 font-black text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Test {currentTech.tag} in Live Search</span>
                </button>
              </div>
            </div>
          );
        })()}
      </div>

    </div>
  );
};
