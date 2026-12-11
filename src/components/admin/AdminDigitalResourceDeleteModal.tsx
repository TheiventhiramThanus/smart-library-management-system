import React from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { DigitalResource } from '../../types';

interface AdminDigitalResourceDeleteModalProps {
  isOpen: boolean;
  resource: DigitalResource | null;
  bulkIds?: string[];
  onClose: () => void;
  onConfirm: () => void;
}

export const AdminDigitalResourceDeleteModal: React.FC<AdminDigitalResourceDeleteModalProps> = ({
  isOpen,
  resource,
  bulkIds,
  onClose,
  onConfirm
}) => {
  if (!isOpen) return null;

  const isBulk = Boolean(bulkIds && bulkIds.length > 0);
  const count = isBulk ? bulkIds!.length : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden p-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b-2 border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center font-black">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-black">
                {isBulk ? `Delete ${count} Digital Resources` : 'Delete Digital Resource'}
              </h3>
              <p className="text-xs text-black/60 font-medium">Permanent repository action</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-3">
          <p className="text-xs text-black/80 leading-relaxed font-medium">
            {isBulk ? (
              <>Are you sure you want to permanently delete <strong>{count}</strong> digital resources? All associated files, download counters, and version history records will be erased.</>
            ) : (
              <>
                Are you sure you want to permanently delete <strong>"{resource?.title}"</strong>?
                <br />
                <span className="font-mono text-[11px] text-black/60 mt-1 block">
                  File: {resource?.fileName} ({resource?.fileSize}) • {resource?.version}
                </span>
              </>
            )}
          </p>

          <div className="p-3 bg-rose-50 border-2 border-rose-200 rounded-2xl flex items-start gap-2 text-xs font-bold text-rose-900">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>This action cannot be undone. To retain historical files without public exposure, consider using <strong>Archive</strong> instead.</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t-2 border-black">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black border-2 border-black flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Permanently</span>
          </button>
        </div>
      </div>
    </div>
  );
};
