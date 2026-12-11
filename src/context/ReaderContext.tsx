import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Book, Bookmark, Highlight, ReadingProgress } from '../types';
import { useLibrary } from './LibraryContext';

export type ReaderTheme = 'light' | 'sepia' | 'dark' | 'slate' | 'oled';
export type ReaderFont = 'serif' | 'sans' | 'mono' | 'opendyslexic';

interface ReaderContextType {
  activeBook: Book | null;
  isOpen: boolean;
  currentPage: number;
  totalPages: number;
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number;
  lineHeight: number;
  marginWidth: number;
  isTwoPageMode: boolean;
  isSpeechActive: boolean;
  isSpeechPaused: boolean;
  activeSpeechSentenceIndex: number;
  speechRate: number;
  selectedVoiceName: string;
  availableVoices: SpeechSynthesisVoice[];
  timeSpentSeconds: number;
  currentWpm: number;
  openReader: (book: Book, startPage?: number) => void;
  closeReader: () => void;
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setTotalPages: (pages: number) => void;
  setTheme: (theme: ReaderTheme) => void;
  setFont: (font: ReaderFont) => void;
  setFontSize: (size: number) => void;
  setLineHeight: (height: number) => void;
  setMarginWidth: (width: number) => void;
  setIsTwoPageMode: (twoPage: boolean) => void;
  toggleSpeech: () => void;
  speakText: (text: string) => void;
  speakSentences: (sentences: string[], onComplete?: () => void, startIndex?: number) => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  setSpeechRate: (rate: number) => void;
  setSelectedVoiceName: (name: string) => void;
  addBookmark: (note?: string) => void;
  removeBookmark: (bookmarkId: string) => void;
  addHighlight: (text: string, color?: Highlight['color'], note?: string) => void;
  removeHighlight: (highlightId: string) => void;
  activeBookmarks: Bookmark[];
  activeHighlights: Highlight[];
  currentChapterTitle: string;
}

const ReaderContext = createContext<ReaderContextType | undefined>(undefined);

export const ReaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getUserLibraryItem, myLibrary, addToLibrary } = useLibrary();

  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(100);

  // Reader Settings
  const [theme, setTheme] = useState<ReaderTheme>('light');
  const [font, setFont] = useState<ReaderFont>('sans');
  const [fontSize, setFontSize] = useState<number>(18);
  const [lineHeight, setLineHeight] = useState<number>(1.6);
  const [marginWidth, setMarginWidth] = useState<number>(64);
  const [isTwoPageMode, setIsTwoPageMode] = useState<boolean>(false);

  // Timer & Progress
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [currentWpm, setCurrentWpm] = useState<number>(240);
  const [isSpeechActive, setIsSpeechActive] = useState<boolean>(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState<boolean>(false);
  const [activeSpeechSentenceIndex, setActiveSpeechSentenceIndex] = useState<number>(-1);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      if (!selectedVoiceName && voices.length > 0) {
        const preferred =
          voices.find(v => v.localService && v.lang.startsWith('en')) ||
          voices.find(v => v.lang.startsWith('en')) ||
          voices[0];
        setSelectedVoiceName(preferred.name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoiceName]);

  // Bookmarks and highlights
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const queueRef = useRef<string[]>([]);
  const onCompleteRef = useRef<(() => void) | undefined>(undefined);
  const trackSentenceRef = useRef<boolean>(false);
  const chunkIndexRef = useRef<number>(0);
  const speakingTokenRef = useRef<number>(0);

  // Timer effect
  useEffect(() => {
    if (isOpen && activeBook) {
      timerRef.current = setInterval(() => {
        setTimeSpentSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, activeBook]);

  // Sync back progress to library item
  useEffect(() => {
    if (activeBook && isOpen) {
      const percentage = Math.min(100, Math.round((currentPage / (totalPages || 1)) * 100));
      // Save to localStorage or context
      const savedProgress: ReadingProgress = {
        bookId: activeBook.id,
        currentPage,
        totalPages,
        percentage,
        timeSpentSeconds,
        lastReadAt: new Date().toISOString(),
        status: percentage >= 100 ? 'completed' : 'reading',
        speedWpm: currentWpm,
        bookmarks,
        highlights
      };

      const key = `reader_progress_${activeBook.id}`;
      localStorage.setItem(key, JSON.stringify(savedProgress));
    }
  }, [currentPage, totalPages, timeSpentSeconds, bookmarks, highlights, activeBook, isOpen, currentWpm]);

  const openReader = (book: Book, startPage?: number) => {
    setActiveBook(book);
    const existing = getUserLibraryItem(book.id);
    const chaptersCount = book.chapters?.length || 1;
    const computedTotal = book.pages || chaptersCount * 25;
    setTotalPages(computedTotal);

    if (startPage !== undefined) {
      setCurrentPage(startPage);
    } else if (existing?.progress?.currentPage) {
      setCurrentPage(existing.progress.currentPage);
    } else {
      // Check stored
      const stored = localStorage.getItem(`reader_progress_${book.id}`);
      if (stored) {
        try {
          const parsed: ReadingProgress = JSON.parse(stored);
          setCurrentPage(parsed.currentPage || 1);
          setBookmarks(parsed.bookmarks || []);
          setHighlights(parsed.highlights || []);
          setTimeSpentSeconds(parsed.timeSpentSeconds || 0);
        } catch {
          setCurrentPage(1);
        }
      } else {
        setCurrentPage(1);
      }
    }

    if (existing?.progress?.bookmarks) {
      setBookmarks(existing.progress.bookmarks);
    }
    if (existing?.progress?.highlights) {
      setHighlights(existing.progress.highlights);
    }

    // Ensure it's in user library reading shelf
    if (!existing) {
      addToLibrary(book.id, 'reading');
    }

    setIsOpen(true);
  };

  const closeReader = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechActive(false);
    setIsOpen(false);
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => Math.min(totalPages, prev + (isTwoPageMode ? 2 : 1)));
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => Math.max(1, prev - (isTwoPageMode ? 2 : 1)));
    }
  };

  const getCurrentChapterTitle = (): string => {
    if (!activeBook || !activeBook.chapters) return 'Preface';
    const chapters = activeBook.chapters;
    let title = chapters[0]?.title || 'Chapter 1';
    for (const chap of chapters) {
      if (currentPage >= chap.pageNumber) {
        title = chap.title;
      }
    }
    return title;
  };

  const addBookmark = (note?: string) => {
    if (!activeBook) return;
    const newBm: Bookmark = {
      id: `bm-${Date.now()}`,
      bookId: activeBook.id,
      page: currentPage,
      chapterTitle: getCurrentChapterTitle(),
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      note: note || `Page ${currentPage}`
    };
    setBookmarks(prev => [newBm, ...prev]);
  };

  const removeBookmark = (bookmarkId: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
  };

  const addHighlight = (text: string, color: Highlight['color'] = 'yellow', note?: string) => {
    if (!activeBook) return;
    const newHl: Highlight = {
      id: `hl-${Date.now()}`,
      bookId: activeBook.id,
      page: currentPage,
      text,
      color,
      note,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
    setHighlights(prev => [newHl, ...prev]);
  };

  const removeHighlight = (highlightId: string) => {
    setHighlights(prev => prev.filter(h => h.id !== highlightId));
  };

  const splitIntoSpeechChunks = (text: string): string[] => {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
    const chunks: string[] = [];
    let current = '';
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length > 180) {
        if (current.trim()) chunks.push(current.trim());
        current = s.trim();
      } else {
        current = (current + ' ' + s).trim();
      }
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  };

  const speakNextChunk = (token: number, rate: number, voiceName: string) => {
    if (token !== speakingTokenRef.current) return;
    if (chunkIndexRef.current >= queueRef.current.length) {
      setIsSpeechActive(false);
      setIsSpeechPaused(false);
      setActiveSpeechSentenceIndex(-1);
      utteranceRef.current = null;
      const cb = onCompleteRef.current;
      onCompleteRef.current = undefined;
      if (cb) cb();
      return;
    }

    const idx = chunkIndexRef.current;
    if (trackSentenceRef.current) {
      setActiveSpeechSentenceIndex(idx);
    }
    const chunk = queueRef.current[idx];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(v => v.name === voiceName) ||
      voices.find(v => v.localService && v.lang.startsWith('en')) ||
      voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => {
      if (token !== speakingTokenRef.current) return;
      chunkIndexRef.current += 1;
      speakNextChunk(token, rate, voiceName);
    };
    utterance.onerror = () => {
      if (token !== speakingTokenRef.current) return;
      setIsSpeechActive(false);
      setIsSpeechPaused(false);
      setActiveSpeechSentenceIndex(-1);
      utteranceRef.current = null;
      onCompleteRef.current = undefined;
    };

    // Keep ref alive so Chromium GC does not drop speech mid-sentence
    utteranceRef.current = utterance;
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  };

  const speakText = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    const token = Date.now();
    speakingTokenRef.current = token;
    queueRef.current = splitIntoSpeechChunks(textToRead);
    chunkIndexRef.current = 0;
    trackSentenceRef.current = false;
    onCompleteRef.current = undefined;
    setActiveSpeechSentenceIndex(-1);

    setIsSpeechActive(true);
    setIsSpeechPaused(false);

    // Chromium/Electron silently drops speak() if called synchronously right after cancel()
    const start = () => speakNextChunk(token, speechRate, selectedVoiceName);
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      setTimeout(start, 80);
    } else {
      window.speechSynthesis.resume();
      setTimeout(start, 20);
    }
  };

  const speakSentences = (sentences: string[], onComplete?: () => void, startIndex = 0) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }
    const cleanSentences = sentences.map(s => s.trim());
    if (cleanSentences.length === 0 || startIndex >= cleanSentences.length) return;

    const token = Date.now();
    speakingTokenRef.current = token;
    queueRef.current = cleanSentences;
    chunkIndexRef.current = Math.max(0, startIndex);
    trackSentenceRef.current = true;
    onCompleteRef.current = onComplete;

    setIsSpeechActive(true);
    setIsSpeechPaused(false);
    setActiveSpeechSentenceIndex(chunkIndexRef.current);

    const start = () => speakNextChunk(token, speechRate, selectedVoiceName);
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      setTimeout(start, 80);
    } else {
      window.speechSynthesis.resume();
      setTimeout(start, 20);
    }
  };

  const pauseSpeech = () => {
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsSpeechPaused(true);
    }
  };

  const resumeSpeech = () => {
    if ('speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsSpeechPaused(false);
    }
  };

  const stopSpeech = () => {
    speakingTokenRef.current = 0;
    queueRef.current = [];
    chunkIndexRef.current = 0;
    trackSentenceRef.current = false;
    onCompleteRef.current = undefined;
    utteranceRef.current = null;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechActive(false);
    setIsSpeechPaused(false);
    setActiveSpeechSentenceIndex(-1);
  };

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }
    if (isSpeechActive) {
      stopSpeech();
    } else {
      const chap = activeBook?.chapters?.find(c => currentPage >= c.pageNumber) || activeBook?.chapters?.[0];
      const textToRead = chap ? `${chap.title}. ${chap.content}` : `${activeBook?.title}. ${activeBook?.description}`;
      speakText(textToRead);
    }
  };

  return (
    <ReaderContext.Provider
      value={{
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
        openReader,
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
        activeBookmarks: bookmarks,
        activeHighlights: highlights,
        currentChapterTitle: getCurrentChapterTitle()
      }}
    >
      {children}
    </ReaderContext.Provider>
  );
};

export const useReader = () => {
  const context = useContext(ReaderContext);
  if (!context) {
    throw new Error('useReader must be used within a ReaderProvider');
  }
  return context;
};
