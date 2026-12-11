import React, { useState } from 'react';
import {
  X,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Layers,
  Calendar,
  CheckSquare,
  Square
} from 'lucide-react';
import { Book } from '../../types';

interface AdminBookExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  allBooks: Book[];
  filteredBooks: Book[];
  selectedBooks: Book[];
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

type ExportScope = 'selected' | 'filtered' | 'all';
type ExportFormat = 'csv' | 'json';

export const AdminBookExportModal: React.FC<AdminBookExportModalProps> = ({
  isOpen,
  onClose,
  allBooks,
  filteredBooks,
  selectedBooks,
  onShowToast
}) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [scope, setScope] = useState<ExportScope>(selectedBooks.length > 0 ? 'selected' : 'all');
  
  // Column Selection
  const [includedFields, setIncludedFields] = useState<Record<string, boolean>>({
    id: true,
    title: true,
    author: true,
    isbn: true,
    category: true,
    publisher: true,
    publishYear: true,
    pages: true,
    language: true,
    format: true,
    status: true,
    totalCopies: true,
    availableCopies: true,
    rating: true,
    locationShelf: true,
    difficulty: true,
    tags: true,
    description: false
  });

  if (!isOpen) return null;

  const targetDataset: Book[] =
    scope === 'selected' && selectedBooks.length > 0
      ? selectedBooks
      : scope === 'filtered'
      ? filteredBooks
      : allBooks;

  const toggleField = (fieldKey: string) => {
    setIncludedFields(prev => ({
      ...prev,
      [fieldKey]: !prev[fieldKey]
    }));
  };

  const selectAllFields = (val: boolean) => {
    const updated: Record<string, boolean> = {};
    Object.keys(includedFields).forEach(k => {
      updated[k] = val;
    });
    setIncludedFields(updated);
  };

  const handleExecuteExport = () => {
    if (targetDataset.length === 0) {
      onShowToast('Empty Dataset', 'No book records found in the chosen export scope.', 'warning');
      return;
    }

    const timestamp = new Date().toISOString().split('T')[0];
    const activeFields = Object.keys(includedFields).filter(k => includedFields[k]);

    if (format === 'json') {
      const exportJsonData = targetDataset.map(b => {
        const row: Record<string, any> = {};
        activeFields.forEach(f => {
          row[f] = (b as any)[f];
        });
        return row;
      });

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportJsonData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `catalog_export_${scope}_${timestamp}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      // CSV format
      const headerRow = activeFields.join(',');
      const bodyRows = targetDataset.map(b => {
        return activeFields.map(f => {
          const val = (b as any)[f];
          if (val === undefined || val === null) return '""';
          if (Array.isArray(val)) return `"${val.join('; ')}"`;
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',');
      });

      const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent([headerRow, ...bodyRows].join('\n'));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", csvContent);
      downloadAnchor.setAttribute("download", `catalog_export_${scope}_${timestamp}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }

    onShowToast('Export Downloaded', `Exported ${targetDataset.length} books successfully.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border-2 border-black bg-black text-white">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-black">
                Export Catalog Records
              </h2>
              <p className="text-xs text-black font-bold">
                Download formatted book catalog dataset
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

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Export Scope */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase text-black">Select Dataset Scope</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setScope('selected')}
                disabled={selectedBooks.length === 0}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  scope === 'selected'
                    ? 'border-black bg-black text-white'
                    : selectedBooks.length === 0
                    ? 'border-black/20 bg-slate-50 text-black/40 cursor-not-allowed'
                    : 'border-black/40 bg-white text-black hover:border-black'
                }`}
              >
                <p className="text-xs font-black">Selected Books</p>
                <p className="text-[10px] font-mono mt-0.5">{selectedBooks.length} items selected</p>
              </button>

              <button
                type="button"
                onClick={() => setScope('filtered')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  scope === 'filtered'
                    ? 'border-black bg-black text-white'
                    : 'border-black/40 bg-white text-black hover:border-black'
                }`}
              >
                <p className="text-xs font-black">Filtered View</p>
                <p className="text-[10px] font-mono mt-0.5">{filteredBooks.length} items matching search</p>
              </button>

              <button
                type="button"
                onClick={() => setScope('all')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  scope === 'all'
                    ? 'border-black bg-black text-white'
                    : 'border-black/40 bg-white text-black hover:border-black'
                }`}
              >
                <p className="text-xs font-black">Entire Catalog</p>
                <p className="text-[10px] font-mono mt-0.5">{allBooks.length} total repository titles</p>
              </button>
            </div>
          </div>

          {/* Export Format */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase text-black">File Format</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormat('csv')}
                className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 transition-all cursor-pointer ${
                  format === 'csv'
                    ? 'border-black bg-black text-white'
                    : 'border-black/40 bg-white text-black hover:border-black'
                }`}
              >
                <FileSpreadsheet className="w-5 h-5" />
                <div className="text-left">
                  <p className="text-xs font-black">CSV Spreadsheet</p>
                  <p className="text-[10px] opacity-80">Excel & Google Sheets compatible</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 transition-all cursor-pointer ${
                  format === 'json'
                    ? 'border-black bg-black text-white'
                    : 'border-black/40 bg-white text-black hover:border-black'
                }`}
              >
                <FileText className="w-5 h-5" />
                <div className="text-left">
                  <p className="text-xs font-black">Structured JSON</p>
                  <p className="text-[10px] opacity-80">API & Database ingestion payload</p>
                </div>
              </button>
            </div>
          </div>

          {/* Field Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <label className="text-xs font-black uppercase text-black">Included Metadata Attributes</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectAllFields(true)}
                  className="text-[11px] font-bold text-black underline hover:text-black/70 cursor-pointer"
                >
                  Select All
                </button>
                <span className="text-black/40">•</span>
                <button
                  type="button"
                  onClick={() => selectAllFields(false)}
                  className="text-[11px] font-bold text-black underline hover:text-black/70 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.keys(includedFields).map(fieldKey => (
                <label
                  key={fieldKey}
                  className="flex items-center gap-2 p-2 rounded-xl border border-black/30 bg-white hover:bg-slate-50 cursor-pointer text-xs font-bold text-black capitalize select-none"
                >
                  <input
                    type="checkbox"
                    checked={includedFields[fieldKey]}
                    onChange={() => toggleField(fieldKey)}
                    className="w-4 h-4 rounded border-2 border-black text-black focus:ring-0 cursor-pointer"
                  />
                  <span>{fieldKey.replace(/([A-Z])/g, ' $1')}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t-2 border-black bg-white flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleExecuteExport}
            className="px-6 py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 font-black text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download {targetDataset.length} Records (.{format.toUpperCase()})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
