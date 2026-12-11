import React, { useState, useEffect } from 'react';
import {
  X,
  Layers,
  Cpu,
  Code2,
  Atom,
  Briefcase,
  GraduationCap,
  BookOpen,
  Feather,
  Landmark,
  Brain,
  Shield,
  Database,
  Globe,
  Sparkles,
  Terminal,
  Activity,
  Zap,
  Compass,
  Flame,
  Award,
  Image as ImageIcon,
  CheckCircle2,
  Plus,
  Trash2,
  HelpCircle
} from 'lucide-react';
import { Category, Subcategory } from '../../types';

interface AdminCategoryModalProps {
  isOpen: boolean;
  categoryToEdit: Category | null;
  totalCategoriesCount: number;
  onClose: () => void;
  onSave: (categoryData: Omit<Category, 'id'>, editId?: string) => void;
}

const AVAILABLE_ICONS = [
  { name: 'Cpu', icon: Cpu, label: 'Technology / Hardware' },
  { name: 'Code2', icon: Code2, label: 'Programming / Code' },
  { name: 'Atom', icon: Atom, label: 'Science / Physics' },
  { name: 'Briefcase', icon: Briefcase, label: 'Business / Finance' },
  { name: 'GraduationCap', icon: GraduationCap, label: 'Education / Academic' },
  { name: 'BookOpen', icon: BookOpen, label: 'Literature / Reading' },
  { name: 'Feather', icon: Feather, label: 'Fiction / Creative' },
  { name: 'Landmark', icon: Landmark, label: 'History / Heritage' },
  { name: 'Brain', icon: Brain, label: 'Psychology / Mind' },
  { name: 'Layers', icon: Layers, label: 'Engineering / Systems' },
  { name: 'Database', icon: Database, label: 'Data & Storage' },
  { name: 'Shield', icon: Shield, label: 'Cybersecurity' },
  { name: 'Globe', icon: Globe, label: 'Global Studies / Languages' },
  { name: 'Sparkles', icon: Sparkles, label: 'Innovation & AI' },
  { name: 'Terminal', icon: Terminal, label: 'DevOps & Cloud' },
  { name: 'Activity', icon: Activity, label: 'Health & Medicine' },
  { name: 'Compass', icon: Compass, label: 'Exploration & Geography' },
  { name: 'Award', icon: Award, label: 'Honors & Special' }
];

const PRESET_COVERS = [
  { url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80', label: 'Circuit Tech' },
  { url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80', label: 'Matrix Code' },
  { url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80', label: 'Science Lab' },
  { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', label: 'Modern Skyscraper' },
  { url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80', label: 'Classroom Lecture' },
  { url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80', label: 'Vintage Library' },
  { url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80', label: 'Cosmic Nebula' },
  { url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80', label: 'Ancient Relic' },
  { url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80', label: 'Neural Mind' },
  { url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80', label: 'Industrial Robotics' }
];

export const AdminCategoryModal: React.FC<AdminCategoryModalProps> = ({
  isOpen,
  categoryToEdit,
  totalCategoriesCount,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [iconName, setIconName] = useState('Layers');
  const [coverImage, setCoverImage] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [bookCount, setBookCount] = useState(0);
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [topicsInput, setTopicsInput] = useState('');
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [newSubBooks, setNewSubBooks] = useState(0);
  const [activeTab, setActiveTab] = useState<'details' | 'subcategories' | 'appearance'>('details');

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || '');
      setIconName(categoryToEdit.iconName || 'Layers');
      setCoverImage(categoryToEdit.coverImage || '');
      setShortDescription(categoryToEdit.shortDescription || '');
      setDescription(categoryToEdit.description || '');
      setBookCount(categoryToEdit.bookCount || 0);
      setDisplayOrder(categoryToEdit.displayOrder || 1);
      setIsActive(categoryToEdit.isActive !== false && categoryToEdit.status !== 'inactive');
      setTopicsInput((categoryToEdit.topics || []).join(', '));
      setSubcategories(categoryToEdit.subcategories || []);
    } else {
      setName('');
      setIconName('Cpu');
      setCoverImage('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80');
      setShortDescription('');
      setDescription('');
      setBookCount(0);
      setDisplayOrder(totalCategoriesCount + 1);
      setIsActive(true);
      setTopicsInput('');
      setSubcategories([]);
    }
    setActiveTab('details');
  }, [categoryToEdit, totalCategoriesCount, isOpen]);

  if (!isOpen) return null;

  const handleAddSubcategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    const newSub: Subcategory = {
      id: `sub-${Date.now()}`,
      name: newSubName.trim(),
      description: newSubDesc.trim(),
      bookCount: Number(newSubBooks) || 0,
      slug: newSubName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      isActive: true,
      displayOrder: subcategories.length + 1
    };

    setSubcategories(prev => [...prev, newSub]);
    setNewSubName('');
    setNewSubDesc('');
    setNewSubBooks(0);
  };

  const handleRemoveSubcategory = (subId: string) => {
    setSubcategories(prev => prev.filter(s => s.id !== subId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedTopics = topicsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const categoryPayload: Omit<Category, 'id'> = {
      name: name.trim(),
      iconName: iconName || 'Layers',
      coverImage: coverImage.trim() || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      shortDescription: shortDescription.trim() || description.slice(0, 120),
      description: description.trim() || shortDescription.trim(),
      bookCount: Number(bookCount) || (subcategories.reduce((sum, s) => sum + (s.bookCount || 0), 0) || 0),
      status: isActive ? 'active' : 'inactive',
      isActive: isActive,
      displayOrder: Number(displayOrder) || 1,
      subcategories: subcategories,
      topics: parsedTopics.length > 0 ? parsedTopics : [name.trim()],
      featuredAuthors: categoryToEdit?.featuredAuthors || [],
      relatedCategories: categoryToEdit?.relatedCategories || [],
      activeLearners: categoryToEdit?.activeLearners || 1200,
      avgRating: categoryToEdit?.avgRating || 4.8,
      newThisMonth: categoryToEdit?.newThisMonth || 12
    };

    onSave(categoryPayload, categoryToEdit?.id);
    onClose();
  };

  const SelectedIconComponent = AVAILABLE_ICONS.find(i => i.name === iconName)?.icon || Layers;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-semibold">
              <SelectedIconComponent className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {categoryToEdit ? `Edit Category: ${categoryToEdit.name}` : 'Create New Category'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {categoryToEdit ? 'Modify taxonomy metadata, subcategories, and visual assets' : 'Define taxonomy classifications, display sequence, and subcategories'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 bg-slate-50 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            1. Core Details & Status
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('subcategories')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-1.5 ${
              activeTab === 'subcategories'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>2. Subcategories</span>
            <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              {subcategories.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'appearance'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            3. Icon & Visual Cover
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
            {/* TAB 1: CORE DETAILS */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Category Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Technology, Quantum Computing"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Display Order (Sort Hierarchy)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={displayOrder}
                      onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>

                {/* Status Toggle */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-400'}`} />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        Category Status: {isActive ? 'Active (Live in Catalog)' : 'Deactivated (Hidden)'}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isActive
                          ? 'This category is visible to scholars, readers, and recommendation feeds.'
                          : 'Hidden from public navigation and category listings.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      isActive ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isActive ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Short Description (Summary Card) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Brief 1-sentence synopsis displayed on navigation pills and cards"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Comprehensive Description & Academic Scope
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detailed overview of discipline coverage, core literature, and curriculum topics..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Assigned Books Volume (Estimate or Override)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={bookCount}
                      onChange={(e) => setBookCount(parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Key Topics (Comma-separated tags)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Deep Learning, Compilers, Protocols"
                      value={topicsInput}
                      onChange={(e) => setTopicsInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SUBCATEGORIES */}
            {activeTab === 'subcategories' && (
              <div className="space-y-5">
                <div className="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-start space-x-3">
                  <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-900 dark:text-indigo-300 leading-relaxed">
                    Subcategories organize specific disciplines within <strong>{name || 'this category'}</strong> (e.g., Technology → <em>Programming, AI, Cybersecurity, Networking, Databases</em>).
                  </p>
                </div>

                {/* Subcategory Add Form */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                    <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Add New Subcategory</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-1">
                      <input
                        type="text"
                        placeholder="Subcategory name (e.g. AI, Databases)"
                        value={newSubName}
                        onChange={(e) => setNewSubName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="md:col-span-1">
                      <input
                        type="text"
                        placeholder="Description / scope synopsis"
                        value={newSubDesc}
                        onChange={(e) => setNewSubDesc(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Book count"
                        value={newSubBooks || ''}
                        onChange={(e) => setNewSubBooks(parseInt(e.target.value) || 0)}
                        className="w-24 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubcategory}
                        disabled={!newSubName.trim()}
                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subcategory List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold px-1">
                    <span>Configured Subcategories ({subcategories.length})</span>
                    <span>Order & Books</span>
                  </div>

                  {subcategories.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      <Layers className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No subcategories added yet. Use the form above to add branch disciplines.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {subcategories.map((sub, idx) => (
                        <div
                          key={sub.id || idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {sub.name}
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-medium">
                                  {sub.slug || sub.name.toLowerCase().replace(/\s+/g, '-')}
                                </span>
                              </div>
                              {sub.description && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                  {sub.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              {(sub.bookCount ?? 0).toLocaleString()} books
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSubcategory(sub.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                              title="Delete subcategory"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: ICON & APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Select Representative Vector Icon
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {AVAILABLE_ICONS.map((item) => {
                      const IconComp = item.icon;
                      const isSelected = iconName === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setIconName(item.name)}
                          className={`p-3 rounded-xl flex flex-col items-center justify-center space-y-1.5 border transition-all ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm ring-2 ring-indigo-500/20'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <IconComp className="w-5 h-5" />
                          <span className="text-[10px] font-medium text-center truncate w-full">
                            {item.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cover Image */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Cover Image URL
                  </label>
                  <div className="flex space-x-3 mb-3">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  {/* Preset Covers */}
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Or select from high-resolution academic presets:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {PRESET_COVERS.map((preset, idx) => (
                      <div
                        key={idx}
                        onClick={() => setCoverImage(preset.url)}
                        className={`group relative h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          coverImage === preset.url
                            ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                            : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-1.5">
                          <span className="text-[9px] font-semibold text-white leading-tight">
                            {preset.label}
                          </span>
                        </div>
                        {coverImage === preset.url && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                            <CheckCircle2 className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Preview Banner */}
                  {coverImage && (
                    <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-2">
                        Live Visual Preview:
                      </span>
                      <div className="relative h-28 rounded-lg overflow-hidden">
                        <img
                          src={coverImage}
                          alt="Preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
                          <div className="flex items-center space-x-2 text-white">
                            <SelectedIconComponent className="w-5 h-5 text-indigo-400" />
                            <span className="text-base font-bold">{name || 'Category Name'}</span>
                          </div>
                          <span className="text-xs text-slate-300 line-clamp-1 mt-0.5">
                            {shortDescription || 'Short description will appear here...'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {categoryToEdit ? `Modifying ID: ${categoryToEdit.id}` : 'Creating new institutional category'}
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{categoryToEdit ? 'Save Changes' : 'Create Category'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
