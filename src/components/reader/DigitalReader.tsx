import React, { useState, useEffect, useRef } from 'react';
import { useReader, ReaderTheme, ReaderFont } from '../../context/ReaderContext';
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Settings,
  Bookmark as BookmarkIcon,
  Highlighter,
  Search,
  List,
  Volume2,
  VolumeX,
  Clock,
  Zap,
  Check,
  Maximize2,
  Minimize2,
  Plus,
  Trash2,
  Share2,
  Columns,
  Square,
  Sparkles,
  Download,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotification } from '../../context/NotificationContext';
import { useTaskGoal } from '../../context/TaskGoalContext';

export const DigitalReader: React.FC = () => {
  const {
    activeBook,
    isOpen,
    currentPage,
    totalPages,
    theme,
    font,
    fontSize,
    lineHeight,
    marginWidth,
    isTwoPageMode,
    isSpeechActive,
    isSpeechPaused,
    activeSpeechSentenceIndex,
    speechRate,
    selectedVoiceName,
    availableVoices,
    timeSpentSeconds,
    currentWpm,
    closeReader,
    goToPage,
    nextPage,
    prevPage,
    setTotalPages,
    setTheme,
    setFont,
    setFontSize,
    setLineHeight,
    setMarginWidth,
    setIsTwoPageMode,
    toggleSpeech,
    speakText,
    speakSentences,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    setSpeechRate,
    setSelectedVoiceName,
    addBookmark,
    removeBookmark,
    addHighlight,
    removeHighlight,
    activeBookmarks,
    activeHighlights,
    currentChapterTitle
  } = useReader();

  const { showToast } = useNotification();
  const { logReadingSession } = useTaskGoal();

  const [activeTab, setActiveTab] = useState<'none' | 'toc' | 'settings' | 'bookmarks' | 'highlights' | 'search' | 'ai'>('none');
  const [aiMode, setAiMode] = useState<'summarize' | 'explain' | 'quiz' | 'flashcards'>('summarize');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEngine, setAiEngine] = useState<string | null>(null);
  const [aiPayload, setAiPayload] = useState<any>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [flippedCard, setFlippedCard] = useState<Record<number, boolean>>({});
  const [showPdfView, setShowPdfView] = useState(false);
  const [bookPages, setBookPages] = useState<{ pageNumber: number; title: string; text: string }[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [isNativePdfBook, setIsNativePdfBook] = useState(false);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const activeSentenceElRef = useRef<HTMLSpanElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [selectedColor, setSelectedColor] = useState<'yellow' | 'green' | 'blue' | 'pink' | 'purple'>('yellow');
  const [highlightNote, setHighlightNote] = useState('');
  const [showHighlightModal, setShowHighlightModal] = useState(false);
  const [newBookmarkNote, setNewBookmarkNote] = useState('');
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);

  // Load full paginated book text whenever reader opens a book
  useEffect(() => {
    if (!isOpen || !activeBook?.id) return;
    let cancelled = false;
    setPagesLoading(true);
    setShowPdfView(false);
    setBookPages([]);
    fetch(`/api/books/${encodeURIComponent(activeBook.id)}/full-pages`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.pages) || data.pages.length === 0) return;
        setBookPages(data.pages);
        setIsNativePdfBook(Boolean(data.isNativePdf));
        setTotalPages(data.pages.length);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setPagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeBook?.id]);

  // Smoothly scroll the currently spoken sentence into view
  useEffect(() => {
    if (isSpeechActive && activeSpeechSentenceIndex >= 0 && activeSentenceElRef.current) {
      activeSentenceElRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isSpeechActive, activeSpeechSentenceIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setFlipDirection(1);
        stopSpeech();
        nextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setFlipDirection(-1);
        stopSpeech();
        prevPage();
      } else if (e.key === 'Escape') {
        if (activeTab !== 'none') {
          setActiveTab('none');
        } else {
          closeReader();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeTab, nextPage, prevPage, closeReader, stopSpeech]);

  // Sync reading session log on unmount / close
  const initialTimeRef = useRef(timeSpentSeconds);
  useEffect(() => {
    return () => {
      const elapsed = timeSpentSeconds - initialTimeRef.current;
      if (elapsed > 30) {
        logReadingSession(Math.round(elapsed / 60), 2);
      }
    };
  }, [timeSpentSeconds, logReadingSession]);

  if (!isOpen || !activeBook) return null;

  const activeChapter =
    activeBook.chapters?.find((c, i) => {
      const next = activeBook.chapters?.[i + 1];
      return currentPage >= c.pageNumber && (!next || currentPage < next.pageNumber);
    }) || activeBook.chapters?.[0];

  const handleRunAiAssist = async (mode: 'summarize' | 'explain' | 'quiz' | 'flashcards') => {
    setAiMode(mode);
    setAiLoading(true);
    setQuizAnswers({});
    setFlippedCard({});
    try {
      const res = await fetch('/api/ai/reader-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: activeBook.title,
          chapterTitle: activePageTitle || activeChapter?.title || currentChapterTitle,
          content: activePageText || activeChapter?.content || activeBook.description,
          mode,
        }),
      });
      const json = await res.json();
      setAiEngine(json.mode || 'local-study-engine');
      setAiPayload(json.data || null);
    } catch {
      showToast('AI Assistant', 'Could not reach study assistant service.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  // Formatting Theme Styles
  const getThemeClass = (t: ReaderTheme) => {
    switch (t) {
      case 'sepia':
        return 'bg-[#f6efe2] text-[#4a3b32] border-[#e8dec8]';
      case 'dark':
        return 'bg-slate-900 text-slate-100 border-slate-800';
      case 'slate':
        return 'bg-[#1a2332] text-slate-200 border-[#2b394f]';
      case 'oled':
        return 'bg-black text-slate-100 border-neutral-900';
      default:
        return 'bg-white text-slate-900 border-slate-200';
    }
  };

  const getFontFamily = (f: ReaderFont) => {
    switch (f) {
      case 'serif':
        return 'font-serif';
      case 'mono':
        return 'font-mono';
      case 'opendyslexic':
        return 'font-sans tracking-wide';
      default:
        return 'font-sans';
    }
  };

  // Find active chapter or paginated page text
  const currentChapter = activeBook.chapters?.find(c => currentPage >= c.pageNumber) || activeBook.chapters?.[0];
  const currentPaginatedPage = bookPages[currentPage - 1];
  const activePageTitle =
    currentPaginatedPage?.title || currentChapter?.title || `Page ${currentPage}`;
  const activePageText =
    currentPaginatedPage?.text ||
    currentChapter?.content ||
    `${activeBook.excerpt || activeBook.description || ''}\n\nPage ${currentPage} of ${activeBook.title}.`;

  // Split active page into paragraphs & numbered sentences for live animated TTS highlighting
  const paragraphItems: { sentences: { text: string; flatIdx: number }[] }[] = [];
  let flatSentenceCounter = 0;
  for (const para of activePageText.split(/\n{2,}/)) {
    const cleanPara = para.trim();
    if (!cleanPara) continue;
    const rawSentences = cleanPara.match(/[^.!?]+[.!?]*/g) || [cleanPara];
    const items = rawSentences
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => ({ text: s, flatIdx: flatSentenceCounter++ }));
    if (items.length > 0) {
      paragraphItems.push({ sentences: items });
    }
  }
  const pageSentences = paragraphItems.flatMap(p => p.sentences.map(s => s.text));

  const handleFlipPrev = () => {
    if (currentPage <= 1) return;
    setFlipDirection(-1);
    stopSpeech();
    prevPage();
  };

  const handleFlipNext = () => {
    if (currentPage >= totalPages) return;
    setFlipDirection(1);
    stopSpeech();
    nextPage();
  };

  const handleTogglePageSpeech = () => {
    if (isSpeechActive) {
      stopSpeech();
      return;
    }
    if (pageSentences.length > 0) {
      speakSentences(pageSentences, () => {
        if (currentPage < totalPages) {
          setFlipDirection(1);
          nextPage();
        }
      });
    } else {
      toggleSpeech();
    }
  };

  // Reading time formatter
  const formatReadingTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Remaining chapter minutes estimation
  const estRemainingMins = Math.max(1, Math.round(((totalPages - currentPage) * 280) / currentWpm));

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 3) {
      setSelectedText(selection.toString().trim());
      setShowHighlightModal(true);
    }
  };

  const handleSaveHighlight = () => {
    if (!selectedText) return;
    addHighlight(selectedText, selectedColor, highlightNote);
    showToast('Highlight Saved', 'Annotation recorded to your study notebook.', 'success');
    setSelectedText('');
    setHighlightNote('');
    setShowHighlightModal(false);
  };

  const handleSaveBookmark = () => {
    addBookmark(newBookmarkNote);
    showToast('Bookmark Created', `Saved marker at page ${currentPage}.`, 'success');
    setNewBookmarkNote('');
    setShowBookmarkModal(false);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${getThemeClass(theme)} select-text transition-colors duration-200`}
      id="digital-book-reader"
      onMouseUp={handleTextSelection}
    >
      {/* Top Navigation Bar */}
      <header className={`px-4 sm:px-6 py-3 border-b flex items-center justify-between gap-4 backdrop-blur-md ${getThemeClass(theme)} shrink-0`}>
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={closeReader}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
            title="Exit Reader"
            id="reader-btn-exit"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-bold truncate leading-tight">{activeBook.title}</h2>
            <p className="text-xs opacity-70 truncate mt-0.5">{currentChapterTitle} • by {activeBook.author}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Text to Speech (Animated Live Voice Highlighting) */}
          <button
            onClick={handleTogglePageSpeech}
            className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              isSpeechActive
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 animate-pulse'
                : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-85'
            }`}
            title={isSpeechActive ? 'Stop Voice Narration' : 'Read Page Aloud with Highlight'}
            id="reader-btn-tts"
          >
            {isSpeechActive ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden lg:inline">{isSpeechActive ? 'Stop Voice' : 'Listen Page'}</span>
          </button>

          {/* Dual Page Mode (Desktop) */}
          <button
            onClick={() => setIsTwoPageMode(!isTwoPageMode)}
            className="hidden md:flex p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 opacity-80"
            title={isTwoPageMode ? 'Single Page View' : 'Two-Page Spread'}
          >
            {isTwoPageMode ? <Columns className="w-4 h-4 text-indigo-500" /> : <Square className="w-4 h-4" />}
          </button>

          {/* Table of Contents */}
          <button
            onClick={() => setActiveTab(activeTab === 'toc' ? 'none' : 'toc')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'toc' ? 'bg-indigo-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-80'}`}
            title="Table of Contents"
            id="reader-btn-toc"
          >
            <List className="w-4 h-4" />
          </button>

          {/* Search */}
          <button
            onClick={() => setActiveTab(activeTab === 'search' ? 'none' : 'search')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'search' ? 'bg-indigo-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-80'}`}
            title="Search In Book"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Bookmarks */}
          <button
            onClick={() => setActiveTab(activeTab === 'bookmarks' ? 'none' : 'bookmarks')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'bookmarks' ? 'bg-indigo-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-80'}`}
            title="Bookmarks"
          >
            <BookmarkIcon className="w-4 h-4" />
          </button>

          {/* Highlights */}
          <button
            onClick={() => setActiveTab(activeTab === 'highlights' ? 'none' : 'highlights')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'highlights' ? 'bg-indigo-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-80'}`}
            title="Annotations & Highlights"
          >
            <Highlighter className="w-4 h-4" />
          </button>

          {/* Download Real PDF for any of the 20 books */}
          <a
            href={`/api/books/${encodeURIComponent(activeBook.id)}/download-pdf`}
            download
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-black/30 bg-white text-black hover:bg-black hover:text-white flex items-center gap-1 transition-colors"
            title="Download Full Book as PDF"
            id="reader-btn-download-pdf"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </a>

          {/* Embedded PDF Viewer Toggle */}
          {(isNativePdfBook || (activeBook.digitalFileUrl || activeBook.fileUrl)?.toLowerCase().endsWith('.pdf')) && (
            <button
              onClick={() => setShowPdfView(v => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                showPdfView ? 'bg-black text-white border-black' : 'bg-white text-black border-black/30 hover:bg-slate-100'
              }`}
              title="Toggle Embedded PDF Viewer"
            >
              {showPdfView ? 'Flip Reader' : 'View PDF'}
            </button>
          )}

          {/* AI Chapter Assistant */}
          <button
            onClick={() => {
              const next = activeTab === 'ai' ? 'none' : 'ai';
              setActiveTab(next);
              if (next === 'ai' && !aiPayload) {
                handleRunAiAssist('summarize');
              }
            }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
              activeTab === 'ai' ? 'bg-black text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
            title="AI Book & Chapter Assistant"
            id="reader-btn-ai"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Study</span>
          </button>

          {/* Typography Settings */}
          <button
            onClick={() => setActiveTab(activeTab === 'settings' ? 'none' : 'settings')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10 opacity-80'}`}
            title="Reading Typography & Theme"
            id="reader-btn-settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 opacity-80"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Reading Stage & Side Drawers */}
      {isSpeechActive && (
        <div className="px-4 py-2 bg-black text-white flex flex-wrap items-center justify-between gap-2 text-xs z-40">
          <div className="flex items-center gap-2 font-bold">
            <Volume2 className="w-4 h-4 animate-pulse" />
            <span>{isSpeechPaused ? 'Narration Paused' : 'Reading Aloud'}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {availableVoices.length > 0 && (
              <select
                value={selectedVoiceName}
                onChange={(e) => setSelectedVoiceName(e.target.value)}
                className="bg-white text-black rounded-lg px-2 py-1 text-[11px] font-bold max-w-[170px]"
              >
                {availableVoices.slice(0, 12).map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            )}
            {[0.75, 1, 1.25, 1.5, 2].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSpeechRate(r)}
                className={`px-2 py-1 rounded text-[10px] font-bold ${
                  speechRate === r ? 'bg-white text-black' : 'bg-white/15 text-white'
                }`}
              >
                {r}x
              </button>
            ))}
            <button
              type="button"
              onClick={isSpeechPaused ? resumeSpeech : pauseSpeech}
              className="px-2.5 py-1 rounded-lg bg-white text-black font-bold text-[11px]"
            >
              {isSpeechPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={stopSpeech}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]"
            >
              Stop
            </button>
          </div>
        </div>
      )}
      <div className="flex-1 flex overflow-hidden relative">
        {showPdfView ? (
          <iframe
            src={`/api/books/${encodeURIComponent(activeBook.id)}/download-pdf?inline=1`}
            title={activeBook.title}
            className="w-full h-full border-0 bg-white"
          />
        ) : (
          <>
        {/* Left Side Drawer: TOC / Search / Bookmarks / Highlights */}
        <AnimatePresence>
          {activeTab !== 'none' && activeTab !== 'settings' && (
            <motion.aside
              initial={{ x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -320, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`w-80 border-r z-30 flex flex-col ${getThemeClass(theme)} backdrop-blur-md shrink-0 shadow-2xl`}
            >
              {/* Drawer Header */}
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-bold text-sm capitalize flex items-center gap-2">
                  {activeTab === 'toc' && <List className="w-4 h-4 text-indigo-500" />}
                  {activeTab === 'search' && <Search className="w-4 h-4 text-indigo-500" />}
                  {activeTab === 'bookmarks' && <BookmarkIcon className="w-4 h-4 text-indigo-500" />}
                  {activeTab === 'highlights' && <Highlighter className="w-4 h-4 text-indigo-500" />}
                  {activeTab === 'ai' && <Sparkles className="w-4 h-4 text-indigo-500" />}
                  {activeTab === 'toc'
                    ? 'Table of Contents'
                    : activeTab === 'search'
                    ? 'Search Book Text'
                    : activeTab === 'bookmarks'
                    ? 'Saved Bookmarks'
                    : activeTab === 'ai'
                    ? 'AI Chapter Assistant'
                    : 'Notes & Highlights'}
                </h3>
                <button
                  onClick={() => setActiveTab('none')}
                  className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {/* TOC Mode */}
                {activeTab === 'toc' && (
                  <div className="space-y-1">
                    {activeBook.tableOfContents && activeBook.tableOfContents.length > 0 ? (
                      activeBook.tableOfContents.map((chap, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            goToPage(chap.page);
                            setActiveTab('none');
                          }}
                          className={`w-full text-left p-3 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                            currentPage >= chap.page
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-bold'
                              : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-80'
                          }`}
                        >
                          <span className="truncate mr-2">{chap.title}</span>
                          <span className="text-[11px] opacity-60 shrink-0">p. {chap.page}</span>
                        </button>
                      ))
                    ) : (
                      activeBook.chapters?.map((chap, idx) => (
                        <button
                          key={chap.id}
                          onClick={() => {
                            goToPage(chap.pageNumber);
                            setActiveTab('none');
                          }}
                          className={`w-full text-left p-3 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                            currentPage >= chap.pageNumber
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-bold'
                              : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-80'
                          }`}
                        >
                          <span className="truncate mr-2">{chap.title}</span>
                          <span className="text-[11px] opacity-60 shrink-0">p. {chap.pageNumber}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {/* Search In Book */}
                {activeTab === 'search' && (
                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search keywords in text..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        autoFocus
                      />
                      <Search className="w-4 h-4 opacity-40 absolute left-3 top-2.5" />
                    </div>

                    {searchQuery.trim() ? (
                      <div className="space-y-2">
                        <p className="text-[11px] opacity-60 font-medium uppercase tracking-wider">
                          Occurrences in Book
                        </p>
                        {activeBook.chapters
                          ?.filter(c => c.content.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map((c, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                goToPage(c.pageNumber);
                                setActiveTab('none');
                              }}
                              className="w-full text-left p-3 rounded-xl border border-black/5 dark:border-white/10 hover:border-indigo-500 text-xs transition-colors space-y-1"
                            >
                              <div className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center justify-between">
                                <span>{c.title}</span>
                                <span className="text-[10px] opacity-70">p. {c.pageNumber}</span>
                              </div>
                              <p className="text-[11px] opacity-75 line-clamp-2">
                                "...{c.content.slice(c.content.toLowerCase().indexOf(searchQuery.toLowerCase()) - 20, c.content.toLowerCase().indexOf(searchQuery.toLowerCase()) + 80)}..."
                              </p>
                            </button>
                          ))}
                      </div>
                    ) : (
                      <p className="text-xs opacity-60 text-center py-6">
                        Type any term (e.g. "Scalability", "System", "Habit") to jump to paragraphs.
                      </p>
                    )}
                  </div>
                )}

                {/* Bookmarks */}
                {activeTab === 'bookmarks' && (
                  <div className="space-y-3">
                    <button
                      onClick={() => setShowBookmarkModal(true)}
                      className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      Add Bookmark for Page {currentPage}
                    </button>

                    {activeBookmarks.length > 0 ? (
                      <div className="space-y-2">
                        {activeBookmarks.map(bm => (
                          <div
                            key={bm.id}
                            className="p-3 rounded-xl border border-black/5 dark:border-white/10 flex items-center justify-between gap-2"
                          >
                            <div
                              onClick={() => {
                                goToPage(bm.page);
                                setActiveTab('none');
                              }}
                              className="cursor-pointer flex-1 min-w-0"
                            >
                              <div className="flex items-center gap-1.5">
                                <BookmarkIcon className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500 shrink-0" />
                                <span className="text-xs font-bold truncate">Page {bm.page}</span>
                              </div>
                              <p className="text-[11px] opacity-70 truncate mt-0.5">{bm.note || bm.chapterTitle}</p>
                              <span className="text-[10px] opacity-40">{bm.createdAt}</span>
                            </div>
                            <button
                              onClick={() => removeBookmark(bm.id)}
                              className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              title="Delete bookmark"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs opacity-60 text-center py-6">
                        No bookmarks saved yet. Click the button above to remember this page.
                      </p>
                    )}
                  </div>
                )}

                {/* Highlights */}
                {activeTab === 'highlights' && (
                  <div className="space-y-2">
                    {activeHighlights.length > 0 ? (
                      activeHighlights.map(hl => (
                        <div
                          key={hl.id}
                          className="p-3 rounded-xl border border-black/5 dark:border-white/10 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                              style={{
                                backgroundColor: hl.color === 'yellow' ? '#fef08a' : hl.color === 'green' ? '#bbf7d0' : hl.color === 'pink' ? '#fbcfe8' : hl.color === 'purple' ? '#e9d5ff' : '#bae6fd',
                                color: '#1e293b'
                              }}
                            >
                              Page {hl.page}
                            </span>
                            <button
                              onClick={() => removeHighlight(hl.id)}
                              className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <blockquote
                            onClick={() => {
                              goToPage(hl.page);
                              setActiveTab('none');
                            }}
                            className="text-xs italic pl-2 border-l-2 border-indigo-500 cursor-pointer opacity-90 leading-relaxed"
                          >
                            "{hl.text}"
                          </blockquote>
                          {hl.note && (
                            <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 bg-black/5 dark:bg-white/5 p-2 rounded-lg">
                              Note: {hl.note}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 space-y-2">
                        <Highlighter className="w-8 h-8 opacity-30 mx-auto" />
                        <p className="text-xs opacity-60">
                          Select any sentence with your mouse cursor while reading to highlight or attach notes.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* AI Study Assistant */}
                {activeTab === 'ai' && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'summarize', label: 'Summarize' },
                        { id: 'explain', label: 'Explain Simply' },
                        { id: 'quiz', label: '5-MCQ Quiz' },
                        { id: 'flashcards', label: 'Flashcards' },
                      ].map(btn => (
                        <button
                          key={btn.id}
                          onClick={() => handleRunAiAssist(btn.id as any)}
                          className={`py-2 px-2.5 rounded-xl font-bold border text-[11px] transition-colors ${
                            aiMode === btn.id
                              ? 'bg-black text-white border-black'
                              : 'bg-black/5 hover:bg-black/10 border-black/15'
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>

                    {aiEngine && (
                      <div className="text-[10px] font-mono opacity-60 uppercase">
                        Engine: {aiEngine === 'gemini' ? 'Google Gemini AI' : 'Smart Study Engine'}
                      </div>
                    )}

                    {aiLoading ? (
                      <div className="py-10 text-center space-y-2">
                        <Sparkles className="w-6 h-6 mx-auto animate-spin text-indigo-500" />
                        <p className="opacity-75 font-semibold">Generating study materials...</p>
                      </div>
                    ) : aiPayload ? (
                      <div className="space-y-3">
                        {aiMode === 'summarize' && (
                          <>
                            <div className="p-3 rounded-xl bg-black/5 border border-black/10 leading-relaxed space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <strong>Chapter Summary</strong>
                                <button
                                  type="button"
                                  onClick={() => speakText(`${activeChapter?.title || ''}. ${aiPayload.summary}`)}
                                  className="px-2 py-1 rounded-lg bg-black text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Volume2 className="w-3 h-3" /> Read Aloud
                                </button>
                              </div>
                              <p>{aiPayload.summary}</p>
                              {aiPayload.stats && (
                                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono opacity-80">
                                  <span>{aiPayload.stats.summaryWords}w / {aiPayload.stats.originalWords}w</span>
                                  <span>• {aiPayload.stats.compressionPercent}% shorter</span>
                                  <span>• ~{aiPayload.stats.readTimeSec}s read</span>
                                </div>
                              )}
                            </div>
                            {Array.isArray(aiPayload.keywords) && aiPayload.keywords.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {aiPayload.keywords.map((kw: string, i: number) => (
                                  <span key={i} className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold">
                                    #{kw}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="space-y-1.5">
                              <strong className="block">Key Takeaways</strong>
                              {(aiPayload.takeaways || []).map((t: string, idx: number) => (
                                <div key={idx} className="p-2 rounded-lg bg-black/5 text-[11px]">
                                  • {t}
                                </div>
                              ))}
                            </div>
                          </>
                        )}

                        {aiMode === 'explain' && (
                          <>
                            <div className="p-3 rounded-xl bg-black/5 border border-black/10 leading-relaxed">
                              <strong className="block mb-1">Simple Explanation</strong>
                              <p>{aiPayload.explanation}</p>
                            </div>
                            {aiPayload.analogy && (
                              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                                <strong className="block mb-1">Real-World Analogy</strong>
                                <p>{aiPayload.analogy}</p>
                              </div>
                            )}
                          </>
                        )}

                        {aiMode === 'quiz' && (
                          <div className="space-y-3">
                            {(aiPayload.questions || []).map((q: any, qIdx: number) => {
                              const picked = quizAnswers[qIdx];
                              return (
                                <div key={qIdx} className="p-3 rounded-xl border border-black/15 space-y-2">
                                  <p className="font-bold">{qIdx + 1}. {q.question}</p>
                                  <div className="space-y-1">
                                    {(q.options || []).map((opt: string, oIdx: number) => {
                                      const isSelected = picked === oIdx;
                                      const isCorrect = q.correctIndex === oIdx;
                                      return (
                                        <button
                                          key={oIdx}
                                          onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                                          className={`w-full text-left p-2 rounded-lg border text-[11px] ${
                                            picked !== undefined
                                              ? isCorrect
                                                ? 'bg-emerald-100 border-emerald-600 text-emerald-900 font-bold'
                                                : isSelected
                                                ? 'bg-rose-100 border-rose-600 text-rose-900'
                                                : 'opacity-70'
                                              : 'hover:bg-black/5'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {picked !== undefined && q.explanation && (
                                    <p className="text-[10px] opacity-75">{q.explanation}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {aiMode === 'flashcards' && (
                          <div className="space-y-2">
                            {(aiPayload.flashcards || []).map((fc: any, idx: number) => {
                              const flipped = !!flippedCard[idx];
                              return (
                                <button
                                  key={idx}
                                  onClick={() => setFlippedCard(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                  className="w-full text-left p-3 rounded-xl border border-black/20 bg-black/5 hover:bg-black/10 transition-colors"
                                >
                                  <span className="text-[10px] uppercase font-bold opacity-60 block mb-1">
                                    {flipped ? 'Answer (tap to flip)' : `Card ${idx + 1} (tap to reveal)`}
                                  </span>
                                  <p className="font-bold">{flipped ? fc.back : fc.front}</p>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Right Side Drawer: Reading Settings (Typography & Theme) */}
        <AnimatePresence>
          {activeTab === 'settings' && (
            <motion.aside
              initial={{ x: 320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 320, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`absolute right-0 top-0 bottom-0 w-80 border-l z-30 flex flex-col ${getThemeClass(theme)} backdrop-blur-md shadow-2xl`}
            >
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Settings className="w-4 h-4 text-indigo-500" />
                  Reader Preferences
                </h3>
                <button
                  onClick={() => setActiveTab('none')}
                  className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
                {/* Theme Palette */}
                <div>
                  <label className="font-bold uppercase tracking-wider text-[11px] opacity-70 block mb-2">
                    Reading Mode & Contrast
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['light', 'sepia', 'dark', 'slate', 'oled'] as ReaderTheme[]).map(t => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`p-2.5 rounded-xl border flex items-center justify-between capitalize font-semibold transition-all ${
                          theme === t ? 'ring-2 ring-indigo-500 border-transparent shadow-sm' : 'border-black/10 dark:border-white/10 opacity-70'
                        } ${
                          t === 'light' ? 'bg-white text-slate-900' :
                          t === 'sepia' ? 'bg-[#f4ecd8] text-[#5b4636]' :
                          t === 'dark' ? 'bg-slate-900 text-slate-100' :
                          t === 'slate' ? 'bg-[#1a2332] text-slate-200' :
                          'bg-black text-white'
                        }`}
                      >
                        <span>{t}</span>
                        {theme === t && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Family */}
                <div>
                  <label className="font-bold uppercase tracking-wider text-[11px] opacity-70 block mb-2">
                    Typeface
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['sans', 'serif', 'mono', 'opendyslexic'] as ReaderFont[]).map(f => (
                      <button
                        key={f}
                        onClick={() => setFont(f)}
                        className={`p-2.5 rounded-xl border text-center capitalize transition-all ${
                          font === f
                            ? 'bg-indigo-600 text-white font-bold border-transparent shadow-sm'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 opacity-80'
                        } ${getFontFamily(f)}`}
                      >
                        {f === 'opendyslexic' ? 'Dyslexic' : f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size Slider */}
                <div>
                  <div className="flex items-center justify-between mb-1.5 font-semibold">
                    <span className="opacity-80">Font Size</span>
                    <span className="text-indigo-500 font-bold">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={13}
                    max={26}
                    step={1}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] opacity-50 mt-1">
                    <span>Small</span>
                    <span>Standard</span>
                    <span>Large</span>
                  </div>
                </div>

                {/* Line Height */}
                <div>
                  <div className="flex items-center justify-between mb-1.5 font-semibold">
                    <span className="opacity-80">Line Spacing</span>
                    <span className="text-indigo-500 font-bold">{lineHeight}</span>
                  </div>
                  <div className="flex gap-2">
                    {[1.4, 1.6, 1.8, 2.0].map(lh => (
                      <button
                        key={lh}
                        onClick={() => setLineHeight(lh)}
                        className={`flex-1 py-2 rounded-xl border text-center font-bold ${
                          lineHeight === lh
                            ? 'bg-indigo-600 text-white border-transparent'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10'
                        }`}
                      >
                        {lh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Margins */}
                <div>
                  <div className="flex items-center justify-between mb-1.5 font-semibold">
                    <span className="opacity-80">Page Margins</span>
                    <span className="text-indigo-500 font-bold">{marginWidth}px</span>
                  </div>
                  <div className="flex gap-2">
                    {[32, 64, 96].map(m => (
                      <button
                        key={m}
                        onClick={() => setMarginWidth(m)}
                        className={`flex-1 py-2 rounded-xl border text-center font-bold ${
                          marginWidth === m
                            ? 'bg-indigo-600 text-white border-transparent'
                            : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10'
                        }`}
                      >
                        {m === 32 ? 'Wide' : m === 64 ? 'Normal' : 'Compact'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Central Book Reading Surface */}
        <main
          className="flex-1 overflow-y-auto flex flex-col items-center justify-between py-6 px-4 sm:px-8 relative"
          style={{ paddingLeft: `${marginWidth}px`, paddingRight: `${marginWidth}px` }}
        >
          {/* Left Tap-to-Flip Edge Control */}
          <button
            type="button"
            onClick={handleFlipPrev}
            disabled={currentPage <= 1}
            aria-label="Flip to previous page"
            title="Tap to flip to previous page"
            className={`hidden sm:flex fixed left-2 top-1/2 -translate-y-1/2 z-20 w-11 h-28 rounded-2xl items-center justify-center transition-all select-none ${
              currentPage <= 1
                ? 'opacity-15 cursor-not-allowed'
                : 'bg-black/5 dark:bg-white/10 hover:bg-indigo-600 hover:text-white opacity-70 hover:opacity-100 shadow-sm'
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Tap-to-Flip Edge Control */}
          <button
            type="button"
            onClick={handleFlipNext}
            disabled={currentPage >= totalPages}
            aria-label="Flip to next page"
            title="Tap to flip to next page"
            className={`hidden sm:flex fixed right-2 top-1/2 -translate-y-1/2 z-20 w-11 h-28 rounded-2xl items-center justify-center transition-all select-none ${
              currentPage >= totalPages
                ? 'opacity-15 cursor-not-allowed'
                : 'bg-black/5 dark:bg-white/10 hover:bg-indigo-600 hover:text-white opacity-70 hover:opacity-100 shadow-sm'
            }`}
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Animated Page-Flip Book Content Container */}
          <div className="w-full max-w-3xl flex-1" style={{ perspective: '1200px' }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, x: flipDirection * 55, rotateY: flipDirection * -8 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                exit={{ opacity: 0, x: flipDirection * -55, rotateY: flipDirection * 8 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={`w-full ${getFontFamily(font)}`}
                style={{ fontSize: `${fontSize}px`, lineHeight: lineHeight }}
              >
                {/* Header info */}
                <div className="mb-6 pb-4 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 opacity-70 text-xs">
                  <span>{activeBook.title}</span>
                  <span>
                    {activePageTitle} • Page {currentPage} of {totalPages}
                  </span>
                </div>

                {/* Live Voice / Flip Helper Banner */}
                <div className="mb-6 px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans">
                  <span className="flex items-center gap-1.5 opacity-80">
                    <Volume2 className={`w-3.5 h-3.5 ${isSpeechActive ? 'text-indigo-500 animate-bounce' : 'text-indigo-500'}`} />
                    {isSpeechActive
                      ? 'Speaking live — highlighted sentence is being read aloud'
                      : 'Click any sentence or press "Listen Page" for live animated narration'}
                  </span>
                  {isNativePdfBook && (
                    <button
                      type="button"
                      onClick={() => setShowPdfView(true)}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Open Full PDF Textbook →
                    </button>
                  )}
                </div>

                {/* Render Page / Chapter Title */}
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                  {activePageTitle}
                </h1>

                {pagesLoading ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 opacity-75 font-sans">
                    <Loader2 className="w-7 h-7 animate-spin text-indigo-500" />
                    <p className="text-sm font-semibold">Loading full book pages...</p>
                  </div>
                ) : (
                  <div className="space-y-6 leading-relaxed text-justify">
                    {paragraphItems.map((para, pIdx) => (
                      <p key={pIdx} className="indent-4 sm:indent-8">
                        {para.sentences.map((s) => {
                          const isSpeakingThis =
                            isSpeechActive && activeSpeechSentenceIndex === s.flatIdx;
                          return (
                            <span
                              key={s.flatIdx}
                              ref={isSpeakingThis ? activeSentenceElRef : undefined}
                              onClick={() =>
                                speakSentences(
                                  pageSentences,
                                  () => {
                                    if (currentPage < totalPages) {
                                      setFlipDirection(1);
                                      nextPage();
                                    }
                                  },
                                  s.flatIdx
                                )
                              }
                              title="Click to read aloud from this sentence"
                              className={`cursor-pointer rounded transition-all duration-300 ${
                                isSpeakingThis
                                  ? 'bg-amber-300/90 text-black px-1.5 py-0.5 rounded-md shadow-sm scale-[1.01] inline-block ring-2 ring-black/20 animate-pulse font-medium'
                                  : 'hover:bg-indigo-500/10'
                              }`}
                            >
                              {s.text}{' '}
                            </span>
                          );
                        })}
                      </p>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Fixed Bottom Page Navigation Bar */}
          <div className="w-full max-w-2xl mt-8 pt-4 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 select-none shrink-0">
            {/* Prev Button */}
            <button
              onClick={handleFlipPrev}
              disabled={currentPage <= 1}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                currentPage <= 1
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-black/5 dark:bg-white/10 hover:bg-indigo-600 hover:text-white'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            {/* Slider & Progress percent */}
            <div className="flex-1 w-full flex items-center gap-3">
              <span className="text-xs font-bold opacity-80 shrink-0">
                {currentPage} / {totalPages}
              </span>
              <input
                type="range"
                min={1}
                max={totalPages}
                value={currentPage}
                onChange={(e) => {
                  const target = Number(e.target.value);
                  setFlipDirection(target >= currentPage ? 1 : -1);
                  stopSpeech();
                  goToPage(target);
                }}
                className="w-full accent-indigo-600 h-1.5 bg-black/10 dark:bg-white/20 rounded-lg cursor-pointer"
              />
              <span className="text-xs font-semibold text-indigo-500 shrink-0">
                {Math.round((currentPage / totalPages) * 100)}%
              </span>
            </div>

            {/* Next Button */}
            <button
              onClick={handleFlipNext}
              disabled={currentPage >= totalPages}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                currentPage >= totalPages
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-black/5 dark:bg-white/10 hover:bg-indigo-600 hover:text-white'
              }`}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
          </>
        )}
      </div>

      {/* Reader Bottom Metrics Ribbon */}
      <footer className={`px-6 py-2.5 border-t flex items-center justify-between text-xs opacity-75 backdrop-blur-md ${getThemeClass(theme)} shrink-0`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
            <span>Session: <strong className="font-semibold">{formatReadingTime(timeSpentSeconds)}</strong></span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Velocity: <strong className="font-semibold">{currentWpm} WPM</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span>Est. remaining: <strong className="font-semibold">{estRemainingMins} mins</strong></span>
          <span className="hidden md:inline text-slate-400">•</span>
          <span className="hidden md:inline">Use ← / → keys to flip pages</span>
        </div>
      </footer>

      {/* Text Highlight Creation Modal */}
      {showHighlightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Highlighter className="w-4 h-4 text-indigo-500" />
                Annotate Highlight
              </h3>
              <button onClick={() => setShowHighlightModal(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <blockquote className="text-xs italic p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 line-clamp-3">
              "{selectedText}"
            </blockquote>

            {/* Pick Color */}
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-2">Highlight Color</label>
              <div className="flex items-center gap-3">
                {(['yellow', 'green', 'blue', 'pink', 'purple'] as const).map(c => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`w-7 h-7 rounded-full transition-transform ${selectedColor === c ? 'scale-125 ring-2 ring-offset-2 ring-indigo-500' : 'opacity-80'}`}
                    style={{
                      backgroundColor: c === 'yellow' ? '#facc15' : c === 'green' ? '#4ade80' : c === 'pink' ? '#f472b6' : c === 'purple' ? '#c084fc' : '#38bdf8'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Note input */}
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Note or Summary (Optional)</label>
              <textarea
                value={highlightNote}
                onChange={(e) => setHighlightNote(e.target.value)}
                placeholder="Write study reflection, thesis reference, or keyword..."
                rows={2}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowHighlightModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveHighlight}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
              >
                Save Annotation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bookmark Creation Modal */}
      {showBookmarkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <BookmarkIcon className="w-4 h-4 text-indigo-500" />
                Bookmark Page {currentPage}
              </h3>
              <button onClick={() => setShowBookmarkModal(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Bookmark Label / Note</label>
              <input
                type="text"
                value={newBookmarkNote}
                onChange={(e) => setNewBookmarkNote(e.target.value)}
                placeholder={`e.g. Started Chapter 3 or Key formula on page ${currentPage}`}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowBookmarkModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBookmark}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
              >
                Add Bookmark
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
