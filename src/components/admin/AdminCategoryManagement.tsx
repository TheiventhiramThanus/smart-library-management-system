import React, { useState, useMemo } from 'react';
import {
  FolderTree,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Layers,
  BookOpen,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Download,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Grid,
  List,
  CheckSquare,
  Square,
  HelpCircle,
  Cpu,
  Code2,
  Atom,
  Briefcase,
  GraduationCap,
  Feather,
  Landmark,
  Brain,
  Shield,
  Database,
  Globe,
  Terminal,
  Activity,
  Award,
  Zap
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Category, Subcategory } from '../../types';
import { AdminCategoryModal } from './AdminCategoryModal';
import { AdminSubcategoriesModal } from './AdminSubcategoriesModal';
import { AdminCategoryDeleteModal } from './AdminCategoryDeleteModal';

interface AdminCategoryManagementProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
  onAddAuditLog: (event: string, target: string, status?: 'success' | 'warning' | 'info') => void;
  onSelectCategoryInCatalog?: (categoryName: string) => void;
}

// Icon resolver helper
export const renderCategoryIcon = (iconName?: string, className = "w-5 h-5") => {
  switch (iconName) {
    case 'Cpu': return <Cpu className={className} />;
    case 'Code2': return <Code2 className={className} />;
    case 'Atom': return <Atom className={className} />;
    case 'Briefcase': return <Briefcase className={className} />;
    case 'GraduationCap': return <GraduationCap className={className} />;
    case 'BookOpen': return <BookOpen className={className} />;
    case 'Feather': return <Feather className={className} />;
    case 'Landmark': return <Landmark className={className} />;
    case 'Brain': return <Brain className={className} />;
    case 'Layers': return <Layers className={className} />;
    case 'Database': return <Database className={className} />;
    case 'Shield': return <Shield className={className} />;
    case 'Globe': return <Globe className={className} />;
    case 'Terminal': return <Terminal className={className} />;
    case 'Sparkles': return <Sparkles className={className} />;
    case 'Activity': return <Activity className={className} />;
    case 'Award': return <Award className={className} />;
    case 'Zap': return <Zap className={className} />;
    default: return <FolderTree className={className} />;
  }
};

export const AdminCategoryManagement: React.FC<AdminCategoryManagementProps> = ({
  onShowToast,
  onAddAuditLog,
  onSelectCategoryInCatalog
}) => {
  const {
    categories,
    books,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
    reorderCategories,
    moveCategoryOrder,
    bulkDeleteCategories,
    bulkUpdateCategories,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
    toggleSubcategoryStatus,
    reorderSubcategories
  } = useLibrary();

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<'order' | 'name' | 'books' | 'subs'>('order');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<string>>(new Set());

  // Modal States
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [subcategoriesCategory, setSubcategoriesCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Count actual catalog books per category
  const bookCountMap = useMemo(() => {
    const map = new Map<string, number>();
    books.forEach(b => {
      const catLower = (b.category || '').toLowerCase();
      map.set(catLower, (map.get(catLower) || 0) + 1);
    });
    return map;
  }, [books]);

  // Filtered & Sorted Categories
  const filteredCategories = useMemo(() => {
    return categories
      .filter(cat => {
        const matchesQuery =
          cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cat.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cat.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (cat.subcategories || []).some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (cat.topics || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

        const isCatActive = cat.isActive !== false && cat.status !== 'inactive';
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'active' && isCatActive) ||
          (statusFilter === 'inactive' && !isCatActive);

        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'order') {
          return (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
        }
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'books') {
          const aCount = (bookCountMap.get(a.name.toLowerCase()) || 0) + (a.bookCount || 0);
          const bCount = (bookCountMap.get(b.name.toLowerCase()) || 0) + (b.bookCount || 0);
          return bCount - aCount;
        }
        if (sortBy === 'subs') {
          return (b.subcategories?.length || 0) - (a.subcategories?.length || 0);
        }
        return 0;
      });
  }, [categories, searchQuery, statusFilter, sortBy, bookCountMap]);

  // Statistics
  const totalCategories = categories.length;
  const activeCategoriesCount = categories.filter(c => c.isActive !== false && c.status !== 'inactive').length;
  const totalSubcategories = categories.reduce((sum, c) => sum + (c.subcategories?.length || 0), 0);
  const totalMappedBooks = categories.reduce((sum, c) => sum + (c.bookCount || 0), 0);

  // Toggle Category Expand
  const toggleExpand = (id: string) => {
    setExpandedCategoryIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand all / Collapse all
  const toggleExpandAll = () => {
    if (expandedCategoryIds.size === filteredCategories.length) {
      setExpandedCategoryIds(new Set());
    } else {
      setExpandedCategoryIds(new Set(filteredCategories.map(c => c.id)));
    }
  };

  // Bulk Selection Handlers
  const handleSelectAll = () => {
    if (selectedIds.length === filteredCategories.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCategories.map(c => c.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkActivate = () => {
    bulkUpdateCategories(selectedIds, { isActive: true, status: 'active' });
    onShowToast('Categories Activated', `Activated ${selectedIds.length} categories.`, 'success');
    onAddAuditLog('Bulk Activate Categories', `${selectedIds.length} categories set to active`);
    setSelectedIds([]);
  };

  const handleBulkDeactivate = () => {
    bulkUpdateCategories(selectedIds, { isActive: false, status: 'inactive' });
    onShowToast('Categories Deactivated', `Deactivated ${selectedIds.length} categories.`, 'info');
    onAddAuditLog('Bulk Deactivate Categories', `${selectedIds.length} categories deactivated`);
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected categories?`)) {
      bulkDeleteCategories(selectedIds);
      onShowToast('Categories Deleted', `Removed ${selectedIds.length} categories from taxonomy.`, 'warning');
      onAddAuditLog('Bulk Delete Categories', `Removed ${selectedIds.length} categories`);
      setSelectedIds([]);
    }
  };

  // CSV Export
  const handleExportTaxonomyCSV = () => {
    const headers = 'ID,Display Order,Category Name,Status,Assigned Books,Subcategories Count,Subcategories List,Short Description\n';
    const rows = categories
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map(c => {
        const subNames = (c.subcategories || []).map(s => s.name).join('; ');
        const isAct = c.isActive !== false && c.status !== 'inactive' ? 'Active' : 'Inactive';
        return `"${c.id}",${c.displayOrder || 0},"${c.name}","${isAct}",${c.bookCount || 0},${c.subcategories?.length || 0},"${subNames}","${(c.shortDescription || '').replace(/"/g, '""')}"`;
      })
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartLibrary_Categories_Taxonomy_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    onShowToast('Taxonomy Exported', 'Categories & Subcategories CSV downloaded.', 'success');
    onAddAuditLog('Export Categories CSV', 'Taxonomy structure exported');
  };

  // Category Save Handler
  const handleSaveCategory = (categoryData: Omit<Category, 'id'>, editId?: string) => {
    if (editId) {
      updateCategory(editId, categoryData);
      onShowToast('Category Updated', `Updated "${categoryData.name}" taxonomy profile.`, 'success');
      onAddAuditLog('Update Category', `Modified ${categoryData.name}`);
    } else {
      addCategory(categoryData);
      onShowToast('Category Created', `Added "${categoryData.name}" with ${categoryData.subcategories?.length || 0} subcategories.`, 'success');
      onAddAuditLog('Create Category', `Added ${categoryData.name}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Categories
            </span>
            <div className="flex items-baseline space-x-2 mt-1">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalCategories}
              </span>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {activeCategoriesCount} Active
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <FolderTree className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Subcategories
            </span>
            <div className="flex items-baseline space-x-2 mt-1">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalSubcategories}
              </span>
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                ~{(totalSubcategories / (totalCategories || 1)).toFixed(1)} / category
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Catalog Volumes
            </span>
            <div className="flex items-baseline space-x-2 mt-1">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {totalMappedBooks.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Indexed Works
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Taxonomy Status
            </span>
            <div className="flex items-baseline space-x-2 mt-1">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {((activeCategoriesCount / (totalCategories || 1)) * 100).toFixed(0)}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Coverage Live
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Control Bar & Actions */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search category, subcategory (e.g. AI, Databases)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 outline-none transition-all"
            />
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium outline-none cursor-pointer"
            >
              <option value="all">All Statuses ({categories.length})</option>
              <option value="active">Active Only ({activeCategoriesCount})</option>
              <option value="inactive">Deactivated Only ({totalCategories - activeCategoriesCount})</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium outline-none cursor-pointer"
            >
              <option value="order">Display Order (Hierarchy)</option>
              <option value="name">Name (A - Z)</option>
              <option value="books">Most Books</option>
              <option value="subs">Most Subcategories</option>
            </select>

            {/* Expand / Collapse All */}
            <button
              onClick={toggleExpandAll}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              title="Expand/Collapse all subcategories"
            >
              {expandedCategoryIds.size === filteredCategories.length ? 'Collapse All' : 'Expand All'}
            </button>

            {/* View Mode Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Hierarchical Tree View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Card Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>

            {/* Export CSV */}
            <button
              onClick={handleExportTaxonomyCSV}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* Add Category Button */}
            <button
              onClick={() => {
                setCategoryToEdit(null);
                setIsCategoryModalOpen(true);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-all flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Bulk Action Toolbar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900/60 animate-in fade-in duration-150">
            <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
              {selectedIds.length} categories selected
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBulkActivate}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center space-x-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Activate</span>
              </button>
              <button
                onClick={handleBulkDeactivate}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors flex items-center space-x-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Categories Display: Table / Hierarchical Tree */}
      {viewMode === 'table' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4 w-12 text-center">
                    <button
                      onClick={handleSelectAll}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {selectedIds.length === filteredCategories.length && filteredCategories.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3.5 px-3 w-16 text-center">Order</th>
                  <th className="py-3.5 px-4 min-w-[260px]">Category & Identity</th>
                  <th className="py-3.5 px-4 min-w-[280px]">Subcategories Breakdown</th>
                  <th className="py-3.5 px-4 text-right">Books</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                      <FolderTree className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="font-semibold">No categories match your criteria.</p>
                      <p className="text-xs text-slate-400 mt-1">Try refining your search query or reset filters.</p>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat, index) => {
                    const isSelected = selectedIds.includes(cat.id);
                    const isExpanded = expandedCategoryIds.has(cat.id);
                    const isCategoryActive = cat.isActive !== false && cat.status !== 'inactive';
                    const subs = cat.subcategories || [];
                    const calculatedBooks = (bookCountMap.get(cat.name.toLowerCase()) || 0) + (cat.bookCount || 0);

                    return (
                      <React.Fragment key={cat.id}>
                        {/* Parent Category Row */}
                        <tr
                          className={`group hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                            isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => handleToggleSelect(cat.id)}
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-indigo-600" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </td>

                          {/* Display Order & Reorder Controls */}
                          <td className="py-3.5 px-3 text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center">
                                {cat.displayOrder ?? index + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  onClick={() => moveCategoryOrder(cat.id, 'up')}
                                  disabled={index === 0}
                                  className="p-0.5 text-slate-400 hover:text-indigo-600 disabled:opacity-20 transition-colors"
                                  title="Move Up in Display Hierarchy"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveCategoryOrder(cat.id, 'down')}
                                  disabled={index === filteredCategories.length - 1}
                                  className="p-0.5 text-slate-400 hover:text-indigo-600 disabled:opacity-20 transition-colors"
                                  title="Move Down in Display Hierarchy"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </td>

                          {/* Category Name & Thumbnail */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-start space-x-3">
                              {/* Cover Thumbnail / Icon */}
                              <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                {cat.coverImage ? (
                                  <img
                                    src={cat.coverImage}
                                    alt={cat.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="text-indigo-600 dark:text-indigo-400">
                                    {renderCategoryIcon(cat.iconName, 'w-5 h-5')}
                                  </div>
                                )}
                                <div className="absolute top-0 right-0 p-0.5 bg-black/50 text-white rounded-bl-md">
                                  {renderCategoryIcon(cat.iconName, 'w-3 h-3')}
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                                    {cat.name}
                                  </span>
                                  <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                                    {cat.id}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 max-w-sm">
                                  {cat.shortDescription || cat.description}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Subcategories Breakdown */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <button
                                  onClick={() => toggleExpand(cat.id)}
                                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center space-x-1"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5 text-indigo-500" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                  <span>Subcategories ({subs.length})</span>
                                </button>
                                <button
                                  onClick={() => setSubcategoriesCategory(cat)}
                                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-0.5"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Manage</span>
                                </button>
                              </div>

                              {/* Preview Pills */}
                              <div className="flex flex-wrap gap-1">
                                {subs.slice(0, 4).map((sub, i) => (
                                  <span
                                    key={sub.id || i}
                                    className={`text-[10px] px-2 py-0.5 rounded-md font-medium border ${
                                      sub.isActive !== false
                                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50'
                                    }`}
                                  >
                                    {sub.name}
                                  </span>
                                ))}
                                {subs.length > 4 && (
                                  <span
                                    onClick={() => setSubcategoriesCategory(cat)}
                                    className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline"
                                  >
                                    +{subs.length - 4} more
                                  </span>
                                )}
                                {subs.length === 0 && (
                                  <span
                                    onClick={() => setSubcategoriesCategory(cat)}
                                    className="text-[10px] px-2 py-0.5 rounded-md border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 cursor-pointer hover:border-indigo-400 hover:text-indigo-500"
                                  >
                                    + Add subcategory
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Books Count */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {calculatedBooks.toLocaleString()}
                            </div>
                            {onSelectCategoryInCatalog && (
                              <button
                                onClick={() => onSelectCategoryInCatalog(cat.name)}
                                className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-end space-x-0.5 ml-auto mt-0.5"
                              >
                                <span>Catalog</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </td>

                          {/* Status Toggle */}
                          <td className="py-3.5 px-4 text-center">
                            <div className="inline-flex items-center space-x-2">
                              <button
                                type="button"
                                onClick={() => toggleCategoryStatus(cat.id)}
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                                  isCategoryActive ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                                }`}
                                title={isCategoryActive ? 'Click to deactivate category' : 'Click to activate category'}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                    isCategoryActive ? 'translate-x-4.5' : 'translate-x-0.5'
                                  }`}
                                />
                              </button>
                              <span
                                className={`text-[11px] font-semibold ${
                                  isCategoryActive
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {isCategoryActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <button
                                onClick={() => setSubcategoriesCategory(cat)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                                title="Manage Subcategories (AI, Databases, etc.)"
                              >
                                <Layers className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setCategoryToEdit(cat);
                                  setIsCategoryModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                                title="Edit Category"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setCategoryToDelete(cat)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                title="Delete Category"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Collapsible Subcategories Tree Branch */}
                        {isExpanded && (
                          <tr className="bg-slate-50/60 dark:bg-slate-800/30">
                            <td colSpan={7} className="px-6 py-3 border-y border-slate-100 dark:border-slate-800/60">
                              <div className="pl-12 space-y-2">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                                  <span className="flex items-center space-x-1.5">
                                    <FolderTree className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Branch Subcategories for {cat.name}:</span>
                                  </span>
                                  <button
                                    onClick={() => setSubcategoriesCategory(cat)}
                                    className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center space-x-1"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add / Edit Subcategories</span>
                                  </button>
                                </div>

                                {subs.length === 0 ? (
                                  <div className="py-2 text-xs text-slate-400 italic">
                                    No branch subcategories assigned yet. Click "Add / Edit Subcategories" to configure branches like AI, Cybersecurity, Networking.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                                    {subs.map((sub, sIdx) => (
                                      <div
                                        key={sub.id || sIdx}
                                        className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/70 shadow-2xs flex items-center justify-between"
                                      >
                                        <div className="flex items-center space-x-2">
                                          <span className="w-5 h-5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center">
                                            {sIdx + 1}
                                          </span>
                                          <div>
                                            <div className="font-bold text-slate-900 dark:text-white text-xs">
                                              {sub.name}
                                            </div>
                                            {sub.description && (
                                              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                                {sub.description}
                                              </p>
                                            )}
                                          </div>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                            {(sub.bookCount ?? 0).toLocaleString()} bks
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => toggleSubcategoryStatus(cat.id, sub.id)}
                                            className={`w-2 h-2 rounded-full ${
                                              sub.isActive !== false ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                                            }`}
                                            title={sub.isActive !== false ? 'Active' : 'Inactive'}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Visual Bento Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat, index) => {
            const isSelected = selectedIds.includes(cat.id);
            const isCategoryActive = cat.isActive !== false && cat.status !== 'inactive';
            const subs = cat.subcategories || [];
            const calculatedBooks = (bookCountMap.get(cat.name.toLowerCase()) || 0) + (cat.bookCount || 0);

            return (
              <div
                key={cat.id}
                className={`group rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  {/* Top Cover Banner */}
                  <div className="relative h-32 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={cat.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[11px] font-bold">
                          #{cat.displayOrder ?? index + 1}
                        </span>
                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={() => toggleCategoryStatus(cat.id)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md transition-colors ${
                              isCategoryActive
                                ? 'bg-emerald-500/90 text-white'
                                : 'bg-slate-800/90 text-slate-300'
                            }`}
                          >
                            {isCategoryActive ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 text-white">
                        <div className="p-1.5 rounded-lg bg-white/20 backdrop-blur-md">
                          {renderCategoryIcon(cat.iconName, 'w-4 h-4 text-white')}
                        </div>
                        <div>
                          <h3 className="font-bold text-base leading-snug">{cat.name}</h3>
                          <span className="text-[11px] text-slate-300 font-mono">{cat.id}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {cat.shortDescription || cat.description}
                    </p>

                    {/* Subcategories Pill Section */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <span className="flex items-center space-x-1">
                          <Layers className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Subcategories ({subs.length})</span>
                        </span>
                        <button
                          onClick={() => setSubcategoriesCategory(cat)}
                          className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                        >
                          Manage
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {subs.map((sub, i) => (
                          <span
                            key={sub.id || i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                          >
                            {sub.name}
                          </span>
                        ))}
                        {subs.length === 0 && (
                          <span className="text-[10px] text-slate-400 italic">No subcategories defined.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {calculatedBooks.toLocaleString()} <span className="text-[11px] font-normal text-slate-500">books</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => moveCategoryOrder(cat.id, 'up')}
                      disabled={index === 0}
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveCategoryOrder(cat.id, 'down')}
                      disabled={index === filteredCategories.length - 1}
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setCategoryToEdit(cat);
                        setIsCategoryModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setCategoryToDelete(cat)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      title="Delete Category"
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

      {/* Category Add/Edit Modal */}
      <AdminCategoryModal
        isOpen={isCategoryModalOpen}
        categoryToEdit={categoryToEdit}
        totalCategoriesCount={categories.length}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setCategoryToEdit(null);
        }}
        onSave={handleSaveCategory}
      />

      {/* Dedicated Subcategories Management Modal */}
      <AdminSubcategoriesModal
        isOpen={!!subcategoriesCategory}
        category={subcategoriesCategory}
        onClose={() => setSubcategoriesCategory(null)}
        onAddSubcategory={addSubcategory}
        onUpdateSubcategory={updateSubcategory}
        onDeleteSubcategory={deleteSubcategory}
        onToggleSubcategoryStatus={toggleSubcategoryStatus}
        onReorderSubcategories={reorderSubcategories}
      />

      {/* Category Deletion Confirmation Modal */}
      <AdminCategoryDeleteModal
        isOpen={!!categoryToDelete}
        category={categoryToDelete}
        assignedBooksCount={
          categoryToDelete
            ? (bookCountMap.get(categoryToDelete.name.toLowerCase()) || 0) + (categoryToDelete.bookCount || 0)
            : 0
        }
        onClose={() => setCategoryToDelete(null)}
        onConfirmDelete={(catId) => {
          deleteCategory(catId);
          onShowToast('Category Deleted', 'Category removed successfully.', 'warning');
          onAddAuditLog('Delete Category', `Deleted category ID: ${catId}`);
        }}
      />
    </div>
  );
};
