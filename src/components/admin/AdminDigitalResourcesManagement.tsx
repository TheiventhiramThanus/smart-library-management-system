import React, { useState, useMemo } from 'react';
import {
  FileText,
  BookOpen,
  Layers,
  GraduationCap,
  Compass,
  Upload,
  Search,
  Filter,
  Eye,
  Edit,
  RefreshCw,
  Trash2,
  Download,
  Archive,
  CheckCircle2,
  XCircle,
  Shield,
  Lock,
  Globe,
  Users,
  HardDrive,
  BarChart3,
  TrendingUp,
  MoreVertical,
  ChevronDown,
  LayoutGrid,
  List,
  Check,
  Sparkles,
  ArrowUpDown,
  FileSpreadsheet,
  FileCode,
  SlidersHorizontal,
  ExternalLink,
  Copy,
  Info
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { DigitalResource, DigitalResourceType, DigitalResourceAccessControl, DigitalResourceStatus, UserRole } from '../../types';
import { AdminDigitalResourceUploadModal } from './AdminDigitalResourceUploadModal';
import { AdminDigitalResourceEditModal } from './AdminDigitalResourceEditModal';
import { AdminDigitalResourcePreviewModal } from './AdminDigitalResourcePreviewModal';
import { AdminDigitalResourceReplaceModal } from './AdminDigitalResourceReplaceModal';
import { AdminDigitalResourceDeleteModal } from './AdminDigitalResourceDeleteModal';

interface AdminDigitalResourcesManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const RESOURCE_TYPE_FILTERS: { type: string; label: string; icon: any }[] = [
  { type: 'all', label: 'All Resources', icon: Layers },
  { type: 'E-books', label: 'E-books', icon: BookOpen },
  { type: 'PDFs', label: 'PDFs', icon: FileText },
  { type: 'Research papers', label: 'Research papers', icon: FileText },
  { type: 'Journals', label: 'Journals', icon: Layers },
  { type: 'Articles', label: 'Articles', icon: Compass },
  { type: 'Study materials', label: 'Study materials', icon: GraduationCap },
  { type: 'Documents', label: 'Documents', icon: FileText }
];

export const AdminDigitalResourcesManagement: React.FC<AdminDigitalResourcesManagementProps> = ({ onShowToast }) => {
  const {
    digitalResources,
    addDigitalResource,
    updateDigitalResource,
    deleteDigitalResource,
    bulkDeleteDigitalResources,
    bulkUpdateDigitalResources,
    publishDigitalResource,
    unpublishDigitalResource,
    archiveDigitalResource,
    replaceDigitalResourceFile,
    incrementResourceDownloads
  } = useLibrary();

  // View & Filter States
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAccess, setSelectedAccess] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedFormat, setSelectedFormat] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'downloads' | 'views' | 'title' | 'size'>('newest');

  // Multi-selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<DigitalResource | null>(null);
  const [previewingResource, setPreviewingResource] = useState<DigitalResource | null>(null);
  const [replacingResource, setReplacingResource] = useState<DigitalResource | null>(null);
  const [deletingResource, setDeletingResource] = useState<DigitalResource | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  // Bulk access control modal or dropdown
  const [bulkAccessTier, setBulkAccessTier] = useState<DigitalResourceAccessControl>('Public');
  const [showBulkAccessMenu, setShowBulkAccessMenu] = useState(false);

  // Telemetry Calculations
  const metrics = useMemo(() => {
    const total = digitalResources.length;
    const totalDownloads = digitalResources.reduce((sum, r) => sum + (r.downloadsCount || r.downloadCount || 0), 0);
    const totalViews = digitalResources.reduce((sum, r) => sum + (r.viewCount || 0), 0);

    // Sum storage sizes roughly in MB
    let totalSizeMB = 0;
    digitalResources.forEach(r => {
      const match = (r.fileSize || '').match(/([\d.]+)\s*(MB|KB|GB)/i);
      if (match) {
        const val = parseFloat(match[1]);
        const unit = match[2].toUpperCase();
        if (unit === 'MB') totalSizeMB += val;
        else if (unit === 'GB') totalSizeMB += val * 1024;
        else if (unit === 'KB') totalSizeMB += val / 1024;
      } else {
        totalSizeMB += 5.0; // fallback average
      }
    });

    const publicCount = digitalResources.filter(r => r.accessControl === 'Public').length;
    const registeredCount = digitalResources.filter(r => r.accessControl === 'Registered users').length;
    const rolesCount = digitalResources.filter(r => r.accessControl === 'Specific roles').length;
    const restrictedCount = digitalResources.filter(r => r.accessControl === 'Restricted').length;

    const publishedCount = digitalResources.filter(r => r.status === 'published' || !r.status).length;
    const draftCount = digitalResources.filter(r => r.status === 'unpublished').length;
    const archivedCount = digitalResources.filter(r => r.status === 'archived').length;

    return {
      total,
      totalDownloads,
      totalViews,
      totalSizeFormatted: totalSizeMB >= 1024 ? `${(totalSizeMB / 1024).toFixed(1)} GB` : `${totalSizeMB.toFixed(1)} MB`,
      publicCount,
      registeredCount,
      rolesCount,
      restrictedCount,
      publishedCount,
      draftCount,
      archivedCount
    };
  }, [digitalResources]);

  // Filtered and Sorted Resources
  const filteredResources = useMemo(() => {
    return digitalResources
      .filter(r => {
        // Type filter
        if (selectedType !== 'all' && r.resourceType !== selectedType) return false;

        // Access filter
        if (selectedAccess !== 'all' && r.accessControl !== selectedAccess) return false;

        // Status filter
        if (selectedStatus !== 'all') {
          const currentStatus = r.status || 'published';
          if (currentStatus !== selectedStatus) return false;
        }

        // Format filter
        if (selectedFormat !== 'all') {
          const fmt = (r.fileFormat || r.format || '').toUpperCase();
          if (fmt !== selectedFormat) return false;
        }

        // Query search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = r.title?.toLowerCase().includes(q);
          const matchAuthor = r.author?.toLowerCase().includes(q);
          const matchAffiliation = r.authorAffiliation?.toLowerCase().includes(q);
          const matchDOI = r.doi?.toLowerCase().includes(q);
          const matchFileName = r.fileName?.toLowerCase().includes(q);
          const matchTags = (r.tags || []).some(t => t.toLowerCase().includes(q));
          const matchSubject = (r.subject || r.category || '').toLowerCase().includes(q);

          if (!matchTitle && !matchAuthor && !matchAffiliation && !matchDOI && !matchFileName && !matchTags && !matchSubject) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.uploadDate || b.publishedDate || '').getTime() - new Date(a.uploadDate || a.publishedDate || '').getTime();
        }
        if (sortBy === 'downloads') {
          return (b.downloadsCount || b.downloadCount || 0) - (a.downloadsCount || a.downloadCount || 0);
        }
        if (sortBy === 'views') {
          return (b.viewCount || 0) - (a.viewCount || 0);
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === 'size') {
          return (b.fileSizeBytes || 0) - (a.fileSizeBytes || 0);
        }
        return 0;
      });
  }, [digitalResources, selectedType, selectedAccess, selectedStatus, selectedFormat, searchQuery, sortBy]);

  // Unique formats for filter
  const availableFormats = useMemo(() => {
    const set = new Set<string>();
    digitalResources.forEach(r => {
      const fmt = (r.fileFormat || r.format || '').toUpperCase();
      if (fmt) set.add(fmt);
    });
    return Array.from(set);
  }, [digitalResources]);

  // Handlers for Selection
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredResources.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredResources.map(r => r.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Bulk Actions
  const handleBulkPublish = () => {
    bulkUpdateDigitalResources(selectedIds, { status: 'published' });
    onShowToast('Bulk Published', `Published ${selectedIds.length} digital resources to the public catalog.`, 'success');
    setSelectedIds([]);
  };

  const handleBulkUnpublish = () => {
    bulkUpdateDigitalResources(selectedIds, { status: 'unpublished' });
    onShowToast('Bulk Unpublished', `Moved ${selectedIds.length} resources to unpublished drafts.`, 'warning');
    setSelectedIds([]);
  };

  const handleBulkArchive = () => {
    bulkUpdateDigitalResources(selectedIds, { status: 'archived' });
    onShowToast('Bulk Archived', `Archived ${selectedIds.length} resources.`, 'info');
    setSelectedIds([]);
  };

  const handleBulkSetAccess = (tier: DigitalResourceAccessControl) => {
    bulkUpdateDigitalResources(selectedIds, { accessControl: tier });
    onShowToast('Access Policies Updated', `Set access clearance to "${tier}" for ${selectedIds.length} resources.`, 'success');
    setShowBulkAccessMenu(false);
    setSelectedIds([]);
  };

  const handleConfirmBulkDelete = () => {
    bulkDeleteDigitalResources(selectedIds);
    onShowToast('Bulk Deletion Complete', `Permanently deleted ${selectedIds.length} digital resources.`, 'warning');
    setSelectedIds([]);
    setIsBulkDeleteOpen(false);
  };

  // Export Manifest
  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Author', 'ResourceType', 'Subject', 'Format', 'FileSize', 'Version', 'AccessControl', 'Status', 'Downloads', 'Views', 'UploadDate'];
    const rows = filteredResources.map(r => [
      `"${r.id}"`,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.author.replace(/"/g, '""')}"`,
      `"${r.resourceType}"`,
      `"${r.subject || r.category || ''}"`,
      `"${r.fileFormat || r.format || 'PDF'}"`,
      `"${r.fileSize}"`,
      `"${r.version || 'v1.0'}"`,
      `"${r.accessControl || 'Public'}"`,
      `"${r.status || 'published'}"`,
      r.downloadsCount || r.downloadCount || 0,
      r.viewCount || 0,
      `"${r.uploadDate || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `smart-library-digital-resources-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onShowToast('Manifest Exported', `Generated CSV catalog of ${filteredResources.length} items.`, 'success');
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredResources, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `digital-resources-manifest-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onShowToast('JSON Exported', `Exported full schema manifest for ${filteredResources.length} digital resources.`, 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Header Banner & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white border-2 border-black rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-black text-white text-[11px] font-black rounded-md tracking-wider">
              SECTION 9
            </span>
            <span className="text-xs font-black uppercase text-black/60 tracking-wider">
              Repository Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight flex items-center gap-3">
            <FileText className="w-7 h-7 text-black" />
            <span>Digital Resources Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-black/70 font-medium mt-1">
            Centrally curate, ingest, preview, replace, and govern e-books, PDFs, research papers, journals, articles, study materials, and institutional documents.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border-2 border-black">
            <button
              onClick={handleExportCSV}
              className="p-2 rounded-xl hover:bg-white text-black text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Export CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="p-2 rounded-xl hover:bg-white text-black text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Export JSON Manifest"
            >
              <FileCode className="w-4 h-4 text-blue-700" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-5 py-3 rounded-2xl bg-black text-white hover:bg-slate-800 text-xs font-black flex items-center gap-2 shadow-md transition-all border-2 border-black cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Resource</span>
          </button>
        </div>
      </div>

      {/* 2. Telemetry & Repository KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-black/60">Total Resources</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-black/30 flex items-center justify-center">
              <Layers className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black">{metrics.total}</div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-black/70">
            <span className="text-emerald-700 font-black">{metrics.publishedCount} Published</span>
            <span>•</span>
            <span>{metrics.draftCount} Drafts</span>
            <span>•</span>
            <span>{metrics.archivedCount} Archived</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-black/60">Total Downloads</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-black/30 flex items-center justify-center">
              <Download className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black">
            {metrics.totalDownloads >= 1000 ? `${(metrics.totalDownloads / 1000).toFixed(1)}k` : metrics.totalDownloads}
          </div>
          <div className="text-[11px] font-bold text-black/70 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-600 inline" />
            <span>Verified patron download traffic</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-black/60">Catalog Views</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-black/30 flex items-center justify-center">
              <Eye className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black">
            {metrics.totalViews >= 1000 ? `${(metrics.totalViews / 1000).toFixed(1)}k` : metrics.totalViews}
          </div>
          <div className="text-[11px] font-bold text-black/70">
            Across interactive document readers
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border-2 border-black shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-black/60">Storage Footprint</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-black/30 flex items-center justify-center">
              <HardDrive className="w-4 h-4 text-black" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black">{metrics.totalSizeFormatted}</div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-black/70">
            <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px]">{metrics.publicCount} Public</span>
            <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px]">{metrics.rolesCount + metrics.restrictedCount} Gated</span>
          </div>
        </div>
      </div>

      {/* 3. Resource Type Navigation Tabs */}
      <div className="p-3 bg-white border-2 border-black rounded-3xl shadow-xs overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {RESOURCE_TYPE_FILTERS.map(tab => {
            const Icon = tab.icon;
            const isSelected = selectedType === tab.type;
            const count = tab.type === 'all'
              ? digitalResources.length
              : digitalResources.filter(r => r.resourceType === tab.type).length;

            return (
              <button
                key={tab.type}
                onClick={() => setSelectedType(tab.type)}
                className={`px-4 py-2 rounded-2xl border-2 font-black text-xs transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-black text-white border-black shadow-xs'
                    : 'bg-white text-black border-black/30 hover:border-black hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-black'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Search, Multi-Filter, & View Mode Toolbar */}
      <div className="p-4 bg-white border-2 border-black rounded-3xl shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, DOI, file name, keywords, or department..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-black bg-slate-50 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black placeholder:text-black/40"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-black/60 hover:text-black"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Access Filter */}
            <select
              value={selectedAccess}
              onChange={(e) => setSelectedAccess(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Access Tiers</option>
              <option value="Public">Public</option>
              <option value="Registered users">Registered Users</option>
              <option value="Specific roles">Specific Roles</option>
              <option value="Restricted">Restricted</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
              <option value="archived">Archived</option>
            </select>

            {/* Format Filter */}
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Formats</option>
              {availableFormats.map(fmt => (
                <option key={fmt} value={fmt}>{fmt}</option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1 bg-slate-50 border-2 border-black rounded-xl px-2 py-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-black/60" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-black text-black focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="downloads">Most Downloaded</option>
                <option value="views">Most Viewed</option>
                <option value="title">Title (A-Z)</option>
                <option value="size">File Size (Largest)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border-2 border-black">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white shadow-xs text-black' : 'text-black/50 hover:text-black'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white shadow-xs text-black' : 'text-black/50 hover:text-black'
                }`}
                title="Bento Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. Bulk Actions Floating Bar */}
        {selectedIds.length > 0 && (
          <div className="p-3 bg-black text-white rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-2 text-xs font-black">
              <span className="w-6 h-6 rounded-lg bg-white text-black flex items-center justify-center font-mono">
                {selectedIds.length}
              </span>
              <span>Resources Selected</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleBulkPublish}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Publish</span>
              </button>

              <button
                onClick={handleBulkUnpublish}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Unpublish</span>
              </button>

              <button
                onClick={handleBulkArchive}
                className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive</span>
              </button>

              {/* Bulk Access Tier dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowBulkAccessMenu(!showBulkAccessMenu)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Set Access Tier</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showBulkAccessMenu && (
                  <div className="absolute right-0 bottom-full mb-2 w-48 bg-white text-black border-2 border-black rounded-2xl shadow-xl p-2 space-y-1 z-30">
                    {(['Public', 'Registered users', 'Specific roles', 'Restricted'] as DigitalResourceAccessControl[]).map(tier => (
                      <button
                        key={tier}
                        onClick={() => handleBulkSetAccess(tier)}
                        className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-black hover:bg-slate-100 transition-colors flex items-center justify-between cursor-pointer"
                      >
                        <span>{tier}</span>
                        {bulkAccessTier === tier && <Check className="w-3.5 h-3.5 text-black" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsBulkDeleteOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete ({selectedIds.length})</span>
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1.5 text-xs text-white/70 hover:text-white font-bold"
              >
                Deselect All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 6. Main Resources Content: Table View or Bento Cards Grid */}
      {filteredResources.length === 0 ? (
        <div className="p-12 text-center bg-white border-2 border-black rounded-3xl shadow-sm space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-100 border-2 border-black flex items-center justify-center">
            <FileText className="w-8 h-8 text-black/60" />
          </div>
          <div>
            <h3 className="text-base font-black text-black">No Digital Resources Found</h3>
            <p className="text-xs text-black/60 font-medium max-w-md mx-auto mt-1">
              No matching e-books, manuscripts, PDFs, or documents match your active filter criteria. Try adjusting your query or upload a new resource.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedType('all');
              setSelectedAccess('all');
              setSelectedStatus('all');
              setSelectedFormat('all');
            }}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white border-2 border-black rounded-3xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b-2 border-black text-[11px] font-black text-black uppercase tracking-wider">
                  <th className="p-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredResources.length && filteredResources.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 accent-black rounded cursor-pointer"
                    />
                  </th>
                  <th className="p-4">Resource & Classification</th>
                  <th className="p-4">File Specs & Version</th>
                  <th className="p-4">Access Control</th>
                  <th className="p-4 text-center">Downloads / Views</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10 text-xs font-medium text-black">
                {filteredResources.map(resource => {
                  const isSelected = selectedIds.includes(resource.id);
                  const isPub = resource.status === 'published' || !resource.status;
                  const isArch = resource.status === 'archived';

                  return (
                    <tr
                      key={resource.id}
                      className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-amber-50/70' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(resource.id)}
                          className="w-4 h-4 accent-black rounded cursor-pointer"
                        />
                      </td>

                      {/* Resource Title & Details */}
                      <td className="p-4">
                        <div className="flex items-start gap-3">
                          <img
                            src={resource.thumbnail || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80'}
                            alt={resource.title}
                            referrerPolicy="no-referrer"
                            className="w-11 h-14 object-cover rounded-xl border-2 border-black shadow-xs shrink-0"
                          />
                          <div className="space-y-1 max-w-md">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 bg-black text-white text-[10px] font-black rounded-md uppercase">
                                {resource.resourceType}
                              </span>
                              {resource.isPeerReviewed && (
                                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-900 border border-blue-300 text-[10px] font-black rounded-md flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5 text-blue-700" />
                                  <span>Peer-Reviewed</span>
                                </span>
                              )}
                              <span className="text-[10px] text-black/60 font-bold">
                                {resource.subject || resource.category}
                              </span>
                            </div>
                            <h4
                              onClick={() => setPreviewingResource(resource)}
                              className="text-xs font-black text-black hover:underline cursor-pointer line-clamp-1"
                              title={resource.title}
                            >
                              {resource.title}
                            </h4>
                            <p className="text-[11px] text-black/70 font-semibold line-clamp-1">
                              By {resource.author} {resource.authorAffiliation && `• ${resource.authorAffiliation}`}
                            </p>
                            {resource.doi && (
                              <div className="text-[10px] font-mono text-black/50">
                                DOI: {resource.doi}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* File Specs & Version */}
                      <td className="p-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-slate-100 border border-black/40 text-black text-[11px] font-mono font-black rounded-md">
                              {resource.fileFormat || resource.format || 'PDF'}
                            </span>
                            <span className="text-xs font-mono font-bold text-black">{resource.fileSize}</span>
                          </div>
                          <div className="text-[11px] font-mono text-black/70">
                            Version: <strong>{resource.version || 'v1.0'}</strong>
                          </div>
                          <div className="text-[10px] text-black/50 font-mono line-clamp-1 max-w-[150px]">
                            {resource.fileName}
                          </div>
                        </div>
                      </td>

                      {/* Access Control Tier */}
                      <td className="p-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            {resource.accessControl === 'Public' && <Globe className="w-3.5 h-3.5 text-emerald-600" />}
                            {resource.accessControl === 'Registered users' && <Users className="w-3.5 h-3.5 text-blue-600" />}
                            {resource.accessControl === 'Specific roles' && <Shield className="w-3.5 h-3.5 text-purple-600" />}
                            {resource.accessControl === 'Restricted' && <Lock className="w-3.5 h-3.5 text-rose-600" />}
                            <span className="text-xs font-black text-black">
                              {resource.accessControl || 'Public'}
                            </span>
                          </div>
                          <div className="text-[10px] text-black/60">
                            {resource.accessControl === 'Specific roles'
                              ? `Roles: ${(resource.allowedRoles || []).join(', ')}`
                              : resource.accessControl === 'Restricted'
                              ? 'Passcode Clearance'
                              : 'Open Access Protocol'}
                          </div>
                        </div>
                      </td>

                      {/* Engagement Telemetry */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="space-y-0.5">
                          <div className="text-xs font-black text-black flex items-center justify-center gap-1">
                            <Download className="w-3 h-3 text-emerald-600" />
                            <span>{(resource.downloadsCount || resource.downloadCount || 0).toLocaleString()}</span>
                          </div>
                          <div className="text-[10px] text-black/60 flex items-center justify-center gap-1">
                            <Eye className="w-3 h-3 text-black/40" />
                            <span>{(resource.viewCount || 0).toLocaleString()} views</span>
                          </div>
                        </div>
                      </td>

                      {/* Publication Status */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black border-2 ${
                          isPub
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                            : isArch
                            ? 'bg-slate-200 text-slate-800 border-slate-400'
                            : 'bg-amber-100 text-amber-900 border-amber-500'
                        }`}>
                          {isPub && <CheckCircle2 className="w-3 h-3 text-emerald-700" />}
                          {isArch && <Archive className="w-3 h-3 text-slate-700" />}
                          {!isPub && !isArch && <XCircle className="w-3 h-3 text-amber-700" />}
                          <span className="capitalize">{resource.status || 'published'}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setPreviewingResource(resource)}
                            className="p-2 rounded-xl border border-black/30 hover:border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                            title="Preview Document & Metadata"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setEditingResource(resource)}
                            className="p-2 rounded-xl border border-black/30 hover:border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                            title="Edit Resource Information"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setReplacingResource(resource)}
                            className="p-2 rounded-xl border border-black/30 hover:border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                            title="Replace Binary Asset File"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>

                          {/* Publish/Unpublish Toggle */}
                          {isPub ? (
                            <button
                              onClick={() => unpublishDigitalResource(resource.id)}
                              className="p-2 rounded-xl border border-black/30 hover:border-black hover:bg-amber-100 text-amber-800 transition-colors cursor-pointer"
                              title="Unpublish Resource"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => publishDigitalResource(resource.id)}
                              className="p-2 rounded-xl border border-black/30 hover:border-black hover:bg-emerald-100 text-emerald-800 transition-colors cursor-pointer"
                              title="Publish Resource"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => setDeletingResource(resource)}
                            className="p-2 rounded-xl border border-black/30 hover:border-rose-600 hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                            title="Delete Resource"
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
      ) : (
        /* BENTO CARDS GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map(resource => {
            const isSelected = selectedIds.includes(resource.id);
            const isPub = resource.status === 'published' || !resource.status;
            const isArch = resource.status === 'archived';

            return (
              <div
                key={resource.id}
                className={`bg-white border-2 border-black rounded-3xl shadow-sm overflow-hidden flex flex-col justify-between transition-all hover:shadow-md ${
                  isSelected ? 'ring-2 ring-black bg-amber-50/40' : ''
                }`}
              >
                {/* Card Top Banner */}
                <div>
                  <div className="relative h-40 bg-slate-900 overflow-hidden border-b-2 border-black">
                    <img
                      src={resource.thumbnail || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'}
                      alt={resource.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                    {/* Top Chips */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(resource.id)}
                        className="w-4 h-4 accent-black rounded cursor-pointer bg-white/90"
                      />

                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 bg-black/80 backdrop-blur-xs text-white text-[10px] font-black rounded-md uppercase border border-white/20">
                          {resource.resourceType}
                        </span>
                        <span className={`px-2 py-0.5 text-[10px] font-black rounded-md border ${
                          isPub
                            ? 'bg-emerald-500 text-white border-emerald-400'
                            : isArch
                            ? 'bg-slate-600 text-white border-slate-400'
                            : 'bg-amber-500 text-white border-amber-400'
                        }`}>
                          {resource.status || 'published'}
                        </span>
                      </div>
                    </div>

                    {/* Bottom overlay title */}
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <div className="text-[10px] font-bold text-white/70">
                        {resource.subject || resource.category}
                      </div>
                      <h3
                        onClick={() => setPreviewingResource(resource)}
                        className="text-sm font-black text-white line-clamp-1 hover:underline cursor-pointer"
                        title={resource.title}
                      >
                        {resource.title}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3">
                    <div className="text-xs font-bold text-black line-clamp-1">
                      By {resource.author}
                    </div>

                    <p className="text-xs text-black/70 font-medium line-clamp-2 leading-relaxed">
                      {resource.abstract}
                    </p>

                    {/* File Specs Pill Bar */}
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-50 border border-black/20 text-center">
                      <div>
                        <div className="text-[9px] font-black text-black/50 uppercase">Format</div>
                        <div className="text-xs font-mono font-black text-black">{resource.fileFormat || resource.format}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-black text-black/50 uppercase">Size</div>
                        <div className="text-xs font-mono font-black text-black">{resource.fileSize}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-black text-black/50 uppercase">Version</div>
                        <div className="text-xs font-mono font-black text-black">{resource.version || 'v1.0'}</div>
                      </div>
                    </div>

                    {/* Access & Telemetry Bar */}
                    <div className="flex items-center justify-between text-xs font-bold text-black/70 pt-1">
                      <div className="flex items-center gap-1">
                        {resource.accessControl === 'Public' && <Globe className="w-3.5 h-3.5 text-emerald-600" />}
                        {resource.accessControl === 'Registered users' && <Users className="w-3.5 h-3.5 text-blue-600" />}
                        {resource.accessControl === 'Specific roles' && <Shield className="w-3.5 h-3.5 text-purple-600" />}
                        {resource.accessControl === 'Restricted' && <Lock className="w-3.5 h-3.5 text-rose-600" />}
                        <span className="text-[11px] font-black">{resource.accessControl || 'Public'}</span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="flex items-center gap-0.5">
                          <Download className="w-3 h-3 text-emerald-600" />
                          <strong>{(resource.downloadsCount || resource.downloadCount || 0).toLocaleString()}</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <Eye className="w-3 h-3 text-black/40" />
                          <strong>{(resource.viewCount || 0).toLocaleString()}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-3 border-t-2 border-black bg-slate-50 flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => setPreviewingResource(resource)}
                    className="flex-1 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <button
                    onClick={() => setEditingResource(resource)}
                    className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
                    title="Edit Metadata"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setReplacingResource(resource)}
                    className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
                    title="Replace File"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setDeletingResource(resource)}
                    className="p-2 rounded-xl border-2 border-black bg-white hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                    title="Delete Resource"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. Modal Invocations */}
      {/* Upload Modal */}
      <AdminDigitalResourceUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={addDigitalResource}
        onShowToast={onShowToast}
      />

      {/* Edit Modal */}
      <AdminDigitalResourceEditModal
        isOpen={Boolean(editingResource)}
        resource={editingResource}
        onClose={() => setEditingResource(null)}
        onSave={updateDigitalResource}
        onShowToast={onShowToast}
      />

      {/* Live Preview Modal */}
      <AdminDigitalResourcePreviewModal
        isOpen={Boolean(previewingResource)}
        resource={previewingResource}
        onClose={() => setPreviewingResource(null)}
        onEdit={(res) => {
          setPreviewingResource(null);
          setEditingResource(res);
        }}
        onReplace={(res) => {
          setPreviewingResource(null);
          setReplacingResource(res);
        }}
        onPublishToggle={(res) => {
          if (res.status === 'published') {
            unpublishDigitalResource(res.id);
            onShowToast('Resource Unpublished', `"${res.title}" is now draft.`, 'warning');
          } else {
            publishDigitalResource(res.id);
            onShowToast('Resource Published', `"${res.title}" is published to discovery.`, 'success');
          }
          setPreviewingResource(null);
        }}
        onArchiveToggle={(res) => {
          if (res.status === 'archived') {
            publishDigitalResource(res.id);
            onShowToast('Resource Restored', `"${res.title}" restored from archives.`, 'success');
          } else {
            archiveDigitalResource(res.id);
            onShowToast('Resource Archived', `"${res.title}" archived for historical records.`, 'info');
          }
          setPreviewingResource(null);
        }}
        onShowToast={onShowToast}
      />

      {/* Replace File Modal */}
      <AdminDigitalResourceReplaceModal
        isOpen={Boolean(replacingResource)}
        resource={replacingResource}
        onClose={() => setReplacingResource(null)}
        onReplace={replaceDigitalResourceFile}
        onShowToast={onShowToast}
      />

      {/* Single Delete Modal */}
      <AdminDigitalResourceDeleteModal
        isOpen={Boolean(deletingResource)}
        resource={deletingResource}
        onClose={() => setDeletingResource(null)}
        onConfirm={() => {
          if (deletingResource) {
            deleteDigitalResource(deletingResource.id);
            onShowToast('Resource Deleted', `Permanently deleted "${deletingResource.title}".`, 'warning');
            setDeletingResource(null);
          }
        }}
      />

      {/* Bulk Delete Modal */}
      <AdminDigitalResourceDeleteModal
        isOpen={isBulkDeleteOpen}
        resource={null}
        bulkIds={selectedIds}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
};
