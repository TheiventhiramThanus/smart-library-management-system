import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Check,
  Layers,
  ArrowUp,
  ArrowDown,
  BookOpen,
  CheckCircle2,
  FolderTree,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { Category, Subcategory } from '../../types';

interface AdminSubcategoriesModalProps {
  isOpen: boolean;
  category: Category | null;
  onClose: () => void;
  onAddSubcategory: (categoryId: string, subcategory: Omit<Subcategory, 'id'>) => void;
  onUpdateSubcategory: (categoryId: string, subcategoryId: string, updates: Partial<Subcategory>) => void;
  onDeleteSubcategory: (categoryId: string, subcategoryId: string) => void;
  onToggleSubcategoryStatus: (categoryId: string, subcategoryId: string) => void;
  onReorderSubcategories: (categoryId: string, orderedIds: string[]) => void;
}

export const AdminSubcategoriesModal: React.FC<AdminSubcategoriesModalProps> = ({
  isOpen,
  category,
  onClose,
  onAddSubcategory,
  onUpdateSubcategory,
  onDeleteSubcategory,
  onToggleSubcategoryStatus,
  onReorderSubcategories
}) => {
  const [newSubName, setNewSubName] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [newSubBooks, setNewSubBooks] = useState(0);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editBooks, setEditBooks] = useState(0);

  if (!isOpen || !category) return null;

  const subcategories = category.subcategories || [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    onAddSubcategory(category.id, {
      name: newSubName.trim(),
      description: newSubDesc.trim(),
      bookCount: Number(newSubBooks) || 0,
      slug: newSubName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      isActive: true,
      displayOrder: subcategories.length + 1
    });

    setNewSubName('');
    setNewSubDesc('');
    setNewSubBooks(0);
  };

  const startEdit = (sub: Subcategory) => {
    setEditingSubId(sub.id);
    setEditName(sub.name);
    setEditDesc(sub.description || '');
    setEditBooks(sub.bookCount || 0);
  };

  const saveEdit = (subId: string) => {
    if (!editName.trim()) return;
    onUpdateSubcategory(category.id, subId, {
      name: editName.trim(),
      description: editDesc.trim(),
      bookCount: Number(editBooks) || 0,
      slug: editName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    });
    setEditingSubId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === subcategories.length - 1) return;

    const newSubs = [...subcategories];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newSubs[index];
    newSubs[index] = newSubs[targetIndex];
    newSubs[targetIndex] = temp;

    onReorderSubcategories(category.id, newSubs.map(s => s.id));
  };

  const totalSubBooks = subcategories.reduce((sum, s) => sum + (s.bookCount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>{category.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-semibold">
                  Subcategories ({subcategories.length})
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage branch disciplines, active statuses, volume allotments, and sequence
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

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-3 gap-2 px-6 py-3 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs">
          <div className="text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-white">{subcategories.length}</span> Subcategories
          </div>
          <div className="text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {subcategories.filter(s => s.isActive !== false).length}
            </span> Active
          </div>
          <div className="text-slate-600 dark:text-slate-400 text-right">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">{totalSubBooks.toLocaleString()}</span> Total Books
          </div>
        </div>

        {/* Add Subcategory Form */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <form onSubmit={handleAdd} className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
              <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Register New Subcategory</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  required
                  placeholder="Subcategory name (e.g. AI)"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="Brief synopsis or description"
                  value={newSubDesc}
                  onChange={(e) => setNewSubDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="sm:col-span-3 flex space-x-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Books"
                  value={newSubBooks || ''}
                  onChange={(e) => setNewSubBooks(parseInt(e.target.value) || 0)}
                  className="w-20 px-2.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={!newSubName.trim()}
                  className="flex-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs flex items-center justify-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Subcategories List */}
        <div className="p-6 max-h-80 overflow-y-auto space-y-2">
          {subcategories.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <FolderTree className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No subcategories found for {category.name}. Add subcategories like <em>AI, Databases, Cybersecurity</em> above.
              </p>
            </div>
          ) : (
            subcategories.map((sub, index) => {
              const isEditing = editingSubId === sub.id;
              const isSubActive = sub.isActive !== false;

              return (
                <div
                  key={sub.id || index}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isSubActive
                      ? 'bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-70'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            placeholder="Description"
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="sm:col-span-3 flex space-x-2">
                          <input
                            type="number"
                            min={0}
                            value={editBooks}
                            onChange={(e) => setEditBooks(parseInt(e.target.value) || 0)}
                            className="w-16 px-2 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(sub.id)}
                            className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                            title="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSubId(null)}
                            className="p-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {/* Up / Down Reorder */}
                        <div className="flex flex-col space-y-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMove(index, 'up')}
                            className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 transition-colors"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === subcategories.length - 1}
                            onClick={() => handleMove(index, 'down')}
                            className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 transition-colors"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center">
                          {index + 1}
                        </span>

                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {sub.name}
                            </span>
                            <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-mono">
                              {sub.slug || sub.name.toLowerCase().replace(/\s+/g, '-')}
                            </span>
                            {!isSubActive && (
                              <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-semibold">
                                Inactive
                              </span>
                            )}
                          </div>
                          {sub.description && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {sub.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Controls */}
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center space-x-1">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          <span>{(sub.bookCount ?? 0).toLocaleString()}</span>
                        </span>

                        {/* Status Toggle */}
                        <button
                          type="button"
                          onClick={() => onToggleSubcategoryStatus(category.id, sub.id)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                            isSubActive ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                          title={isSubActive ? 'Click to deactivate' : 'Click to activate'}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              isSubActive ? 'translate-x-4.5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => startEdit(sub)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                          title="Edit subcategory"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => onDeleteSubcategory(category.id, sub.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete subcategory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
