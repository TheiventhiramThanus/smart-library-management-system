import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  Download,
  Upload,
  Trash2,
  Edit2,
  Eye,
  Archive,
  Sparkles,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Layers,
  Star,
  Building,
  Hash,
  Globe,
  Grid,
  List,
  CheckSquare,
  Square,
  ChevronDown,
  X,
  BookmarkCheck,
  Package,
  Layers2,
  FolderOpen
} from 'lucide-react';
import { Book, BookStatus, BorrowRecord, Review } from '../../types';
import { CATEGORIES } from '../../data/mockBooks';
import { useLibrary } from '../../context/LibraryContext';
import { AdminBookDetailsModal } from './AdminBookDetailsModal';
import { AdminAddBookSlideOver } from './AdminAddBookSlideOver';
import { AdminBookImportModal } from './AdminBookImportModal';
import { AdminBookExportModal } from './AdminBookExportModal';

interface AdminBookManagementProps {
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  onAddAuditLog: (event: string, target: string, status?: 'success' | 'warning' | 'info') => void;
}

type SortField = 'title' | 'author' | 'year' | 'rating' | 'available' | 'total' | 'reviews';
type SortOrder = 'asc' | 'desc';

export const AdminBookManagement: React.FC<AdminBookManagementProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const {
    books,
    borrowRecords,
    reviews,
    addBook,
    updateBook,
    deleteBook,
    bulkDeleteBooks,
    bulkUpdateBooks,
    importBooks
  } = useLibrary();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [publisherFilter, setPublisherFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [yearMin, setYearMin] = useState<string>('');
  const [yearMax, setYearMax] = useState<string>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Sorting & View Mode
  const [sortField, setSortField] = useState<SortField>('title');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Selection & Bulk Management
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [showBulkCategoryModal, setShowBulkCategoryModal] = useState(false);
  const [bulkTargetCategory, setBulkTargetCategory] = useState('Technology');
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  // Modals
  const [viewingBook, setViewingBook] = useState<Book | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Single Delete Confirmation
  const [bookToDelete, setBookToDelete] = useState<{ id: string; title: string } | null>(null);

  // Extract unique publishers and languages from books for filter dropdowns
  const uniquePublishers = useMemo(() => {
    const pubSet = new Set(books.map(b => b.publisher).filter(Boolean));
    return Array.from(pubSet).sort();
  }, [books]);

  const uniqueLanguages = useMemo(() => {
    const langSet = new Set(books.map(b => b.language).filter(Boolean));
    return Array.from(langSet).sort();
  }, [books]);

  // Filter and Sort Pipeline
  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q) ||
        (b.tags && b.tags.some(t => t.toLowerCase().includes(q)));

      const matchesCat = categoryFilter === 'All' || b.category === categoryFilter;
      const matchesPublisher = publisherFilter === 'all' || b.publisher === publisherFilter;
      const matchesFormat = formatFilter === 'all' || b.format === formatFilter;
      const matchesLang = languageFilter === 'all' || b.language === languageFilter;

      const currentStatus = b.status || 'published';
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && currentStatus === 'published') ||
        (statusFilter === 'draft' && currentStatus === 'draft') ||
        (statusFilter === 'archived' && currentStatus === 'archived') ||
        (statusFilter === 'featured' && b.isFeatured) ||
        (statusFilter === 'trending' && b.isTrending);

      const matchesYearMin = !yearMin || b.publishYear >= parseInt(yearMin, 10);
      const matchesYearMax = !yearMax || b.publishYear <= parseInt(yearMax, 10);

      const matchesAvail =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'in_stock' && b.availableCopies > 2) ||
        (availabilityFilter === 'low_stock' && b.availableCopies > 0 && b.availableCopies <= 2) ||
        (availabilityFilter === 'out_of_stock' && b.availableCopies === 0);

      return (
        matchesSearch &&
        matchesCat &&
        matchesPublisher &&
        matchesFormat &&
        matchesLang &&
        matchesStatus &&
        matchesYearMin &&
        matchesYearMax &&
        matchesAvail
      );
    }).sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'author':
          comparison = a.author.localeCompare(b.author);
          break;
        case 'year':
          comparison = a.publishYear - b.publishYear;
          break;
        case 'rating':
          comparison = a.rating - b.rating;
          break;
        case 'available':
          comparison = a.availableCopies - b.availableCopies;
          break;
        case 'total':
          comparison = a.totalCopies - b.totalCopies;
          break;
        case 'reviews':
          comparison = a.reviewCount - b.reviewCount;
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [
    books,
    searchQuery,
    categoryFilter,
    publisherFilter,
    formatFilter,
    statusFilter,
    languageFilter,
    yearMin,
    yearMax,
    availabilityFilter,
    sortField,
    sortOrder
  ]);

  // Selected Books Objects
  const selectedBooks = useMemo(() => {
    const set = new Set(selectedBookIds);
    return books.filter(b => set.has(b.id));
  }, [books, selectedBookIds]);

  // Statistics Summary
  const stats = useMemo(() => {
    const totalTitles = books.length;
    const totalPhysicalInventory = books.reduce((acc, b) => acc + b.totalCopies, 0);
    const availableInventory = books.reduce((acc, b) => acc + b.availableCopies, 0);
    const publishedCount = books.filter(b => (b.status || 'published') === 'published').length;
    const draftCount = books.filter(b => b.status === 'draft').length;
    const archivedCount = books.filter(b => b.status === 'archived').length;
    const featuredCount = books.filter(b => b.isFeatured).length;
    const outOfStockCount = books.filter(b => b.availableCopies === 0).length;

    return {
      totalTitles,
      totalPhysicalInventory,
      availableInventory,
      publishedCount,
      draftCount,
      archivedCount,
      featuredCount,
      outOfStockCount
    };
  }, [books]);

  // Selection Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedBookIds(filteredBooks.map(b => b.id));
    } else {
      setSelectedBookIds([]);
    }
  };

  const handleToggleSelectBook = (id: string) => {
    setSelectedBookIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setPublisherFilter('all');
    setFormatFilter('all');
    setStatusFilter('all');
    setLanguageFilter('all');
    setYearMin('');
    setYearMax('');
    setAvailabilityFilter('all');
    onShowToast('Filters Reset', 'Catalog search filters cleared to default view.', 'info');
  };

  // Quick Row Actions
  const handleToggleStatus = (id: string, newStatus: BookStatus) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    updateBook(id, { status: newStatus });
    onShowToast('Status Updated', `"${book.title}" marked as ${newStatus}.`, 'success');
    onAddAuditLog('Book Status Modified', `${book.title} -> ${newStatus}`, 'info');
    if (viewingBook?.id === id) {
      setViewingBook(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleToggleFeatured = (id: string) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    const nextVal = !book.isFeatured;
    updateBook(id, { isFeatured: nextVal });
    onShowToast(
      nextVal ? 'Featured Added' : 'Featured Removed',
      `"${book.title}" ${nextVal ? 'will appear on spotlight shelves.' : 'removed from spotlight.'}`,
      'success'
    );
    onAddAuditLog('Featured Toggle', `${book.title} (${nextVal ? 'Featured' : 'Standard'})`, 'info');
    if (viewingBook?.id === id) {
      setViewingBook(prev => prev ? { ...prev, isFeatured: nextVal } : null);
    }
  };

  const handleToggleTrending = (id: string) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    const nextVal = !book.isTrending;
    updateBook(id, { isTrending: nextVal });
    onShowToast(
      nextVal ? 'Trending Pick' : 'Trending Removed',
      `"${book.title}" ${nextVal ? 'boosted in trending index.' : 'removed from trending.'}`,
      'success'
    );
    onAddAuditLog('Trending Toggle', `${book.title} (${nextVal ? 'Trending' : 'Standard'})`, 'info');
    if (viewingBook?.id === id) {
      setViewingBook(prev => prev ? { ...prev, isTrending: nextVal } : null);
    }
  };

  const handleDeleteBook = (id: string, title: string) => {
    deleteBook(id);
    setSelectedBookIds(prev => prev.filter(item => item !== id));
    onShowToast('Book Deleted', `Removed "${title}" from catalog inventory.`, 'warning');
    onAddAuditLog('Book Deleted', title, 'warning');
    setBookToDelete(null);
  };

  // Bulk Operations
  const handleBulkDelete = () => {
    if (selectedBookIds.length === 0) return;
    bulkDeleteBooks(selectedBookIds);
    onShowToast('Bulk Deletion Complete', `Permanently removed ${selectedBookIds.length} titles from catalog.`, 'warning');
    onAddAuditLog('Bulk Delete Executed', `${selectedBookIds.length} volumes deleted`, 'warning');
    setSelectedBookIds([]);
    setShowBulkDeleteConfirm(false);
  };

  const handleBulkStatusChange = (status: BookStatus) => {
    if (selectedBookIds.length === 0) return;
    bulkUpdateBooks(selectedBookIds, { status });
    onShowToast('Bulk Status Updated', `Updated ${selectedBookIds.length} books to status "${status}".`, 'success');
    onAddAuditLog('Bulk Status Modified', `${selectedBookIds.length} titles -> ${status}`, 'info');
    setSelectedBookIds([]);
  };

  const handleBulkCategoryApply = () => {
    if (selectedBookIds.length === 0) return;
    bulkUpdateBooks(selectedBookIds, { category: bulkTargetCategory });
    onShowToast('Category Reassigned', `Updated ${selectedBookIds.length} books to "${bulkTargetCategory}".`, 'success');
    onAddAuditLog('Bulk Category Modified', `${selectedBookIds.length} titles -> ${bulkTargetCategory}`, 'info');
    setShowBulkCategoryModal(false);
    setSelectedBookIds([]);
  };

  const handleBulkFeatureToggle = (isFeatured: boolean) => {
    if (selectedBookIds.length === 0) return;
    bulkUpdateBooks(selectedBookIds, { isFeatured });
    onShowToast('Bulk Featured Updated', `Set featured=${isFeatured} for ${selectedBookIds.length} books.`, 'success');
    onAddAuditLog('Bulk Featured Modified', `${selectedBookIds.length} titles`, 'info');
    setSelectedBookIds([]);
  };

  const handleBulkTrendingToggle = (isTrending: boolean) => {
    if (selectedBookIds.length === 0) return;
    bulkUpdateBooks(selectedBookIds, { isTrending });
    onShowToast('Bulk Trending Updated', `Set trending=${isTrending} for ${selectedBookIds.length} books.`, 'success');
    onAddAuditLog('Bulk Trending Modified', `${selectedBookIds.length} titles`, 'info');
    setSelectedBookIds([]);
  };

  return (
    <div className="space-y-6">
      {/* Top Inventory Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Catalog Titles</p>
          <p className="text-xl sm:text-2xl font-black text-black font-mono">{stats.totalTitles}</p>
          <p className="text-[10px] text-black font-bold">{stats.publishedCount} published</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Total Physical Copies</p>
          <p className="text-xl sm:text-2xl font-black text-black font-mono">{stats.totalPhysicalInventory}</p>
          <p className="text-[10px] text-black font-bold">{stats.availableInventory} in stock</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Draft / Unpublished</p>
          <p className="text-xl sm:text-2xl font-black text-black font-mono">{stats.draftCount}</p>
          <p className="text-[10px] text-black font-bold">Unlisted volumes</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Archived Records</p>
          <p className="text-xl sm:text-2xl font-black text-black font-mono">{stats.archivedCount}</p>
          <p className="text-[10px] text-black font-bold">Historical archive</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Featured Spotlight</p>
          <p className="text-xl sm:text-2xl font-black text-black font-mono">{stats.featuredCount}</p>
          <p className="text-[10px] text-black font-bold">Homepage hero titles</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-1">
          <p className="text-[10px] font-black uppercase text-black/70">Out of Stock</p>
          <p className={`text-xl sm:text-2xl font-black font-mono ${stats.outOfStockCount > 0 ? 'text-red-600' : 'text-black'}`}>
            {stats.outOfStockCount}
          </p>
          <p className="text-[10px] text-black font-bold">0 copies on shelf</p>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        {/* Top Action Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-black text-white border-2 border-black">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-black tracking-tight">
                Central Book Catalog & Inventory Management
              </h3>
            </div>
            <p className="text-xs text-black font-bold mt-1">
              Curate bibliographic records, physical stock copies, publication statuses, and digital chapters.
            </p>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Import CSV or JSON"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>

            <button
              onClick={() => setIsExportOpen(true)}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Export formatted catalog"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <button
              onClick={() => {
                setEditingBook(null);
                setIsEditorOpen(true);
              }}
              className="px-4 py-2 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 text-xs font-black flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Book</span>
            </button>
          </div>
        </div>

        {/* Search & Quick Filters Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, ISBN, publisher, or tags..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/50 hover:text-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Filter Selectors & View Toggle */}
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.slice(1).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
                <option value="featured">Featured Picks</option>
                <option value="trending">Trending Only</option>
              </select>

              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="ebook">E-Book</option>
                <option value="physical">Physical</option>
                <option value="audiobook">Audiobook</option>
                <option value="pdf">PDF Document</option>
              </select>

              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`px-3 py-2 rounded-xl border-2 border-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer ${
                  showAdvancedFilters ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              {/* View Mode Switcher */}
              <div className="flex items-center border-2 border-black rounded-xl overflow-hidden bg-white">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 transition-colors cursor-pointer ${
                    viewMode === 'table' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                  }`}
                  title="Dense Table View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 transition-colors cursor-pointer ${
                    viewMode === 'grid' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                  }`}
                  title="Card Grid View"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Advanced Collapsible Filter Panel */}
          {showAdvancedFilters && (
            <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 animate-in fade-in duration-150">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black">Publisher House</label>
                <select
                  value={publisherFilter}
                  onChange={(e) => setPublisherFilter(e.target.value)}
                  className="w-full p-2 rounded-xl border border-black bg-white text-xs font-bold text-black"
                >
                  <option value="all">All Publishers ({uniquePublishers.length})</option>
                  {uniquePublishers.map(pub => (
                    <option key={pub} value={pub}>{pub}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black">Language</label>
                <select
                  value={languageFilter}
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  className="w-full p-2 rounded-xl border border-black bg-white text-xs font-bold text-black"
                >
                  <option value="all">All Languages ({uniqueLanguages.length})</option>
                  {uniqueLanguages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black">Stock Availability</label>
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value as any)}
                  className="w-full p-2 rounded-xl border border-black bg-white text-xs font-bold text-black"
                >
                  <option value="all">All Stock Levels</option>
                  <option value="in_stock">In Stock (&gt;2 copies)</option>
                  <option value="low_stock">Low Stock (1–2 copies)</option>
                  <option value="out_of_stock">Out of Stock (0 copies)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black">Publication Year Range</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder="Min"
                    value={yearMin}
                    onChange={(e) => setYearMin(e.target.value)}
                    className="w-1/2 p-2 rounded-xl border border-black bg-white font-mono text-xs font-bold text-black text-center"
                  />
                  <span className="text-black/50 font-bold">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={yearMax}
                    onChange={(e) => setYearMax(e.target.value)}
                    className="w-1/2 p-2 rounded-xl border border-black bg-white font-mono text-xs font-bold text-black text-center"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 md:col-span-4 flex items-center justify-between pt-2 border-t border-black/20">
                <span className="text-xs font-bold text-black">
                  Found <span className="font-black font-mono">{filteredBooks.length}</span> matching volumes out of {books.length} total
                </span>

                <button
                  onClick={handleResetFilters}
                  className="text-xs font-black text-black underline flex items-center gap-1 hover:text-black/70 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky / Active Bulk Actions Toolbar */}
        {selectedBookIds.length > 0 && (
          <div className="p-3.5 rounded-2xl border-2 border-black bg-black text-white flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-black px-2.5 py-1 rounded bg-white text-black">
                {selectedBookIds.length} SELECTED
              </span>
              <p className="text-xs font-bold text-white/90 hidden sm:inline">
                Apply batch actions across catalog
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleBulkStatusChange('published')}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Publish All
              </button>

              <button
                onClick={() => handleBulkStatusChange('draft')}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Unpublish
              </button>

              <button
                onClick={() => handleBulkStatusChange('archived')}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Archive
              </button>

              <button
                onClick={() => setShowBulkCategoryModal(true)}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Update Category
              </button>

              <button
                onClick={() => handleBulkFeatureToggle(true)}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Feature
              </button>

              <button
                onClick={() => handleBulkTrendingToggle(true)}
                className="px-3 py-1.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white text-white hover:text-black text-xs font-black transition-colors cursor-pointer"
              >
                Mark Trending
              </button>

              <button
                onClick={() => setShowBulkDeleteConfirm(true)}
                className="px-3 py-1.5 rounded-xl border border-red-500 bg-red-600 hover:bg-red-700 text-white text-xs font-black flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                onClick={() => setSelectedBookIds([])}
                className="p-1.5 text-white/70 hover:text-white cursor-pointer ml-1"
                title="Clear selection"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* VIEW MODE 1: DATA TABLE */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                  <th className="pb-3 pl-2 w-8">
                    <input
                      type="checkbox"
                      checked={filteredBooks.length > 0 && selectedBookIds.length === filteredBooks.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th
                    onClick={() => {
                      if (sortField === 'title') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortField('title'); setSortOrder('asc'); }
                    }}
                    className="pb-3 pl-2 cursor-pointer select-none hover:text-black/70"
                  >
                    <div className="flex items-center gap-1">
                      <span>Cover & Title</span>
                      <ArrowUpDown className="w-3 h-3 text-black/50" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (sortField === 'author') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortField('author'); setSortOrder('asc'); }
                    }}
                    className="pb-3 cursor-pointer select-none hover:text-black/70"
                  >
                    <div className="flex items-center gap-1">
                      <span>Author</span>
                      <ArrowUpDown className="w-3 h-3 text-black/50" />
                    </div>
                  </th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">ISBN</th>
                  <th
                    onClick={() => {
                      if (sortField === 'year') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortField('year'); setSortOrder('asc'); }
                    }}
                    className="pb-3 cursor-pointer select-none hover:text-black/70"
                  >
                    <div className="flex items-center gap-1">
                      <span>Year / Pub</span>
                      <ArrowUpDown className="w-3 h-3 text-black/50" />
                    </div>
                  </th>
                  <th className="pb-3">Format</th>
                  <th
                    onClick={() => {
                      if (sortField === 'available') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortField('available'); setSortOrder('asc'); }
                    }}
                    className="pb-3 cursor-pointer select-none hover:text-black/70"
                  >
                    <div className="flex items-center gap-1">
                      <span>Availability</span>
                      <ArrowUpDown className="w-3 h-3 text-black/50" />
                    </div>
                  </th>
                  <th
                    onClick={() => {
                      if (sortField === 'rating') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortField('rating'); setSortOrder('asc'); }
                    }}
                    className="pb-3 cursor-pointer select-none hover:text-black/70"
                  >
                    <div className="flex items-center gap-1">
                      <span>Rating</span>
                      <ArrowUpDown className="w-3 h-3 text-black/50" />
                    </div>
                  </th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 pr-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10">
                {filteredBooks.map(book => {
                  const isSelected = selectedBookIds.includes(book.id);
                  const currentStatus = book.status || 'published';
                  return (
                    <tr
                      key={book.id}
                      className={`hover:bg-slate-100 transition-colors ${
                        isSelected ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <td className="py-3 pl-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectBook(book.id)}
                          className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                        />
                      </td>

                      <td className="py-3 pl-2">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="w-10 h-14 object-cover rounded-lg border border-black shadow-xs shrink-0 cursor-pointer"
                              onClick={() => setViewingBook(book)}
                            />
                            {book.isFeatured && (
                              <span className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-black text-white border border-black" title="Featured">
                                <Sparkles className="w-2.5 h-2.5 fill-white" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <button
                              onClick={() => setViewingBook(book)}
                              className="font-black text-black text-left hover:underline truncate block w-full cursor-pointer text-xs"
                            >
                              {book.title}
                            </button>
                            <div className="flex items-center gap-1.5 pt-0.5">
                              {book.edition && (
                                <span className="text-[10px] text-black/60 font-medium">
                                  {book.edition}
                                </span>
                              )}
                              {book.isTrending && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase text-black">
                                  <Flame className="w-2.5 h-2.5 fill-black" /> Trending
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 font-bold text-black">{book.author}</td>

                      <td className="py-3 font-bold text-black">
                        <span className="px-2 py-0.5 rounded-md border border-black bg-white font-black text-[10px] whitespace-nowrap">
                          {book.category}
                        </span>
                      </td>

                      <td className="py-3 font-mono font-bold text-black whitespace-nowrap">{book.isbn}</td>

                      <td className="py-3 text-black">
                        <p className="font-mono font-black">{book.publishYear}</p>
                        <p className="text-[10px] text-black/70 font-medium truncate max-w-[120px]">{book.publisher}</p>
                      </td>

                      <td className="py-3 font-black text-black">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-slate-100">
                          {book.format}
                        </span>
                      </td>

                      <td className="py-3 font-mono text-black">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-black ${
                              book.availableCopies === 0
                                ? 'text-red-600 line-through'
                                : book.availableCopies <= 2
                                ? 'text-amber-800'
                                : 'text-black'
                            }`}
                          >
                            {book.availableCopies} / {book.totalCopies}
                          </span>
                        </div>
                        <p className="text-[9px] text-black/60 font-mono">{book.locationShelf || 'Main'}</p>
                      </td>

                      <td className="py-3 font-black text-black whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-black" />
                          <span>{book.rating.toFixed(1)}</span>
                          <span className="text-[10px] text-black/60">({book.reviewCount})</span>
                        </span>
                      </td>

                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border border-black whitespace-nowrap ${
                            currentStatus === 'published'
                              ? 'bg-black text-white'
                              : currentStatus === 'draft'
                              ? 'bg-slate-200 text-black'
                              : 'bg-white text-black border-dashed'
                          }`}
                        >
                          {currentStatus}
                        </span>
                      </td>

                      <td className="py-3 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewingBook(book)}
                            className="p-1.5 rounded-lg border border-black hover:bg-slate-200 text-black transition-colors cursor-pointer"
                            title="View Book Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              setEditingBook(book);
                              setIsEditorOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-black hover:bg-slate-200 text-black transition-colors cursor-pointer"
                            title="Edit Book Metadata"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleFeatured(book.id)}
                            className={`p-1.5 rounded-lg border border-black transition-colors cursor-pointer ${
                              book.isFeatured ? 'bg-black text-white' : 'hover:bg-slate-200 text-black'
                            }`}
                            title={book.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              const nextStatus: BookStatus = currentStatus === 'published' ? 'draft' : 'published';
                              handleToggleStatus(book.id, nextStatus);
                            }}
                            className="p-1.5 rounded-lg border border-black hover:bg-slate-200 text-black transition-colors cursor-pointer"
                            title={currentStatus === 'published' ? 'Unpublish Book' : 'Publish Book'}
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setBookToDelete({ id: book.id, title: book.title })}
                            className="p-1.5 rounded-lg border border-black hover:bg-red-100 text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                            title="Delete Book"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredBooks.length === 0 && (
              <div className="p-12 text-center border-2 border-dashed border-black/30 rounded-2xl my-4 space-y-2">
                <BookOpen className="w-8 h-8 mx-auto text-black/50" />
                <p className="text-xs font-black text-black">No Catalog Titles Matching Active Query</p>
                <p className="text-[11px] text-black/70">Try adjusting search parameters or clear filters.</p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-1.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer mt-2"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        ) : (
          /* VIEW MODE 2: CARD GRID */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredBooks.map(book => {
              const isSelected = selectedBookIds.includes(book.id);
              const currentStatus = book.status || 'published';
              return (
                <div
                  key={book.id}
                  className={`p-4 rounded-2xl border-2 border-black bg-white flex flex-col justify-between space-y-3 transition-all ${
                    isSelected ? 'ring-2 ring-black bg-slate-50' : 'hover:shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectBook(book.id)}
                        className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer mt-1"
                      />

                      <div className="flex items-center gap-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border border-black ${
                            currentStatus === 'published'
                              ? 'bg-black text-white'
                              : 'bg-slate-100 text-black'
                          }`}
                        >
                          {currentStatus}
                        </span>
                        {book.isFeatured && (
                          <span className="p-0.5 rounded bg-black text-white border border-black" title="Featured">
                            <Sparkles className="w-2.5 h-2.5 fill-white" />
                          </span>
                        )}
                        {book.isTrending && (
                          <span className="p-0.5 rounded bg-black text-white border border-black" title="Trending">
                            <Flame className="w-2.5 h-2.5 fill-white" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        onClick={() => setViewingBook(book)}
                        className="w-16 h-22 object-cover rounded-xl border border-black shadow-xs shrink-0 cursor-pointer"
                      />
                      <div className="min-w-0 space-y-1">
                        <button
                          onClick={() => setViewingBook(book)}
                          className="font-black text-xs text-black text-left hover:underline line-clamp-2"
                        >
                          {book.title}
                        </button>
                        <p className="text-[11px] text-black font-bold truncate">By {book.author}</p>
                        <span className="inline-block px-1.5 py-0.5 rounded border border-black text-[9px] font-black bg-slate-50">
                          {book.category}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-black/10 pt-2 text-black">
                      <div>
                        <span className="text-black/60 font-sans font-bold">ISBN: </span>
                        <span className="font-bold truncate">{book.isbn.slice(-8)}</span>
                      </div>
                      <div>
                        <span className="text-black/60 font-sans font-bold">Stock: </span>
                        <span className="font-black">{book.availableCopies}/{book.totalCopies}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t-2 border-black pt-2.5">
                    <div className="flex items-center gap-1 text-xs font-black text-black">
                      <Star className="w-3 h-3 fill-black" />
                      <span>{book.rating.toFixed(1)}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setViewingBook(book)}
                        className="p-1.5 rounded-lg border border-black hover:bg-slate-100 text-black cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingBook(book);
                          setIsEditorOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-black hover:bg-slate-100 text-black cursor-pointer"
                        title="Edit Book"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setBookToDelete({ id: book.id, title: book.title })}
                        className="p-1.5 rounded-lg border border-black hover:bg-red-50 text-red-600 cursor-pointer"
                        title="Delete Book"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Summary */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t-2 border-black text-xs font-black text-black">
          <span className="font-mono">
            Displaying {filteredBooks.length} of {books.length} volumes in active index
          </span>
          <span className="text-black/60 font-bold">
            Standard 13-digit ISBN & AACR2 Metadata Standard
          </span>
        </div>
      </div>

      {/* MODAL 1: BOOK DETAILS DOSSIER */}
      <AdminBookDetailsModal
        book={viewingBook}
        isOpen={!!viewingBook}
        onClose={() => setViewingBook(null)}
        onEdit={(book) => {
          setEditingBook(book);
          setIsEditorOpen(true);
        }}
        onDelete={(id, title) => handleDeleteBook(id, title)}
        onToggleStatus={handleToggleStatus}
        onToggleFeatured={handleToggleFeatured}
        onToggleTrending={handleToggleTrending}
        borrowRecords={borrowRecords}
        reviews={reviews}
        onShowToast={onShowToast}
      />

      {/* SLIDE-OVER DRAWER: ADD & EDIT BOOK WITH METADATA, MEDIA, AVAILABILITY & SEO */}
      <AdminAddBookSlideOver
        isOpen={isEditorOpen}
        initialBook={editingBook}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingBook(null);
        }}
        onSave={(data, actionType) => {
          if ('id' in data && data.id) {
            updateBook(data.id, data);
            onShowToast(
              actionType === 'draft' ? 'Draft Updated' : 'Book Updated',
              `Successfully updated "${data.title}".`,
              'success'
            );
            onAddAuditLog('Catalog Record Updated', data.title || 'Book', 'info');
          } else {
            addBook(data as any);
            onShowToast(
              actionType === 'draft'
                ? 'Draft Created'
                : actionType === 'schedule'
                ? 'Publication Scheduled'
                : 'Book Published',
              `Added "${data.title}" to catalog.`,
              'success'
            );
            onAddAuditLog(
              actionType === 'draft' ? 'Catalog Draft Created' : 'Catalog Record Published',
              data.title || 'Book',
              'success'
            );
          }
        }}
        onShowToast={onShowToast}
      />

      {/* MODAL 3: BATCH IMPORT CSV/JSON */}
      <AdminBookImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={(newBooks) => {
          importBooks(newBooks);
          onAddAuditLog('Batch Catalog Ingest', `${newBooks.length} titles imported`, 'success');
        }}
        existingBooks={books}
        onShowToast={onShowToast}
      />

      {/* MODAL 4: BATCH EXPORT CSV/JSON */}
      <AdminBookExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        allBooks={books}
        filteredBooks={filteredBooks}
        selectedBooks={selectedBooks}
        onShowToast={onShowToast}
      />

      {/* MODAL 5: BULK CATEGORY UPDATE */}
      {showBulkCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-sm font-black text-black uppercase">
                Bulk Update Category ({selectedBookIds.length} Books)
              </h3>
              <button onClick={() => setShowBulkCategoryModal(false)}>
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-black">Target Academic Category</label>
              <select
                value={bulkTargetCategory}
                onChange={(e) => setBulkTargetCategory(e.target.value)}
                className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black cursor-pointer"
              >
                {CATEGORIES.slice(1).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                onClick={() => setShowBulkCategoryModal(false)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkCategoryApply}
                className="px-4 py-2 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
              >
                Apply Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: BULK DELETE CONFIRMATION */}
      {showBulkDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2 rounded-xl border-2 border-black bg-red-100 text-red-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-black uppercase">Confirm Bulk Deletion</h3>
                <p className="text-xs text-black/70 font-bold">Irreversible catalog removal</p>
              </div>
            </div>

            <p className="text-xs text-black font-medium">
              You are about to permanently delete <span className="font-black font-mono">{selectedBookIds.length}</span> titles from the central database. This will also clear active loan references and shelf records.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                onClick={() => setShowBulkDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-4 py-2 rounded-xl border-2 border-black bg-red-600 text-white text-xs font-black hover:bg-red-700 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete {selectedBookIds.length} Books</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: SINGLE DELETE CONFIRMATION */}
      {bookToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2 rounded-xl border-2 border-black bg-red-100 text-red-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-black uppercase">Delete Book</h3>
                <p className="text-xs text-black/70 font-bold">Catalog inventory removal</p>
              </div>
            </div>

            <p className="text-xs text-black font-medium">
              Are you sure you want to permanently delete <span className="font-black">"{bookToDelete.title}"</span>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                onClick={() => setBookToDelete(null)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteBook(bookToDelete.id, bookToDelete.title)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-red-600 text-white text-xs font-black hover:bg-red-700 cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
