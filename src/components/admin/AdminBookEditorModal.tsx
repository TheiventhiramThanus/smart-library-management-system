import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  Image as ImageIcon,
  FileText,
  Calendar,
  Building,
  Hash,
  Star,
  CheckCircle2,
  AlertCircle,
  Wand2,
  Flame,
  Bookmark,
  MapPin
} from 'lucide-react';
import { Book, BookStatus, Chapter } from '../../types';
import { CATEGORIES } from '../../data/mockBooks';

interface AdminBookEditorModalProps {
  isOpen: boolean;
  editingBook: Book | null;
  onClose: () => void;
  onSave: (bookData: Omit<Book, 'id'> | (Partial<Book> & { id: string })) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

const COVER_PRESETS = [
  { label: 'CS & Distributed', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
  { label: 'Algorithms & Code', url: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=800&q=80' },
  { label: 'Neural & AI Theory', url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80' },
  { label: 'Vintage Academic', url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80' },
  { label: 'Quantum Physics', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80' },
  { label: 'Architecture & Law', url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80' },
  { label: 'Mathematics Book', url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80' },
  { label: 'Design & Aesthetics', url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80' }
];

const LANGUAGES = ['English', 'German', 'French', 'Spanish', 'Japanese', 'Mandarin', 'Latin', 'Russian'];

export const AdminBookEditorModal: React.FC<AdminBookEditorModalProps> = ({
  isOpen,
  editingBook,
  onClose,
  onSave,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'inventory' | 'media' | 'content' | 'chapters'>('basic');
  
  // Form State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [authorBio, setAuthorBio] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publisher, setPublisher] = useState('Academic University Press');
  const [publishYear, setPublishYear] = useState<number>(2025);
  const [pages, setPages] = useState<number>(380);
  const [language, setLanguage] = useState('English');
  const [category, setCategory] = useState('Technology');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [format, setFormat] = useState<'ebook' | 'physical' | 'audiobook' | 'pdf'>('ebook');
  const [status, setStatus] = useState<BookStatus>('published');
  const [totalCopies, setTotalCopies] = useState<number>(8);
  const [availableCopies, setAvailableCopies] = useState<number>(8);
  const [locationShelf, setLocationShelf] = useState('CS-Shelf-01A');
  const [coverUrl, setCoverUrl] = useState(COVER_PRESETS[0].url);
  const [description, setDescription] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [rating, setRating] = useState<number>(4.8);
  const [reviewCount, setReviewCount] = useState<number>(12);
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [isTrending, setIsTrending] = useState<boolean>(false);
  const [isNewArrival, setIsNewArrival] = useState<boolean>(true);
  
  // Tags State
  const [tags, setTags] = useState<string[]>(['Academic', 'Computer Science', 'Reference']);
  const [newTagInput, setNewTagInput] = useState('');

  // Chapters State
  const [chapters, setChapters] = useState<Chapter[]>([
    {
      id: 'chap-1',
      title: 'Chapter 1: Foundational Principles & Architecture',
      pageNumber: 1,
      content: 'Core conceptual taxonomy and preliminary analytical foundations.'
    }
  ]);

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingBook) {
      setTitle(editingBook.title || '');
      setAuthor(editingBook.author || '');
      setAuthorBio(editingBook.authorBio || '');
      setIsbn(editingBook.isbn || '');
      setPublisher(editingBook.publisher || 'Academic Press');
      setPublishYear(editingBook.publishYear || 2024);
      setPages(editingBook.pages || 350);
      setLanguage(editingBook.language || 'English');
      setCategory(editingBook.category || 'Technology');
      setDifficulty(editingBook.difficulty || 'Intermediate');
      setFormat(editingBook.format || 'ebook');
      setStatus(editingBook.status || 'published');
      setTotalCopies(editingBook.totalCopies ?? 6);
      setAvailableCopies(editingBook.availableCopies ?? 6);
      setLocationShelf(editingBook.locationShelf || 'Main Stacks A-1');
      setCoverUrl(editingBook.coverUrl || COVER_PRESETS[0].url);
      setDescription(editingBook.description || '');
      setExcerpt(editingBook.excerpt || '');
      setRating(editingBook.rating ?? 4.8);
      setReviewCount(editingBook.reviewCount ?? 10);
      setIsFeatured(!!editingBook.isFeatured);
      setIsTrending(!!editingBook.isTrending);
      setIsNewArrival(!!editingBook.isNewArrival);
      setTags(editingBook.tags && editingBook.tags.length > 0 ? [...editingBook.tags] : ['Academic', 'Reference']);
      setChapters(editingBook.chapters && editingBook.chapters.length > 0 ? [...editingBook.chapters] : [
        {
          id: 'chap-1',
          title: 'Chapter 1: Principles & Overview',
          pageNumber: 1,
          content: editingBook.excerpt || 'Initial foundations.'
        }
      ]);
    } else {
      // Reset defaults for creation
      const randomIsbn = `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      setTitle('');
      setAuthor('');
      setAuthorBio('');
      setIsbn(randomIsbn);
      setPublisher('University Academic Press');
      setPublishYear(2025);
      setPages(420);
      setLanguage('English');
      setCategory('Technology');
      setDifficulty('Intermediate');
      setFormat('ebook');
      setStatus('published');
      setTotalCopies(8);
      setAvailableCopies(8);
      setLocationShelf('CS-Tier-02B');
      setCoverUrl(COVER_PRESETS[0].url);
      setDescription('');
      setExcerpt('');
      setRating(4.9);
      setReviewCount(1);
      setIsFeatured(false);
      setIsTrending(false);
      setIsNewArrival(true);
      setTags(['Technology', 'Research', 'Academic']);
      setChapters([
        {
          id: `chap-${Date.now()}-1`,
          title: 'Chapter 1: Introduction and Scope',
          pageNumber: 1,
          content: 'This introductory chapter presents the core tenets and historical context.'
        }
      ]);
    }
    setErrors({});
    setActiveTab('basic');
  }, [editingBook, isOpen]);

  if (!isOpen) return null;

  const handleGenerateIsbn = () => {
    const generated = `978-0${Math.floor(100000000 + Math.random() * 900000000)}`;
    setIsbn(generated);
    onShowToast('ISBN Generated', `Assigned new catalog ISBN: ${generated}`, 'info');
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAddChapter = () => {
    const lastPage = chapters.length > 0 ? chapters[chapters.length - 1].pageNumber + 30 : 1;
    const newChapter: Chapter = {
      id: `chap-${Date.now()}-${chapters.length + 1}`,
      title: `Chapter ${chapters.length + 1}: `,
      pageNumber: lastPage,
      content: ''
    };
    setChapters([...chapters, newChapter]);
  };

  const handleUpdateChapter = (index: number, field: keyof Chapter, val: any) => {
    const updated = [...chapters];
    updated[index] = { ...updated[index], [field]: val };
    setChapters(updated);
  };

  const handleRemoveChapter = (index: number) => {
    if (chapters.length <= 1) {
      onShowToast('Notice', 'At least one chapter outline is recommended.', 'warning');
      return;
    }
    setChapters(chapters.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Title is required.';
    if (!author.trim()) errs.author = 'Author name is required.';
    if (!isbn.trim()) errs.isbn = 'ISBN identifier is required.';
    if (!category.trim()) errs.category = 'Category must be selected.';
    if (publishYear < 1400 || publishYear > 2100) errs.publishYear = 'Enter a valid 4-digit publication year.';
    if (pages <= 0) errs.pages = 'Page count must be greater than 0.';
    if (totalCopies < 0) errs.totalCopies = 'Total copies cannot be negative.';
    if (availableCopies > totalCopies) errs.availableCopies = 'Available copies cannot exceed total copies.';

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      onShowToast('Form Incomplete', 'Please correct the highlighted fields.', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const bookPayload = {
      ...(editingBook ? { id: editingBook.id } : {}),
      title: title.trim(),
      author: author.trim(),
      authorBio: authorBio.trim() || undefined,
      isbn: isbn.trim(),
      publisher: publisher.trim(),
      publishYear: Number(publishYear),
      pages: Number(pages),
      language,
      category,
      difficulty,
      format,
      status,
      totalCopies: Number(totalCopies),
      availableCopies: Number(availableCopies),
      isAvailable: Number(availableCopies) > 0,
      locationShelf: locationShelf.trim(),
      coverUrl: coverUrl.trim() || COVER_PRESETS[0].url,
      description: description.trim() || 'Academic volume with comprehensive theoretical foundations and analysis.',
      excerpt: excerpt.trim() || undefined,
      rating: Number(rating),
      reviewCount: Number(reviewCount),
      isFeatured,
      isTrending,
      isNewArrival,
      tags,
      chapters,
      tableOfContents: chapters.map(ch => ({ title: ch.title, page: ch.pageNumber }))
    };

    onSave(bookPayload as any);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Top Banner */}
        <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border-2 border-black bg-black text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-black">
                {editingBook ? `Edit: ${editingBook.title}` : 'Add New Book to Catalog'}
              </h2>
              <p className="text-xs text-black font-bold">
                {editingBook ? 'Update bibliographic metadata, physical copies & content' : 'Create a fresh catalog entry with full specs'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 border-b-2 border-black bg-slate-50 flex items-center gap-2 overflow-x-auto select-none">
          {[
            { id: 'basic', label: '1. Basic Information', icon: BookOpen },
            { id: 'inventory', label: '2. Publication & Stock', icon: Layers },
            { id: 'media', label: '3. Cover Image & Media', icon: ImageIcon },
            { id: 'content', label: '4. Synopsis & Tags', icon: FileText },
            { id: 'chapters', label: `5. Chapters (${chapters.length})`, icon: Bookmark }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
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

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: BASIC INFORMATION */}
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-black uppercase text-black flex items-center justify-between">
                    <span>Book Title *</span>
                    {errors.title && <span className="text-red-600 normal-case font-bold">{errors.title}</span>}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Designing Data-Intensive Applications"
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black flex items-center justify-between">
                    <span>Author Full Name *</span>
                    {errors.author && <span className="text-red-600 normal-case font-bold">{errors.author}</span>}
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Martin Kleppmann"
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black flex items-center justify-between">
                    <span>ISBN-13 Barcode *</span>
                    <button
                      type="button"
                      onClick={handleGenerateIsbn}
                      className="text-[10px] normal-case font-bold text-black underline flex items-center gap-1 hover:text-black/70 cursor-pointer"
                    >
                      <Wand2 className="w-2.5 h-2.5" /> Auto-Gen
                    </button>
                  </label>
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="e.g. 978-1449373320"
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">
                    Primary Academic Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">
                    Primary Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">
                    Difficulty / Academic Level
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    <option value="Beginner">Beginner (Foundational)</option>
                    <option value="Intermediate">Intermediate (Undergraduate)</option>
                    <option value="Advanced">Advanced (Postgraduate / Research)</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">
                    Author Biography / Background (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={authorBio}
                    onChange={(e) => setAuthorBio(e.target.value)}
                    placeholder="Short biographical notes about the author's scholarship..."
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PUBLICATION & STOCK */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Publisher House</label>
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="e.g. O'Reilly Media / MIT Press"
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Publication Year</label>
                  <input
                    type="number"
                    value={publishYear}
                    onChange={(e) => setPublishYear(Number(e.target.value))}
                    min={1900}
                    max={2030}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Page Count</label>
                  <input
                    type="number"
                    value={pages}
                    onChange={(e) => setPages(Number(e.target.value))}
                    min={1}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Format Type</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as any)}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    <option value="ebook">E-Book (Digital EPUB)</option>
                    <option value="physical">Physical Hardcover / Paperback</option>
                    <option value="audiobook">Audiobook (Digital Audio)</option>
                    <option value="pdf">PDF Document / Whitepaper</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Publishing Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BookStatus)}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    <option value="published">Published (Visible in Catalog)</option>
                    <option value="draft">Draft (Hidden / Unlisted)</option>
                    <option value="archived">Archived (Historical Record)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Shelf Location ID</label>
                  <input
                    type="text"
                    value={locationShelf}
                    onChange={(e) => setLocationShelf(e.target.value)}
                    placeholder="e.g. CS-Tier-04B"
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Total Physical Copies</label>
                  <input
                    type="number"
                    value={totalCopies}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setTotalCopies(v);
                      if (availableCopies > v) setAvailableCopies(v);
                    }}
                    min={0}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Available on Shelf</label>
                  <input
                    type="number"
                    value={availableCopies}
                    onChange={(e) => setAvailableCopies(Number(e.target.value))}
                    min={0}
                    max={totalCopies}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-black">Catalog Rating</label>
                  <input
                    type="number"
                    step="0.1"
                    min={1.0}
                    max={5.0}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              {/* Promo Toggles */}
              <div className="pt-3 border-t-2 border-black grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="p-3.5 rounded-xl border-2 border-black flex items-center justify-between cursor-pointer hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-black" />
                    <div>
                      <p className="text-xs font-black text-black">Featured Title</p>
                      <p className="text-[10px] text-black/70">Show on homepage spotlight</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                  />
                </label>

                <label className="p-3.5 rounded-xl border-2 border-black flex items-center justify-between cursor-pointer hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-black" />
                    <div>
                      <p className="text-xs font-black text-black">Trending Pick</p>
                      <p className="text-[10px] text-black/70">Boost in discovery rankings</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isTrending}
                    onChange={(e) => setIsTrending(e.target.checked)}
                    className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                  />
                </label>

                <label className="p-3.5 rounded-xl border-2 border-black flex items-center justify-between cursor-pointer hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-black" />
                    <div>
                      <p className="text-xs font-black text-black">New Arrival</p>
                      <p className="text-[10px] text-black/70">Display "New" ribbon badge</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: MEDIA & COVER */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Live Preview Box */}
                <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 flex flex-col items-center justify-center space-y-3">
                  <p className="text-xs font-black uppercase text-black">Live Cover Preview</p>
                  <img
                    src={coverUrl || COVER_PRESETS[0].url}
                    alt="Cover preview"
                    className="w-36 h-52 object-cover rounded-xl border-2 border-black shadow-md"
                    onError={(e) => {
                      (e.target as any).src = COVER_PRESETS[0].url;
                    }}
                  />
                  <p className="text-[10px] font-mono text-black font-bold text-center truncate w-full">
                    {title || 'Book Title Preview'}
                  </p>
                </div>

                {/* Cover URL Input & Presets */}
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-black">
                      Cover Image URL (Direct HTTPS)
                    </label>
                    <input
                      type="url"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-black">
                      Or Pick From Curated High-Res Presets
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {COVER_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCoverUrl(preset.url)}
                          className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                            coverUrl === preset.url
                              ? 'border-black bg-black text-white'
                              : 'border-black/30 bg-white text-black hover:border-black'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-16 object-cover rounded-lg border border-black/20 mb-1.5"
                          />
                          <p className="text-[10px] font-black truncate">{preset.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYNOPSIS & TAGS */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-black">
                  Full Editorial Description & Summary *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide an in-depth summary of the book's thesis, scope, and key takeaways..."
                  className="w-full p-3.5 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-black">
                  Short Teaser / Excerpt
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A memorable quotation, opening hook, or thesis statement..."
                  className="w-full p-3.5 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-2 pt-2 border-t-2 border-black">
                <label className="text-xs font-black uppercase text-black">
                  Subject Headings & Semantic Tags
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Type tag (e.g. Distributed Systems, Neural Networks) and press Enter..."
                    className="flex-1 p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white font-black text-xs hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {tags.map(t => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-black bg-slate-100 text-xs font-black text-black"
                    >
                      #{t}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(t)}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CHAPTERS & TOC */}
          {activeTab === 'chapters' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <div>
                  <h4 className="text-xs font-black uppercase text-black">Table of Contents & Digital Chapters</h4>
                  <p className="text-[11px] text-black/70">Structure reading progression and sample excerpt content.</p>
                </div>

                <button
                  type="button"
                  onClick={handleAddChapter}
                  className="px-3 py-1.5 rounded-xl border-2 border-black bg-black text-white font-black text-xs flex items-center gap-1 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Chapter</span>
                </button>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {chapters.map((ch, idx) => (
                  <div key={ch.id || idx} className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-black text-white">
                          #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={ch.title}
                          onChange={(e) => handleUpdateChapter(idx, 'title', e.target.value)}
                          placeholder="Chapter Title..."
                          className="flex-1 p-2 rounded-lg border border-black text-xs font-black text-black focus:outline-none focus:ring-1 focus:ring-black"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-bold text-black/70">Page:</span>
                          <input
                            type="number"
                            value={ch.pageNumber}
                            onChange={(e) => handleUpdateChapter(idx, 'pageNumber', Number(e.target.value))}
                            className="w-16 p-2 rounded-lg border border-black font-mono text-xs font-bold text-black text-center"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveChapter(idx)}
                          className="p-2 rounded-lg border border-black hover:bg-red-50 text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                          title="Delete Chapter"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={ch.content}
                      onChange={(e) => handleUpdateChapter(idx, 'content', e.target.value)}
                      placeholder="Chapter text content or summary..."
                      className="w-full p-2.5 rounded-lg border border-black/40 text-xs font-serif text-black focus:outline-none focus:border-black"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Bottom Buttons */}
          <div className="p-4 sm:p-5 border-t-2 border-black bg-white flex flex-wrap items-center justify-between gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 font-black text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{editingBook ? 'Save Metadata Updates' : 'Commit Book to Catalog'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
