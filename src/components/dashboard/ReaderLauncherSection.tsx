import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useReader } from '../../context/ReaderContext';
import { useNotification } from '../../context/NotificationContext';
import {
  BookOpen,
  Maximize2,
  Bookmark,
  Highlighter,
  Search,
  BookA,
  Clock,
  Zap,
  Sliders,
  Play,
  Share2,
  Download,
  CheckCircle2,
  FileText,
  Volume2,
  List,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Book } from '../../types';

interface ReaderLauncherSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ReaderLauncherSection: React.FC<ReaderLauncherSectionProps> = ({ navigate }) => {
  const { books, myLibrary, getBookById } = useLibrary();
  const { openReader } = useReader();
  const { showToast } = useNotification();

  const readingItems = myLibrary.filter(i => i.shelf === 'reading' || (i.progress && i.progress.currentPage > 1));
  const activeBook = readingItems[0] ? getBookById(readingItems[0].bookId) : books[0];

  const readerFeatures = [
    {
      title: 'Ergonomic Reading Themes',
      desc: 'Seamlessly switch between High-Contrast Light, Deep OLED Dark, and Warmer Sepia study modes with custom line-height and margin controls.',
      icon: Sliders
    },
    {
      title: 'Scholastic Study Annotation',
      desc: 'Multi-color fluorescent highlights, inline margin notes, page bookmarks, contextual citations, and smart dictionary definitions.',
      icon: Highlighter
    },
    {
      title: 'Automated Telemetry & Sync',
      desc: 'Real-time telemetry logging tracking current page, reading velocity (WPM), active duration, and cross-device bookmark state.',
      icon: Clock
    },
    {
      title: 'Full-Text Search & Audio Speech',
      desc: 'Instant in-text keyword search and continuous text-to-speech audio reader with natural acoustic synthesis.',
      icon: Volume2
    }
  ];

  return (
    <div className="space-y-6" id="book-reader-overview-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <BookOpen className="w-4 h-4 text-white" />
              16. Digital Book Reader & Annotation Engine
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Full-Screen Interactive Reader</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Distraction-free scholarly reading interface with real-time telemetry, highlights, and audio playback.
            </p>
          </div>

          {activeBook && (
            <button
              onClick={() => openReader(activeBook)}
              className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>Launch Reader Now</span>
            </button>
          )}
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-neutral-800">
          {readerFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-700 space-y-1.5">
                <div className="flex items-center gap-2 text-white font-black text-xs">
                  <Icon className="w-4 h-4" />
                  <span>{feat.title}</span>
                </div>
                <p className="text-[11px] text-neutral-300 leading-relaxed font-medium">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Continue Reading Shelf Launcher */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-base text-black flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-black" />
            Pick Up Where You Left Off
          </h3>
          <span className="text-xs font-bold text-neutral-600 font-mono">
            {readingItems.length} Active Reading Sessions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.slice(0, 6).map(book => {
            const libItem = myLibrary.find(i => i.bookId === book.id);
            const page = libItem?.progress?.currentPage || 1;
            const total = book.pages || 350;
            const pct = libItem?.progress?.percentage || Math.round((page / total) * 100);

            return (
              <div
                key={book.id}
                className="p-4 rounded-2xl bg-white border-2 border-black flex flex-col justify-between space-y-3 shadow-xs hover:bg-neutral-50 transition-all"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-16 h-24 object-cover rounded-xl shadow border border-black shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="text-[9px] font-black px-2 py-0.5 rounded bg-black text-white uppercase">
                      {book.category}
                    </span>
                    <h4 className="font-black text-xs text-black line-clamp-2">{book.title}</h4>
                    <p className="text-[11px] text-black font-medium truncate">by {book.author}</p>
                    <div className="text-[10px] font-mono font-bold text-neutral-600 pt-1">
                      {page} / {total} pgs ({pct}%)
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden border border-black">
                  <div className="h-full bg-black" style={{ width: `${pct}%` }} />
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-neutral-200">
                  <button
                    onClick={() => openReader(book)}
                    className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-black"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Open Reader</span>
                  </button>
                  <button
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(`${window.location.origin}/book/${book.id}`);
                        showToast('Link Copied', `Copied reader link for "${book.title}"`, 'success');
                      }
                    }}
                    className="p-2 rounded-xl border border-black bg-white text-black hover:bg-neutral-100 cursor-pointer"
                    title="Share Book"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
