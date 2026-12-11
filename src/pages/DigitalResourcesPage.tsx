import React, { useState, useMemo } from 'react';
import { MOCK_DIGITAL_RESOURCES } from '../data/mockDigitalResources';
import { DigitalResource, DigitalResourceType } from '../types';
import { useLibrary } from '../context/LibraryContext';
import { useReader } from '../context/ReaderContext';
import { useNotification } from '../context/NotificationContext';
import {
  BookOpen,
  FileText,
  Search,
  Filter,
  SlidersHorizontal,
  Download,
  Bookmark,
  Check,
  Calendar,
  Globe,
  User,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Layers,
  Star,
  Eye,
  X,
  Copy,
  CheckCircle2,
  FolderOpen,
  Share2,
  BookMarked,
  RotateCcw,
  BadgeCheck,
  FileCode,
  Compass
} from 'lucide-react';

interface DigitalResourcesPageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

const RESOURCE_CATEGORIES: { type: DigitalResourceType; label: string; icon: any; count: number; desc: string }[] = [
  {
    type: 'E-Books',
    label: 'E-Books',
    icon: BookOpen,
    count: 3,
    desc: 'Comprehensive academic textbooks and reference volumes'
  },
  {
    type: 'Research Papers',
    label: 'Research Papers',
    icon: FileText,
    count: 3,
    desc: 'Peer-reviewed preprints and original empirical investigations'
  },
  {
    type: 'Journals',
    label: 'Journals',
    icon: Layers,
    count: 3,
    desc: 'Periodical scientific publications and society proceedings'
  },
  {
    type: 'Articles',
    label: 'Articles',
    icon: Compass,
    count: 3,
    desc: 'In-depth analytical essays, reviews, and editorial commentaries'
  },
  {
    type: 'Study Materials',
    label: 'Study Materials',
    icon: GraduationCap,
    count: 3,
    desc: 'Problem sets, syllabi, lab guides, and review compendiums'
  },
  {
    type: 'Educational Resources',
    label: 'Educational Resources',
    icon: Sparkles,
    count: 3,
    desc: 'Interactive toolkits, digitized primary sources, and lesson plans'
  }
];

const SUBJECTS = [
  'All Subjects',
  'Computer Science & AI',
  'Physics & Quantum',
  'Biology & Life Sciences',
  'Economics & Finance',
  'Cognitive Psychology',
  'World History',
  'Education & Pedagogy'
];

const LANGUAGES = [
  'All Languages',
  'English',
  'Spanish',
  'German',
  'French',
  'Mandarin',
  'Japanese'
];

const DATE_OPTIONS = [
  { label: 'All Dates', value: 'all' },
  { label: '2026 (Latest)', value: '2026' },
  { label: '2025', value: '2025' },
  { label: '2024', value: '2024' },
  { label: '2023 & Prior', value: 'prior' }
];

export const DigitalResourcesPage: React.FC<DigitalResourcesPageProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const { books, addToLibrary, myLibrary } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All Subjects');
  const [selectedAuthor, setSelectedAuthor] = useState<string>('All Authors');
  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All Languages');
  const [savedResourceIds, setSavedResourceIds] = useState<string[]>([]);

  // Preview Modal State
  const [previewResource, setPreviewResource] = useState<DigitalResource | null>(null);
  const [copiedCitation, setCopiedCitation] = useState<boolean>(false);

  // Extract unique authors
  const uniqueAuthors = useMemo(() => {
    const authors = Array.from(new Set(MOCK_DIGITAL_RESOURCES.map(r => r.author)));
    return ['All Authors', ...authors];
  }, []);

  // Filtered Resources calculation
  const filteredResources = useMemo(() => {
    return MOCK_DIGITAL_RESOURCES.filter(resource => {
      // 1. Search query matching title, author, abstract, or DOI
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = resource.title.toLowerCase().includes(q);
        const matchesAuthor = resource.author.toLowerCase().includes(q);
        const matchesAbstract = resource.abstract.toLowerCase().includes(q);
        const matchesSubject = resource.subject.toLowerCase().includes(q);
        const matchesDoi = resource.doi?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesAuthor && !matchesAbstract && !matchesSubject && !matchesDoi) {
          return false;
        }
      }

      // 2. Resource Type / Category
      if (selectedCategory !== 'All' && resource.resourceType !== selectedCategory) {
        return false;
      }

      // 3. Subject
      if (selectedSubject !== 'All Subjects' && resource.subject !== selectedSubject) {
        return false;
      }

      // 4. Author
      if (selectedAuthor !== 'All Authors' && resource.author !== selectedAuthor) {
        return false;
      }

      // 5. Date
      if (selectedDate !== 'all') {
        if (selectedDate === 'prior') {
          if (resource.publishedYear > 2023) return false;
        } else {
          if (String(resource.publishedYear) !== selectedDate) return false;
        }
      }

      // 6. Language
      if (selectedLanguage !== 'All Languages' && resource.language !== selectedLanguage) {
        return false;
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedSubject, selectedAuthor, selectedDate, selectedLanguage]);

  // Reset Filters Handler
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSubject('All Subjects');
    setSelectedAuthor('All Authors');
    setSelectedDate('all');
    setSelectedLanguage('All Languages');
    showToast('Filters Reset', 'All resource search criteria have been cleared.', 'info');
  };

  // Save / Bookmark Resource Handler
  const handleToggleSave = (resource: DigitalResource) => {
    if (savedResourceIds.includes(resource.id)) {
      setSavedResourceIds(prev => prev.filter(id => id !== resource.id));
      showToast('Bookmark Removed', `"${resource.title}" removed from your bookmarks.`, 'info');
    } else {
      setSavedResourceIds(prev => [...prev, resource.id]);
      // If linked to a book, also add to library
      if (resource.bookIdLink) {
        addToLibrary(resource.bookIdLink, 'want_to_read');
      }
      showToast('Resource Saved', `"${resource.title}" added to your saved digital assets.`, 'success');
    }
  };

  // View Resource Handler
  const handleViewResource = (resource: DigitalResource) => {
    if (resource.bookIdLink) {
      const book = books.find(b => b.id === resource.bookIdLink);
      if (book) {
        openReader(book);
        return;
      }
    }
    // For non-linked resources, open the preview / reader viewer
    setPreviewResource(resource);
  };

  // Copy Citation string
  const handleCopyCitation = (resource: DigitalResource) => {
    const citation = `${resource.author} (${resource.publishedYear}). "${resource.title}." ${resource.authorAffiliation || 'Smart Library Digital Archives'}. DOI: ${resource.doi || '10.1000/182'}`;
    navigator.clipboard.writeText(citation);
    setCopiedCitation(true);
    showToast('Citation Copied', 'APA style citation copied to clipboard.', 'success');
    setTimeout(() => setCopiedCitation(false), 3000);
  };

  const activeFiltersCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedSubject !== 'All Subjects' ? 1 : 0) +
    (selectedAuthor !== 'All Authors' ? 1 : 0) +
    (selectedDate !== 'all' ? 1 : 0) +
    (selectedLanguage !== 'All Languages' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-10 bg-white text-black">
      
      {/* 1. HERO HEADER */}
      <section className="bg-white border-2 border-black rounded-3xl p-8 sm:p-12 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider shadow-xs">
          <BookOpen className="w-4 h-4 text-black" />
          Academic Vault & Open Research Portal
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black text-black tracking-tight leading-tight">
              Digital Resources Repository
            </h1>
            <p className="text-sm sm:text-base text-neutral-800 font-medium leading-relaxed">
              Explore peer-reviewed research papers, e-books, periodical journals, scholarly articles, study compendiums, and open educational toolkits curated across multiple disciplines.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenAISearch}
              className="px-5 py-3 bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm rounded-xl border-2 border-black flex items-center gap-2 transition-all shadow-sm"
              id="ai-search-resources-btn"
            >
              <Sparkles className="w-4 h-4" />
              AI Resource Assistant
            </button>
          </div>
        </div>
      </section>

      {/* 2. RESOURCE CATEGORIES QUICK SELECT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-black flex items-center gap-2">
            <Layers className="w-5 h-5 text-black" />
            Resource Categories
          </h2>
          <span className="text-xs font-bold text-neutral-600">
            6 Specialized Collections
          </span>
        </div>

        {/* Category Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {RESOURCE_CATEGORIES.map(cat => {
            const IconComponent = cat.icon;
            const isSelected = selectedCategory === cat.type;

            return (
              <button
                key={cat.type}
                onClick={() => setSelectedCategory(isSelected ? 'All' : cat.type)}
                className={`p-4 rounded-2xl border-2 border-black text-left flex flex-col justify-between space-y-3 transition-all shadow-xs group ${
                  isSelected
                    ? 'bg-black text-white'
                    : 'bg-white hover:bg-slate-100 text-black'
                }`}
                id={`cat-filter-btn-${cat.type.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-xl border border-black ${isSelected ? 'bg-white text-black' : 'bg-slate-100 text-black'}`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <span className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-full border ${isSelected ? 'border-white bg-black text-white' : 'border-black bg-white text-black'}`}>
                    {cat.count}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-xs sm:text-sm line-clamp-1">
                    {cat.label}
                  </h3>
                  <p className={`text-[10px] line-clamp-2 mt-0.5 ${isSelected ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    {cat.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. SEARCH & FILTER CONTROLS */}
      <section className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h2 className="text-xl font-black text-black flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-black" />
              Search & Filter Resources
            </h2>
            <p className="text-xs text-neutral-600 font-semibold mt-0.5">
              Refine results by resource format, discipline, authorship, publication timeframe, and language.
            </p>
          </div>

          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="px-3.5 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center gap-1.5 transition-colors self-start md:self-auto"
              id="reset-all-filters-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters ({activeFiltersCount})
            </button>
          )}
        </div>

        {/* 3.1 Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources by title, keywords, authors, DOI, or abstract content..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-black bg-white text-black placeholder-neutral-500 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
            id="resource-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 3.2 Five Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          
          {/* 1. Resource Type */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
              <FolderOpen className="w-3 h-3 text-black" />
              Resource Type
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
              id="filter-resource-type-select"
            >
              <option value="All">All Resource Types</option>
              {RESOURCE_CATEGORIES.map(c => (
                <option key={c.type} value={c.type}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* 2. Subject */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
              <Layers className="w-3 h-3 text-black" />
              Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
              id="filter-subject-select"
            >
              {SUBJECTS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* 3. Author */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
              <User className="w-3 h-3 text-black" />
              Author / Faculty
            </label>
            <select
              value={selectedAuthor}
              onChange={(e) => setSelectedAuthor(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
              id="filter-author-select"
            >
              {uniqueAuthors.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* 4. Date */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
              <Calendar className="w-3 h-3 text-black" />
              Published Date
            </label>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
              id="filter-date-select"
            >
              {DATE_OPTIONS.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>

          {/* 5. Language */}
          <div className="space-y-1">
            <label className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
              <Globe className="w-3 h-3 text-black" />
              Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-1 focus:ring-black cursor-pointer"
              id="filter-language-select"
            >
              {LANGUAGES.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 4. RESOURCE CARDS GRID */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-black">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-black">
              Showing Resources ({filteredResources.length})
            </h2>
            {selectedCategory !== 'All' && (
              <span className="px-3 py-1 rounded-full bg-black text-white text-xs font-black">
                {selectedCategory}
              </span>
            )}
          </div>
          <span className="text-xs text-neutral-600 font-bold">
            Updated Daily with Peer-Reviewed Submissions
          </span>
        </div>

        {filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map(resource => {
              const isSaved = savedResourceIds.includes(resource.id);

              return (
                <div
                  key={resource.id}
                  className="bg-white border-2 border-black rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  id={`resource-card-${resource.id}`}
                >
                  <div className="space-y-4">
                    
                    {/* Thumbnail & Badges */}
                    <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border-2 border-black bg-white shadow-xs">
                      <img
                        src={resource.thumbnail}
                        alt={resource.title}
                        onClick={() => setPreviewResource(resource)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      />

                      {/* Resource Type Pill */}
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full bg-black text-white text-[11px] font-black border border-white shadow">
                          {resource.resourceType}
                        </span>
                      </div>

                      {/* Format Badge */}
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 py-1 rounded-lg bg-black text-white text-xs font-mono font-black border-2 border-white shadow-md">
                          {resource.format}
                        </span>
                      </div>

                      {/* Language Pill */}
                      <div className="absolute bottom-3 left-3">
                        <span className="px-2.5 py-1 rounded-lg bg-white text-black text-xs font-black border-2 border-black flex items-center gap-1 shadow-md">
                          <Globe className="w-3 h-3" />
                          {resource.language}
                        </span>
                      </div>
                    </div>

                    {/* Title & Author */}
                    <div className="space-y-1.5">
                      <h3
                        onClick={() => setPreviewResource(resource)}
                        className="font-black text-lg text-black hover:underline cursor-pointer line-clamp-2 leading-snug"
                      >
                        {resource.title}
                      </h3>

                      <p className="text-xs font-black text-black flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-black shrink-0" />
                        <span className="line-clamp-1">{resource.author}</span>
                      </p>

                      {resource.authorAffiliation && (
                        <p className="text-xs text-black/80 font-bold line-clamp-1">
                          {resource.authorAffiliation}
                        </p>
                      )}
                    </div>

                    {/* Metadata Badges: Published Date & Subject */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-lg bg-slate-100 border-2 border-black text-black shadow-2xs">
                        <Calendar className="w-3 h-3" />
                        {resource.publishedDate}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-lg bg-slate-100 border-2 border-black text-black shadow-2xs">
                        <Layers className="w-3 h-3" />
                        {resource.subject}
                      </span>
                    </div>

                    {/* Abstract Excerpt */}
                    <p className="text-xs text-black font-medium line-clamp-3 leading-relaxed">
                      {resource.abstract}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t-2 border-black/10 flex items-center justify-between gap-2">
                    
                    {/* Preview Button */}
                    <button
                      onClick={() => setPreviewResource(resource)}
                      className="flex-1 py-2.5 px-3 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      id={`preview-btn-${resource.id}`}
                    >
                      <Eye className="w-3.5 h-3.5 text-black" />
                      <span>Preview</span>
                    </button>

                    {/* View Resource Button */}
                    <button
                      onClick={() => handleViewResource(resource)}
                      className="flex-1 py-2.5 px-3 rounded-xl border-2 border-black bg-black hover:bg-neutral-800 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      id={`view-resource-btn-${resource.id}`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-white" />
                      <span>View Resource</span>
                    </button>

                    {/* Bookmark Quick Toggle */}
                    <button
                      onClick={() => handleToggleSave(resource)}
                      className={`p-2.5 rounded-xl border-2 border-black transition-all ${
                        isSaved
                          ? 'bg-black text-white'
                          : 'bg-white hover:bg-slate-100 text-black'
                      }`}
                      title={isSaved ? 'Saved in library' : 'Save bookmark'}
                      id={`save-bookmark-btn-${resource.id}`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center border-2 border-black rounded-3xl bg-white space-y-4">
            <FolderOpen className="w-12 h-12 text-black mx-auto" />
            <h3 className="text-lg font-black text-black">No Resources Match Your Filter Criteria</h3>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto font-medium">
              Try adjusting your search query, switching resource categories, or clearing discipline filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-5 py-2.5 bg-black text-white font-black text-xs rounded-xl border-2 border-black hover:bg-neutral-800 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>

      {/* 5. INTERACTIVE RESOURCE PREVIEW MODAL */}
      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border-2 border-black rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-black">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-black text-white text-[11px] font-black">
                    {previewResource.resourceType}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg border border-black font-mono text-[10px] font-black">
                    {previewResource.format}
                  </span>
                  {previewResource.isPeerReviewed && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-black text-[10px] font-black flex items-center gap-1">
                      <BadgeCheck className="w-3 h-3 text-black" />
                      Peer Reviewed
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-black leading-snug">
                  {previewResource.title}
                </h3>
                <p className="text-xs sm:text-sm font-bold text-neutral-700">
                  By {previewResource.author} • {previewResource.authorAffiliation}
                </p>
              </div>

              <button
                onClick={() => setPreviewResource(null)}
                className="p-2 rounded-xl border-2 border-black hover:bg-slate-100 text-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Thumbnail + Core Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1 aspect-[4/3] rounded-xl overflow-hidden border-2 border-black bg-white">
                <img
                  src={previewResource.thumbnail}
                  alt={previewResource.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-2 grid grid-cols-2 gap-2 text-xs font-bold">
                <div className="p-2.5 rounded-xl border-2 border-black bg-slate-50 space-y-0.5">
                  <span className="text-[10px] text-neutral-500 uppercase font-black">Subject</span>
                  <p className="font-black text-black line-clamp-1">{previewResource.subject}</p>
                </div>

                <div className="p-2.5 rounded-xl border-2 border-black bg-slate-50 space-y-0.5">
                  <span className="text-[10px] text-neutral-500 uppercase font-black">Published</span>
                  <p className="font-black text-black">{previewResource.publishedDate}</p>
                </div>

                <div className="p-2.5 rounded-xl border-2 border-black bg-slate-50 space-y-0.5">
                  <span className="text-[10px] text-neutral-500 uppercase font-black">Language</span>
                  <p className="font-black text-black">{previewResource.language}</p>
                </div>

                <div className="p-2.5 rounded-xl border-2 border-black bg-slate-50 space-y-0.5">
                  <span className="text-[10px] text-neutral-500 uppercase font-black">Downloads</span>
                  <p className="font-black text-black font-mono">{previewResource.downloadsCount.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Abstract */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-black" />
                Executive Abstract & Summary
              </h4>
              <p className="text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed p-4 rounded-2xl border-2 border-black bg-slate-50">
                {previewResource.abstract}
              </p>
            </div>

            {/* Key Takeaways */}
            {previewResource.keyTakeaways && previewResource.keyTakeaways.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-black" />
                  Key Academic Takeaways
                </h4>
                <ul className="space-y-1.5">
                  {previewResource.keyTakeaways.map((takeaway, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-neutral-800 font-semibold flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-black shrink-0 mt-0.5" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* DOI & Citation Copy */}
            {previewResource.doi && (
              <div className="p-3 rounded-2xl border-2 border-black bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-black text-black">DOI:</span>
                  <span className="text-neutral-700 truncate">{previewResource.doi}</span>
                </div>

                <button
                  onClick={() => handleCopyCitation(previewResource)}
                  className="px-3 py-1.5 rounded-xl border border-black bg-slate-100 hover:bg-black hover:text-white font-sans font-black text-[11px] flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedCitation ? 'Copied!' : 'Copy Citation'}</span>
                </button>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="pt-4 border-t-2 border-black flex items-center justify-between gap-3">
              <button
                onClick={() => handleToggleSave(previewResource)}
                className={`py-3 px-4 rounded-xl border-2 border-black font-black text-xs flex items-center gap-1.5 transition-colors ${
                  savedResourceIds.includes(previewResource.id)
                    ? 'bg-black text-white'
                    : 'bg-white hover:bg-slate-100 text-black'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{savedResourceIds.includes(previewResource.id) ? 'Saved in Vault' : 'Save to Vault'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-3 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs"
                >
                  Close Preview
                </button>

                <button
                  onClick={() => {
                    const res = previewResource;
                    setPreviewResource(null);
                    handleViewResource(res);
                  }}
                  className="px-5 py-3 rounded-xl border-2 border-black bg-black hover:bg-neutral-800 text-white font-black text-xs flex items-center gap-2 shadow-sm"
                >
                  <BookOpen className="w-4 h-4 text-white" />
                  <span>Open Full Resource</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
