import React, { useState, useRef } from 'react';
import {
  X,
  RefreshCw,
  FileUp,
  Check,
  AlertTriangle,
  FileText,
  History,
  Info
} from 'lucide-react';
import { DigitalResource } from '../../types';

interface AdminDigitalResourceReplaceModalProps {
  isOpen: boolean;
  resource: DigitalResource | null;
  onClose: () => void;
  onReplace: (id: string, fileData: {
    fileName: string;
    fileSize: string;
    fileFormat: string;
    newVersion: string;
    changeNote: string;
    fileUrl?: string;
  }) => void;
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export const AdminDigitalResourceReplaceModal: React.FC<AdminDigitalResourceReplaceModalProps> = ({
  isOpen,
  resource,
  onClose,
  onReplace,
  onShowToast
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('6.2 MB');
  const [fileFormat, setFileFormat] = useState('PDF');
  const [newVersion, setNewVersion] = useState('v1.1');
  const [changeNote, setChangeNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Auto initialize version increment when resource changes
  React.useEffect(() => {
    if (resource) {
      const currentVer = resource.version || 'v1.0';
      const match = currentVer.match(/v?(\d+)\.(\d+)/);
      if (match) {
        const major = parseInt(match[1], 10);
        const minor = parseInt(match[2], 10) + 1;
        setNewVersion(`v${major}.${minor}`);
      } else {
        setNewVersion('v2.0');
      }
      setFileName('');
      setChangeNote('');
      setFileFormat(resource.fileFormat || resource.format || 'PDF');
    }
  }, [resource]);

  if (!isOpen || !resource) return null;

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file: File) => {
    const name = file.name;
    setFileName(name);
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    setFileSize(`${sizeInMb} MB`);

    const ext = name.split('.').pop()?.toUpperCase();
    if (ext) {
      setFileFormat(ext);
    }
    onShowToast('New Asset Detected', `Loaded replacement "${name}" (${sizeInMb} MB).`, 'info');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName && !fileSize) {
      onShowToast('Validation Error', 'Please select a replacement file to upload.', 'error');
      return;
    }
    if (!changeNote.trim()) {
      onShowToast('Validation Error', 'Please provide a changelog note explaining what was updated in this revision.', 'error');
      return;
    }

    onReplace(resource.id, {
      fileName: fileName || `${resource.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 25)}-${newVersion}.${fileFormat.toLowerCase()}`,
      fileSize: fileSize || '5.0 MB',
      fileFormat: fileFormat || 'PDF',
      newVersion: newVersion.trim() || 'v2.0',
      changeNote: changeNote.trim()
    });

    onShowToast('Asset Replaced', `Replaced binary file for "${resource.title}". Version bumped to ${newVersion}.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-black bg-amber-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black">
              <RefreshCw className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-black">Replace Digital Asset Binary</h2>
              <p className="text-xs text-black/70 font-medium">
                Upload an updated file revision while preserving historical version logs and download statistics.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl border-2 border-black hover:bg-slate-200 text-black transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Target Resource Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-1.5">
            <div className="text-[10px] font-black uppercase text-black/60">Target Resource Document</div>
            <div className="text-sm font-black text-black line-clamp-1">{resource.title}</div>
            <div className="flex items-center gap-2 text-xs font-mono text-black/70">
              <span>Current Asset: <strong>{resource.fileName || 'document.pdf'}</strong></span>
              <span>•</span>
              <span>Version: <strong>{resource.version || 'v1.0'}</strong></span>
              <span>•</span>
              <span>Size: <strong>{resource.fileSize}</strong></span>
            </div>
          </div>

          {/* Upload Drop Zone */}
          <div>
            <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
              Select Replacement File *
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept=".pdf,.epub,.docx,.pptx,.txt,.md,.zip"
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-black bg-amber-50'
                  : 'border-black/50 hover:border-black hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-white border-2 border-black flex items-center justify-center">
                <FileUp className="w-5 h-5 text-black" />
              </div>
              <div className="text-xs font-black text-black">
                {fileName ? (
                  <span className="text-black font-mono flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 inline" />
                    <span>{fileName}</span>
                    <span className="px-2 py-0.5 bg-black text-white rounded text-[10px]">{fileSize}</span>
                  </span>
                ) : (
                  'Click to browse or drag & drop replacement revision'
                )}
              </div>
              <p className="text-[11px] text-black/60 mt-1">
                Accepted formats: PDF, EPUB, DOCX, PPTX, TXT, MD, ZIP
              </p>
            </div>
          </div>

          {/* Version & Size Inputs */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-black text-black mb-1">New Version Stamp *</label>
              <input
                type="text"
                value={newVersion}
                onChange={(e) => setNewVersion(e.target.value)}
                placeholder="v2.0"
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-black text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1">File Format</label>
              <input
                type="text"
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value)}
                placeholder="PDF"
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1">File Size</label>
              <input
                type="text"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="e.g. 5.2 MB"
                className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          {/* Changelog Note */}
          <div>
            <label className="block text-xs font-black text-black mb-1">
              Revision Changelog / Replacement Note *
            </label>
            <textarea
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              rows={3}
              placeholder="e.g., Updated Chapter 4 figures, corrected typo in equation 3.2, and embedded high-resolution vector charts."
              className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black resize-y"
              required
            />
          </div>

          <div className="p-3 bg-amber-50 border-2 border-amber-300 rounded-2xl text-[11px] text-amber-900 font-medium flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              The previous file asset ({resource.version || 'v1.0'}) will be automatically archived in the resource version history log with full administrative download capability.
            </span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-black">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border-2 border-black hover:bg-slate-100 text-xs font-black text-black transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-2 shadow-md transition-all border-2 border-black cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Confirm Replacement & Increment Version</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
