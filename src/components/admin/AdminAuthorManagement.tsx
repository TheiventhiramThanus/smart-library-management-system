import React, { useState, useMemo } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { Author, Book } from '../../types';
import { AdminAuthorAnalytics } from './AdminAuthorAnalytics';
import { AdminAuthorModal } from './AdminAuthorModal';
import { AdminAuthorBooksModal } from './AdminAuthorBooksModal';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Power,
  Star,
  Globe,
  Filter,
  ArrowUpDown,
  Download,
  CheckCircle2,
  AlertTriangle,
  X,
  LayoutGrid,
  List,
  Eye,
  Sparkles,
  Award,
  MoreVertical,
  ExternalLink,
  ChevronDown,
  RefreshCw,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

interface AdminAuthorManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'info') => void;
  onSelectBook?: (bookId: string) => void;
  onOpenAddBookWithAuthor?: (authorName: string) => void;
}

export const AdminAuthorManagement: React.FC<AdminAuthorManagementProps> = ({
  onShowToast,
  onAddAuditLog,
  onSelectBook,
  onOpenAddBookWithAuthor
}) => {
  const {
    authors,
    books,
    addAuthor,
    updateAuthor,
    deleteAuthor,
    toggleAuthorStatus,
    bulkDeleteAuthors,
    bulkUpdateAuthors
  } = useLibrary();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'deactivated'>('all');
  const [genreFilter, setGenreFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'popularity' | 'books' | 'rating' | 'reads' | 'name-asc' | 'name-desc'>('popularity');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showAnalytics, setShowAnalytics] = useState(true);

  // Selection & Bulk Operations State
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<string[]>([]);

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [viewingBooksAuthor, setViewingBooksAuthor] = useState<Author | null>(null);
  const [authorToDelete, setAuthorToDelete] = useState<Author | null>(null);
  const [bioPreviewAuthor, setBioPreviewAuthor] = useState<Author | null>(null);

  // Extract unique countries
  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    authors.forEach(a => {
      const c = a.country || a.nationality || 'International';
      c.split('&').forEach(part => set.add(part.trim()));
    });
    return ['All', ...Array.from(set).sort()];
  }, [authors]);

  // Extract unique genres
  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    authors.forEach(a => {
      (a.genres || []).forEach(g => set.add(g));
    });
    return ['All', ...Array.from(set).sort()];
  }, [authors]);

  // Filtered & Sorted Author List
  const filteredAuthors = useMemo(() => {
    return authors
      .filter(a => {
        // Search query
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.bio.toLowerCase().includes(q) ||
          (a.country && a.country.toLowerCase().includes(q)) ||
          (a.affiliation && a.affiliation.toLowerCase().includes(q)) ||
          (a.role && a.role.toLowerCase().includes(q)) ||
          (a.genres && a.genres.some(g => g.toLowerCase().includes(q))) ||
          (a.notableWorks && a.notableWorks.some(w => w.toLowerCase().includes(q)));

        // Country filter
        const matchesCountry =
          countryFilter === 'All' ||
          (a.country && a.country.toLowerCase().includes(countryFilter.toLowerCase())) ||
          (a.nationality && a.nationality.toLowerCase().includes(countryFilter.toLowerCase()));

        // Status filter
        const isActive = a.isActive !== false;
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'active' && isActive) ||
          (statusFilter === 'deactivated' && !isActive);

        // Genre filter
        const matchesGenre =
          genreFilter === 'All' ||
          (a.genres && a.genres.includes(genreFilter)) ||
          (a.categories && a.categories.includes(genreFilter));

        return matchesSearch && matchesCountry && matchesStatus && matchesGenre;
      })
      .sort((a, b) => {
        const aWorks = a.totalBooks || (a.notableWorks ? a.notableWorks.length : 1);
        const bWorks = b.totalBooks || (b.notableWorks ? b.notableWorks.length : 1);

        switch (sortBy) {
          case 'popularity':
            return (b.followersCount || 0) - (a.followersCount || 0);
          case 'books':
            return bWorks - aWorks;
          case 'rating':
            return b.rating - a.rating;
          case 'reads':
            return (b.totalReads || 0) - (a.totalReads || 0);
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          default:
            return 0;
        }
      });
  }, [authors, searchQuery, countryFilter, statusFilter, genreFilter, sortBy]);

  // Helper to count catalog books for an author
  const getCatalogBookCount = (authorName: string) => {
    const authorLower = authorName.toLowerCase();
    return books.filter(b => 
      b.author.toLowerCase().includes(authorLower) || 
      authorLower.includes(b.author.toLowerCase())
    ).length;
  };

  // Actions
  const handleOpenAdd = () => {
    setEditingAuthor(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (author: Author) => {
    setEditingAuthor(author);
    setIsModalOpen(true);
  };

  const handleSaveAuthor = (authorData: Partial<Author>) => {
    if (editingAuthor) {
      updateAuthor(editingAuthor.id, authorData);
      onShowToast('Author Updated', `"${authorData.name}" profile saved successfully.`, 'success');
      if (onAddAuditLog) {
        onAddAuditLog('Author Profile Updated', authorData.name || 'Author', 'success');
      }
    } else {
      addAuthor(authorData as any);
      onShowToast('Author Registered', `"${authorData.name}" added to author directory.`, 'success');
      if (onAddAuditLog) {
        onAddAuditLog('New Author Registered', authorData.name || 'Author', 'success');
      }
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!authorToDelete) return;
    deleteAuthor(authorToDelete.id);
    onShowToast('Author Removed', `"${authorToDelete.name}" deleted from database.`, 'warning');
    if (onAddAuditLog) {
      onAddAuditLog('Author Deleted', authorToDelete.name, 'warning');
    }
    setSelectedAuthorIds(prev => prev.filter(id => id !== authorToDelete.id));
    setAuthorToDelete(null);
  };

  const handleToggleStatus = (author: Author) => {
    toggleAuthorStatus(author.id);
    const nextStatus = author.isActive === false ? 'Activated' : 'Deactivated';
    onShowToast(`Author ${nextStatus}`, `"${author.name}" status changed to ${nextStatus.toUpperCase()}.`, 'info');
    if (onAddAuditLog) {
      onAddAuditLog('Author Status Toggled', `${author.name} -> ${nextStatus}`, 'info');
    }
  };

  const handleSelectAll = () => {
    if (selectedAuthorIds.length === filteredAuthors.length) {
      setSelectedAuthorIds([]);
    } else {
      setSelectedAuthorIds(filteredAuthors.map(a => a.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedAuthorIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkActivate = () => {
    bulkUpdateAuthors(selectedAuthorIds, { isActive: true });
    onShowToast('Bulk Activated', `${selectedAuthorIds.length} authors activated.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Bulk Author Activation', `${selectedAuthorIds.length} authors`, 'success');
    }
    setSelectedAuthorIds([]);
  };

  const handleBulkDeactivate = () => {
    bulkUpdateAuthors(selectedAuthorIds, { isActive: false });
    onShowToast('Bulk Deactivated', `${selectedAuthorIds.length} authors deactivated.`, 'info');
    if (onAddAuditLog) {
      onAddAuditLog('Bulk Author Deactivation', `${selectedAuthorIds.length} authors`, 'info');
    }
    setSelectedAuthorIds([]);
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedAuthorIds.length} selected authors?`)) {
      bulkDeleteAuthors(selectedAuthorIds);
      onShowToast('Bulk Deleted', `${selectedAuthorIds.length} authors removed.`, 'warning');
      if (onAddAuditLog) {
        onAddAuditLog('Bulk Author Deletion', `${selectedAuthorIds.length} authors`, 'warning');
      }
      setSelectedAuthorIds([]);
    }
  };

  const handleExportAuthorsCSV = () => {
    const exportList = selectedAuthorIds.length > 0
      ? authors.filter(a => selectedAuthorIds.includes(a.id))
      : filteredAuthors;

    const headers = 'ID,Name,Role,Country,Affiliation,Rating,Followers,Total Books,Total Reads,Status,Most Popular Book\n';
    const rows = exportList
      .map(a =>
        `"${a.id}","${a.name}","${a.role || ''}","${a.country || a.nationality || ''}","${a.affiliation || ''}",${a.rating},${a.followersCount || 0},${a.totalBooks || 1},${a.totalReads || 0},"${a.isActive !== false ? 'Active' : 'Deactivated'}","${a.mostPopularBook || ''}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SmartLibrary_Authors_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    onShowToast('Export Generated', `Exported ${exportList.length} authors to CSV file.`, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Top Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-black text-black">✍️ Author Management Hub</span>
            <span className="px-2.5 py-0.5 rounded-full bg-black text-white text-[11px] font-mono font-black">
              {authors.length} Verified
            </span>
          </div>
          <p className="text-xs sm:text-sm text-black font-semibold mt-1">
            Directory of scholarly authors, verified faculty contributors, geographic origin, and bibliometrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAnalytics(!showAnalytics)}
            className={`px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 ${
              showAnalytics ? 'bg-black text-white' : 'bg-white text-black hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{showAnalytics ? 'Hide Analytics' : 'Show Analytics'}</span>
          </button>

          <button
            onClick={handleExportAuthorsCSV}
            className="px-3.5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Author</span>
          </button>
        </div>
      </div>

      {/* Author Analytics Section */}
      {showAnalytics && (
        <div className="transition-all duration-300">
          <AdminAuthorAnalytics
            authors={authors}
            books={books}
            onSelectAuthor={(id) => {
              const matched = authors.find(a => a.id === id);
              if (matched) setViewingBooksAuthor(matched);
            }}
            onSelectBook={onSelectBook}
          />
        </div>
      )}

      {/* Search, Filter & View Controls */}
      <div className="p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search author by name, biography keywords, country, affiliation, or works..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black placeholder:text-black/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-100 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-black" />
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Country filter */}
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-black shrink-0" />
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="All">All Countries</option>
                {availableCountries.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="deactivated">Deactivated Only</option>
            </select>

            {/* Genre filter */}
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer max-w-[160px]"
            >
              <option value="All">All Disciplines</option>
              {availableGenres.filter(g => g !== 'All').map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            {/* Sort by */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-4 h-4 text-black shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="popularity">Highest Popularity</option>
                <option value="books">Most Books</option>
                <option value="rating">Highest Rating</option>
                <option value="reads">Total Reads</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl border-2 border-black overflow-hidden bg-white">
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filters summary & Selection Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/20 text-xs font-bold text-black">
          <div className="flex items-center gap-2">
            <span>Showing <span className="font-black text-black">{filteredAuthors.length}</span> of {authors.length} authors</span>
            {(searchQuery || countryFilter !== 'All' || statusFilter !== 'all' || genreFilter !== 'All') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setCountryFilter('All');
                  setStatusFilter('all');
                  setGenreFilter('All');
                }}
                className="px-2 py-0.5 rounded-md bg-slate-200 hover:bg-slate-300 text-black font-black text-[10px] cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Bulk Selection Actions */}
          {selectedAuthorIds.length > 0 && (
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-black">
              <span className="font-black text-xs text-black">
                {selectedAuthorIds.length} Selected
              </span>
              <button
                onClick={handleBulkActivate}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-black hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Activate All
              </button>
              <button
                onClick={handleBulkDeactivate}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-[11px] font-black hover:bg-black transition-colors cursor-pointer"
              >
                Deactivate All
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black hover:bg-red-700 transition-colors cursor-pointer"
              >
                Delete Selected
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Author List View (TABLE MODE) */}
      {viewMode === 'table' && (
        <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-black shadow-xs space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                  <th className="pb-3 pl-2 w-8">
                    <input
                      type="checkbox"
                      checked={selectedAuthorIds.length > 0 && selectedAuthorIds.length === filteredAuthors.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded accent-black border-2 border-black cursor-pointer"
                    />
                  </th>
                  <th className="pb-3">Author Details</th>
                  <th className="pb-3">Biography</th>
                  <th className="pb-3">Country</th>
                  <th className="pb-3 text-center">Number of Books</th>
                  <th className="pb-3">Popularity</th>
                  <th className="pb-3 text-center">Status</th>
                  <th className="pb-3 pr-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10">
                {filteredAuthors.map(author => {
                  const isSelected = selectedAuthorIds.includes(author.id);
                  const catalogCount = getCatalogBookCount(author.name);
                  const totalWorks = author.totalBooks || (author.notableWorks ? author.notableWorks.length : 1);
                  const isActive = author.isActive !== false;

                  return (
                    <tr
                      key={author.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isSelected ? 'bg-slate-100' : ''
                      } ${!isActive ? 'opacity-70 bg-slate-50/50' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-4 pl-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectOne(author.id)}
                          className="w-4 h-4 rounded accent-black border-2 border-black cursor-pointer"
                        />
                      </td>

                      {/* Author image & Name & Title */}
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                              alt={author.name}
                              className="w-11 h-11 rounded-2xl object-cover border-2 border-black shadow-2xs"
                              referrerPolicy="no-referrer"
                            />
                            <span
                              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                isActive ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                              title={isActive ? 'Active Scholar' : 'Deactivated'}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="font-black text-black text-sm tracking-tight flex items-center gap-1.5">
                              <span>{author.name}</span>
                              {author.rating >= 4.9 && (
                                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" title="Top Rated Academic" />
                              )}
                            </div>
                            <div className="text-[11px] text-black/70 font-semibold truncate max-w-[200px]">
                              {author.role || 'Author'}
                            </div>
                            {author.affiliation && (
                              <div className="text-[10px] text-black/60 font-bold truncate max-w-[200px]">
                                {author.affiliation}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Biography Snippet */}
                      <td className="py-4 pr-4 max-w-xs">
                        <div className="text-black font-medium line-clamp-2 leading-relaxed">
                          {author.bio}
                        </div>
                        {author.bio.length > 80 && (
                          <button
                            type="button"
                            onClick={() => setBioPreviewAuthor(author)}
                            className="text-[10px] font-black underline text-black hover:text-slate-700 mt-0.5 cursor-pointer"
                          >
                            Read full bio
                          </button>
                        )}
                      </td>

                      {/* Country / Nationality */}
                      <td className="py-4 pr-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 border border-black font-bold text-[11px] text-black">
                          <Globe className="w-3 h-3 text-black/70" />
                          <span>{author.country || author.nationality || 'International'}</span>
                        </span>
                      </td>

                      {/* Number of Books */}
                      <td className="py-4 text-center">
                        <button
                          onClick={() => setViewingBooksAuthor(author)}
                          className="inline-flex flex-col items-center justify-center px-3 py-1.5 rounded-xl border-2 border-black hover:bg-black hover:text-white transition-all cursor-pointer group"
                          title="Click to view all books"
                        >
                          <span className="font-mono font-black text-sm group-hover:text-white">{totalWorks}</span>
                          <span className="text-[9px] font-bold opacity-75">
                            {catalogCount > 0 ? `${catalogCount} in catalog` : 'works'}
                          </span>
                        </button>
                      </td>

                      {/* Popularity */}
                      <td className="py-4 pr-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" />
                            <span className="font-mono font-black text-black">{author.rating.toFixed(2)}</span>
                            <span className="text-[10px] text-black/60 font-bold">
                              ({(author.followersCount || 25000) >= 1000 ? `${((author.followersCount || 25000) / 1000).toFixed(0)}k` : author.followersCount} followers)
                            </span>
                          </div>

                          {/* Mini popularity bar */}
                          <div className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden border border-black/30">
                            <div
                              className="h-full bg-black rounded-full"
                              style={{ width: `${Math.min(100, (author.popularityScore || Math.round(author.rating * 19.5)))}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status & Activate/Deactivate Toggle */}
                      <td className="py-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(author)}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase border-2 border-black transition-all cursor-pointer inline-flex items-center gap-1 ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-950 hover:bg-emerald-200'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                          title={`Click to ${isActive ? 'Deactivate' : 'Activate'}`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Books */}
                          <button
                            onClick={() => setViewingBooksAuthor(author)}
                            className="p-1.5 rounded-xl border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                            title="View Books by this Author"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(author)}
                            className="p-1.5 rounded-xl border border-black hover:bg-slate-100 transition-colors cursor-pointer text-black"
                            title="Edit Author Metadata"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setAuthorToDelete(author)}
                            className="p-1.5 rounded-xl border border-black hover:bg-red-500 hover:text-white transition-colors cursor-pointer text-red-600"
                            title="Delete Author"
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
          </div>
        </div>
      )}

      {/* Main Author List View (GRID CARD MODE) */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAuthors.map(author => {
            const isSelected = selectedAuthorIds.includes(author.id);
            const catalogCount = getCatalogBookCount(author.name);
            const totalWorks = author.totalBooks || (author.notableWorks ? author.notableWorks.length : 1);
            const isActive = author.isActive !== false;

            return (
              <div
                key={author.id}
                className={`rounded-3xl bg-white border-2 border-black overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                  isSelected ? 'ring-2 ring-black bg-slate-50' : ''
                } ${!isActive ? 'opacity-75' : ''}`}
              >
                {/* Card Top Banner Artwork */}
                <div className="relative h-24 bg-slate-100 border-b-2 border-black overflow-hidden">
                  {author.coverImage ? (
                    <img
                      src={author.coverImage}
                      alt={author.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200" />
                  )}

                  {/* Status Badge & Checkbox Overlay */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleStatus(author)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase border border-black backdrop-blur-xs cursor-pointer ${
                        isActive
                          ? 'bg-emerald-100/90 text-emerald-950'
                          : 'bg-slate-200/90 text-slate-800'
                      }`}
                    >
                      {isActive ? 'Active' : 'Inactive'}
                    </button>

                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectOne(author.id)}
                      className="w-4 h-4 rounded accent-black border-2 border-black bg-white cursor-pointer"
                    />
                  </div>
                </div>

                {/* Card Main Body */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start gap-3 -mt-9">
                      <img
                        src={author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                        alt={author.name}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-black shadow-sm bg-white shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 pt-6">
                        <h4 className="text-base font-black text-black truncate tracking-tight">{author.name}</h4>
                        <p className="text-xs text-black/70 font-semibold truncate">{author.role}</p>
                      </div>
                    </div>

                    <p className="text-xs text-black font-medium mt-3 line-clamp-3 leading-relaxed">
                      {author.bio}
                    </p>

                    {/* Stats pills */}
                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                      <div className="p-2 rounded-xl bg-slate-50 border border-black">
                        <span className="text-[9px] font-black uppercase text-black/60 block">Books</span>
                        <span className="text-sm font-black text-black font-mono">{totalWorks}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-black">
                        <span className="text-[9px] font-black uppercase text-black/60 block">Rating</span>
                        <span className="text-sm font-black text-amber-600 font-mono">★ {author.rating.toFixed(1)}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-black">
                        <span className="text-[9px] font-black uppercase text-black/60 block">Reads</span>
                        <span className="text-sm font-black text-black font-mono">
                          {(author.totalReads || 30000) >= 1000 ? `${((author.totalReads || 30000) / 1000).toFixed(0)}k` : author.totalReads}
                        </span>
                      </div>
                    </div>

                    {/* Country & Genre Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 border border-black text-[10px] font-bold">
                        <Globe className="w-3 h-3" />
                        <span>{author.country || author.nationality || 'International'}</span>
                      </span>
                      {(author.genres || []).slice(0, 2).map(g => (
                        <span key={g} className="px-2 py-0.5 rounded-lg bg-black text-white text-[10px] font-bold">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-black/20 mt-4">
                    <button
                      onClick={() => setViewingBooksAuthor(author)}
                      className="px-3 py-1.5 rounded-xl border-2 border-black hover:bg-slate-100 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>View Books ({catalogCount})</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(author)}
                        className="p-2 rounded-xl border border-black hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Edit Author"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setAuthorToDelete(author)}
                        className="p-2 rounded-xl border border-black hover:bg-red-500 hover:text-white transition-colors cursor-pointer text-red-600"
                        title="Delete Author"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {filteredAuthors.length === 0 && (
        <div className="p-12 text-center rounded-3xl border-2 border-dashed border-black/40 bg-slate-50 space-y-4">
          <Users className="w-12 h-12 mx-auto text-black/40" />
          <div>
            <h3 className="text-lg font-black text-black">No Authors Found</h3>
            <p className="text-xs text-black/70 font-medium max-w-md mx-auto mt-1">
              No faculty or scholarly authors matched your current filter criteria &quot;{searchQuery || countryFilter}&quot;.
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setCountryFilter('All');
                setStatusFilter('all');
                setGenreFilter('All');
              }}
              className="px-4 py-2 rounded-xl border-2 border-black text-xs font-black hover:bg-white transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register New Author</span>
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Author Modal */}
      <AdminAuthorModal
        isOpen={isModalOpen}
        editingAuthor={editingAuthor}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAuthor}
      />

      {/* View Author Books Modal */}
      <AdminAuthorBooksModal
        author={viewingBooksAuthor}
        books={books}
        onClose={() => setViewingBooksAuthor(null)}
        onAddBookForAuthor={(authorName) => {
          if (onOpenAddBookWithAuthor) {
            onOpenAddBookWithAuthor(authorName);
          } else {
            onShowToast('Add Book', `Open catalog CRUD to add books for ${authorName}.`, 'info');
          }
        }}
        onSelectBook={onSelectBook}
      />

      {/* Full Bio Preview Modal */}
      {bioPreviewAuthor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 text-black">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-3">
                <img
                  src={bioPreviewAuthor.avatar}
                  alt={bioPreviewAuthor.name}
                  className="w-10 h-10 rounded-xl object-cover border border-black"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="text-base font-black text-black">{bioPreviewAuthor.name}</h4>
                  <p className="text-xs text-black/70 font-semibold">{bioPreviewAuthor.role}</p>
                </div>
              </div>
              <button
                onClick={() => setBioPreviewAuthor(null)}
                className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-black font-medium leading-relaxed max-h-60 overflow-y-auto space-y-2">
              <p>{bioPreviewAuthor.bio}</p>
              {bioPreviewAuthor.quote && (
                <div className="p-3 rounded-xl bg-slate-50 border border-black italic text-black/80 font-serif">
                  &ldquo;{bioPreviewAuthor.quote}&rdquo;
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-black">
              <button
                onClick={() => setBioPreviewAuthor(null)}
                className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black cursor-pointer"
              >
                Close Biography
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {authorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4 text-black">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-2xl bg-red-100 border-2 border-black flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h4 className="text-lg font-black text-black">Confirm Author Deletion</h4>
                <p className="text-xs text-black/70 font-semibold">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-black font-medium">
              Are you sure you want to remove <span className="font-black text-black">&quot;{authorToDelete.name}&quot;</span> from the institutional author directory?
            </p>

            {getCatalogBookCount(authorToDelete.name) > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-black text-[11px] font-bold text-amber-900">
                ⚠️ Notice: This author has <span className="font-black">{getCatalogBookCount(authorToDelete.name)} catalog volumes</span> currently registered. Their books will remain in the catalog.
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-black">
              <button
                type="button"
                onClick={() => setAuthorToDelete(null)}
                className="px-4 py-2 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-black hover:bg-red-700 border-2 border-black transition-colors cursor-pointer"
              >
                Yes, Delete Author
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
