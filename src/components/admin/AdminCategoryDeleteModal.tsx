import React from 'react';
import { AlertTriangle, Trash2, X, BookOpen, Layers } from 'lucide-react';
import { Category } from '../../types';

interface AdminCategoryDeleteModalProps {
  isOpen: boolean;
  category: Category | null;
  assignedBooksCount: number;
  onClose: () => void;
  onConfirmDelete: (categoryId: string) => void;
}

export const AdminCategoryDeleteModal: React.FC<AdminCategoryDeleteModalProps> = ({
  isOpen,
  category,
  assignedBooksCount,
  onClose,
  onConfirmDelete
}) => {
  if (!isOpen || !category) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Danger Header */}
        <div className="p-6 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            Delete Category?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            You are about to delete <strong>"{category.name}"</strong> and all its subcategory taxonomy mappings.
          </p>

          {/* Warning Banner */}
          {assignedBooksCount > 0 && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-left flex items-start space-x-3">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300">
                  {assignedBooksCount} Active Books Mapped
                </h4>
                <p className="text-[11px] text-amber-800 dark:text-amber-400/90 mt-0.5">
                  Books currently associated with this category will retain their metadata but won't be indexed under this category filter.
                </p>
              </div>
            </div>
          )}

          {category.subcategories && category.subcategories.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-left">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center space-x-1.5 mb-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                <span>Affected Subcategories ({category.subcategories.length}):</span>
              </span>
              <div className="flex flex-wrap gap-1">
                {category.subcategories.map((sub, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {sub.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmDelete(category.id);
              onClose();
            }}
            className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>Confirm Deletion</span>
          </button>
        </div>
      </div>
    </div>
  );
};
