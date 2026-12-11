import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Calendar,
  Layers,
  Star,
  Globe,
  Tag,
  Hash,
  Building,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Archive,
  Sparkles,
  Flame,
  Edit2,
  Trash2,
  Download,
  Share2,
  Copy,
  Check,
  Eye,
  Bookmark,
  Users,
  MapPin,
  ExternalLink,
  ShieldAlert,
  BarChart2
} from 'lucide-react';
import { Book, BookStatus, BorrowRecord, Review } from '../../types';

interface AdminBookDetailsModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (book: Book) => void;
  onDelete: (id: string, title: string) => void;
  onToggleStatus: (id: string, newStatus: BookStatus) => void;
  onToggleFeatured: (id: string) => void;
  onToggleTrending: (id: string) => void;
  borrowRecords?: BorrowRecord[];
  reviews?: Review[];
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

type TabType = 'overview' | 'inventory' | 'contents' | 'circulation' | 'reviews';

export const AdminBookDetailsModal: React.FC<AdminBookDetailsModalProps> = ({
  book,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
  onToggleFeatured,
  onToggleTrending,
  borrowRecords = [],
  reviews = [],
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [copiedIsbn, setCopiedIsbn] = useState(false);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);

  if (!isOpen || !book) return null;

  const currentStatus: BookStatus = book.status || 'published';
  const relatedBorrows = borrowRecords.filter(r => r.bookId === book.id || r.bookTitle.toLowerCase() === book.title.toLowerCase());
  const relatedReviews = reviews.filter(r => r.bookId === book.id);

  const handleCopyIsbn = () => {
    navigator.clipboard.writeText(book.isbn);
    setCopiedIsbn(true);
    onShowToast('Copied to Clipboard', `ISBN ${book.isbn} copied.`, 'info');
    setTimeout(() => setCopiedIsbn(false), 2000);
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(book, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `book-${book.isbn || book.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onShowToast('Export Complete', `Metadata for "${book.title}" exported as JSON.`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Top Header Bar */}
        <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="relative shrink-0">
              <img
                src={book.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80'}
                alt={book.title}
                className="w-16 h-22 sm:w-20 sm:h-28 object-cover rounded-xl border-2 border-black shadow-sm"
              />
              {book.isFeatured && (
                <span className="absolute -top-2 -right-2 p-1 rounded-full bg-black text-white border border-black shadow-xs" title="Featured Title">
                  <Sparkles className="w-3 h-3 fill-white" />
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border-2 border-black bg-white text-black">
                  {book.category}
                </span>

                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border-2 border-black ${
                    currentStatus === 'published'
                      ? 'bg-black text-white'
                      : currentStatus === 'draft'
                      ? 'bg-slate-200 text-black'
                      : 'bg-white text-black border-dashed'
                  }`}
                >
                  {currentStatus}
                </span>

                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-slate-100 text-black">
                  {book.format}
                </span>

                {book.isTrending && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black border border-black bg-white text-black">
                    <Flame className="w-2.5 h-2.5 fill-black" /> Trending
                  </span>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-black leading-snug">
                {book.title}
              </h2>

              <p className="text-sm font-bold text-black flex items-center gap-2">
                <span>By {book.author}</span>
                {book.edition && (
                  <span className="text-xs px-2 py-0.5 rounded border border-black/30 font-medium">
                    {book.edition}
                  </span>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-black font-bold pt-1">
                <button
                  onClick={handleCopyIsbn}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-black hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Click to copy ISBN"
                >
                  <Hash className="w-3 h-3" />
                  <span>ISBN: {book.isbn}</span>
                  {copiedIsbn ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 text-black/50" />}
                </button>

                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-black" />
                  <span>{book.rating.toFixed(1)} ({book.reviewCount} reviews)</span>
                </span>

                <span className="inline-flex items-center gap-1">
                  <Building className="w-3 h-3" />
                  <span>{book.publisher} ({book.publishYear})</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJson}
              className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
              title="Export Book JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(book);
              }}
              className="p-2 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5 px-3 text-xs font-black"
              title="Edit Book Metadata"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b-2 border-black bg-slate-50 flex items-center gap-2 overflow-x-auto select-none">
          {[
            { id: 'overview', label: 'Overview & Metadata', icon: BookOpen },
            { id: 'inventory', label: `Inventory & Copies (${book.availableCopies}/${book.totalCopies})`, icon: Layers },
            { id: 'contents', label: `TOC & Chapters (${book.chapters?.length || book.tableOfContents?.length || 0})`, icon: FileText },
            { id: 'circulation', label: `Circulation Records (${relatedBorrows.length})`, icon: Users },
            { id: 'reviews', label: `Reader Reviews (${relatedReviews.length})`, icon: Star }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`py-3 px-3.5 text-xs font-black border-b-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-black text-black bg-white -mb-[2px] rounded-t-xl border-t-2 border-x-2'
                    : 'border-transparent text-black/70 hover:text-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: OVERVIEW & METADATA */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Status Control Ribbon */}
              <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-black uppercase">Publishing Status:</span>
                  <div className="flex items-center gap-1">
                    {(['published', 'draft', 'archived'] as BookStatus[]).map(st => (
                      <button
                        key={st}
                        onClick={() => onToggleStatus(book.id, st)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase border-2 border-black transition-all cursor-pointer ${
                          currentStatus === st
                            ? 'bg-black text-white shadow-xs'
                            : 'bg-white text-black hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleFeatured(book.id)}
                    className={`px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      book.isFeatured ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{book.isFeatured ? 'Featured On Home' : 'Mark as Featured'}</span>
                  </button>

                  <button
                    onClick={() => onToggleTrending(book.id)}
                    className={`px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      book.isTrending ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{book.isTrending ? 'Trending Pick' : 'Mark Trending'}</span>
                  </button>
                </div>
              </div>

              {/* Description & Excerpt */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-black">
                      Editorial Synopsis & Description
                    </h3>
                    <p className="text-xs sm:text-sm text-black leading-relaxed font-medium bg-white p-4 rounded-2xl border-2 border-black">
                      {book.description || 'No description provided for this volume.'}
                    </p>
                  </div>

                  {book.excerpt && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-black">
                        Sample Excerpt / Opening Hook
                      </h3>
                      <blockquote className="p-4 rounded-2xl border-2 border-black bg-slate-50 italic text-xs text-black font-serif leading-relaxed">
                        "{book.excerpt}"
                      </blockquote>
                    </div>
                  )}

                  {book.authorBio && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-black">
                        Author Biography
                      </h3>
                      <p className="text-xs text-black font-medium bg-white p-4 rounded-2xl border-2 border-black">
                        {book.authorBio}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Specification Sidebar */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-black border-b-2 border-black pb-2">
                      Bibliographic Specs
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Pages:</span>
                        <span className="font-mono font-black text-black">{book.pages} pages</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Language:</span>
                        <span className="font-black text-black">{book.language}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Academic Level:</span>
                        <span className="px-2 py-0.5 rounded border border-black font-black text-[10px] bg-slate-100">
                          {book.difficulty || 'Intermediate'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Physical Shelf:</span>
                        <span className="font-mono font-black text-black">{book.locationShelf || 'Main Stacks'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Format:</span>
                        <span className="font-black uppercase text-black">{book.format}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Catalog Version:</span>
                        <span className="px-2 py-0.5 rounded bg-black text-white font-mono font-black text-[10px]">
                          v{book.version || 1}.0
                        </span>
                      </div>
                      {book.lastModifiedBy && (
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-black/70">Last Modified By:</span>
                          <span className="font-black text-black truncate max-w-[120px]">{book.lastModifiedBy}</span>
                        </div>
                      )}
                      {book.lastModifiedAt && (
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-black/70">Modification Date:</span>
                          <span className="font-mono text-[10px] text-black font-bold">
                            {new Date(book.lastModifiedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black/70">Unique ID:</span>
                        <span className="font-mono text-[11px] font-bold text-black">{book.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Tags / Subject Headings */}
                  <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-black border-b-2 border-black pb-2">
                      Subject Headings & Tags
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {book.tags && book.tags.length > 0 ? (
                        book.tags.map(tag => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg border border-black bg-slate-100 text-[10px] font-black text-black"
                          >
                            #{tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-black/60 italic">No semantic tags assigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INVENTORY & COPIES */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
                  <p className="text-[10px] font-black uppercase text-black/70">Total Catalog Copies</p>
                  <p className="text-2xl font-black text-black font-mono">{book.totalCopies}</p>
                  <p className="text-[10px] text-black font-bold">Acquired inventory</p>
                </div>

                <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
                  <p className="text-[10px] font-black uppercase text-black/70">Available on Shelf</p>
                  <p className={`text-2xl font-black font-mono ${book.availableCopies > 0 ? 'text-black' : 'text-red-600'}`}>
                    {book.availableCopies}
                  </p>
                  <p className="text-[10px] text-black font-bold">Ready for loan checkout</p>
                </div>

                <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
                  <p className="text-[10px] font-black uppercase text-black/70">Currently Checked Out</p>
                  <p className="text-2xl font-black text-black font-mono">
                    {Math.max(0, book.totalCopies - book.availableCopies)}
                  </p>
                  <p className="text-[10px] text-black font-bold">Active scholar loans</p>
                </div>

                <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
                  <p className="text-[10px] font-black uppercase text-black/70">Stock Utilization</p>
                  <p className="text-2xl font-black text-black font-mono">
                    {book.totalCopies > 0 ? Math.round(((book.totalCopies - book.availableCopies) / book.totalCopies) * 100) : 0}%
                  </p>
                  <p className="text-[10px] text-black font-bold">Circulation velocity</p>
                </div>
              </div>

              {/* Physical Location Details */}
              <div className="p-6 rounded-2xl border-2 border-black bg-white space-y-4">
                <div className="flex items-center justify-between border-b-2 border-black pb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-black" />
                    <h4 className="text-xs font-black uppercase text-black">Stack Location & Physical Tagging</h4>
                  </div>
                  <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-black text-white">
                    {book.locationShelf || 'Shelf CS-01'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-black">
                  <div className="p-3 rounded-xl border border-black bg-slate-50 space-y-1">
                    <span className="font-bold text-black/70">Barcode Reference:</span>
                    <p className="font-mono font-black text-sm">BAR-{book.isbn.replace(/[^0-9]/g, '').slice(-8)}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-black bg-slate-50 space-y-1">
                    <span className="font-bold text-black/70">Circulation Policy:</span>
                    <p className="font-black">Standard Scholar 14-Day Borrow with Max 2 Renewals</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TOC & CHAPTERS */}
          {activeTab === 'contents' && (
            <div className="space-y-6">
              {book.chapters && book.chapters.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Chapter List */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-black">
                      Chapters ({book.chapters.length})
                    </h4>
                    <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                      {book.chapters.map((ch, idx) => (
                        <button
                          key={ch.id || idx}
                          onClick={() => setSelectedChapterIndex(idx)}
                          className={`w-full text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                            selectedChapterIndex === idx
                              ? 'border-black bg-black text-white font-black'
                              : 'border-black/30 bg-white text-black hover:border-black font-bold'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate">{ch.title}</span>
                            <span className="font-mono text-[10px] shrink-0 ml-2">p. {ch.pageNumber}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chapter Reader Preview */}
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-black">
                        {book.chapters[selectedChapterIndex]?.title || 'Chapter Preview'}
                      </h4>
                      <span className="text-[10px] font-mono font-black text-black">
                        Page {book.chapters[selectedChapterIndex]?.pageNumber}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl border-2 border-black bg-white max-h-80 overflow-y-auto text-xs font-serif leading-relaxed whitespace-pre-line text-black">
                      {book.chapters[selectedChapterIndex]?.content || 'No text content available for this chapter preview.'}
                    </div>
                  </div>
                </div>
              ) : book.tableOfContents && book.tableOfContents.length > 0 ? (
                <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black border-b-2 border-black pb-2">
                    Table of Contents Index
                  </h4>
                  <div className="divide-y divide-black/10">
                    {book.tableOfContents.map((item, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                        <span className="font-bold text-black">{item.title}</span>
                        <span className="font-mono font-black text-black">Page {item.page}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border-2 border-black rounded-2xl bg-slate-50 space-y-2">
                  <FileText className="w-8 h-8 mx-auto text-black/50" />
                  <p className="text-xs font-black text-black">No Digital Chapters or Table of Contents Indexed</p>
                  <p className="text-[11px] text-black/70">You can add chapters or structured page indexes using the Book Editor.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CIRCULATION RECORDS */}
          {activeTab === 'circulation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <h4 className="text-xs font-black uppercase text-black">Circulation History for This Title</h4>
                <span className="text-xs font-mono font-black text-black">{relatedBorrows.length} total logs</span>
              </div>

              {relatedBorrows.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-black font-black uppercase">
                        <th className="pb-2">Scholar Name</th>
                        <th className="pb-2">Borrow Date</th>
                        <th className="pb-2">Due Date</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Fine</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {relatedBorrows.map(rec => (
                        <tr key={rec.id} className="hover:bg-slate-50">
                          <td className="py-2.5 font-bold text-black">{rec.userName}</td>
                          <td className="py-2.5 font-mono text-black">{rec.borrowDate}</td>
                          <td className="py-2.5 font-mono text-black">{rec.dueDate}</td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black ${
                              rec.status === 'borrowed' ? 'bg-white text-black' : rec.status === 'overdue' ? 'bg-black text-white' : 'bg-slate-100 text-black'
                            }`}>
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-2.5 font-mono font-bold text-right text-black">${rec.fineAmount.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center border-2 border-black rounded-2xl bg-slate-50 space-y-1">
                  <Users className="w-7 h-7 mx-auto text-black/50" />
                  <p className="text-xs font-black text-black">No Active or Past Loans on File</p>
                  <p className="text-[11px] text-black/70">This volume is currently resting in pristine state in library storage.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: READER REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 fill-black" />
                  <h4 className="text-xs font-black uppercase text-black">Scholar Community Reviews</h4>
                </div>
                <span className="text-xs font-mono font-black text-black">
                  Avg: {book.rating.toFixed(1)} ★ ({relatedReviews.length} total)
                </span>
              </div>

              {relatedReviews.length > 0 ? (
                <div className="space-y-3">
                  {relatedReviews.map(rev => (
                    <div key={rev.id} className="p-4 rounded-2xl border-2 border-black bg-white space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-xs text-black">{rev.userName}</span>
                          <span className="text-[10px] font-mono text-black/60">{rev.createdAt}</span>
                        </div>
                        <div className="flex items-center text-xs font-black">
                          {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                        </div>
                      </div>
                      <p className="text-xs text-black font-medium">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center border-2 border-black rounded-2xl bg-slate-50 space-y-1">
                  <Star className="w-7 h-7 mx-auto text-black/50" />
                  <p className="text-xs font-black text-black">No Written Reviews Yet</p>
                  <p className="text-[11px] text-black/70">Aggregate rating is established from catalog benchmark ({book.rating} ★).</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-4 sm:p-5 border-t-2 border-black bg-white flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              if (window.confirm(`Are you sure you want to permanently delete "${book.title}"?`)) {
                onClose();
                onDelete(book.id, book.title);
              }
            }}
            className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-red-600 hover:text-black font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Record</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(book);
              }}
              className="px-5 py-2 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Metadata</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
