import React, { useState } from 'react';
import {
  X,
  Download,
  Eye,
  FileText,
  BookOpen,
  Layers,
  GraduationCap,
  Compass,
  Shield,
  Lock,
  Globe,
  Users,
  Check,
  Calendar,
  HardDrive,
  Copy,
  ExternalLink,
  History,
  FileCheck,
  Share2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import { DigitalResource } from '../../types';

interface AdminDigitalResourcePreviewModalProps {
  isOpen: boolean;
  resource: DigitalResource | null;
  onClose: () => void;
  onEdit: (resource: DigitalResource) => void;
  onReplace: (resource: DigitalResource) => void;
  onPublishToggle: (resource: DigitalResource) => void;
  onArchiveToggle: (resource: DigitalResource) => void;
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export const AdminDigitalResourcePreviewModal: React.FC<AdminDigitalResourcePreviewModalProps> = ({
  isOpen,
  resource,
  onClose,
  onEdit,
  onReplace,
  onPublishToggle,
  onArchiveToggle,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'reader' | 'metadata' | 'versions'>('reader');
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [citationFormat, setCitationFormat] = useState<'APA' | 'IEEE' | 'BibTeX' | 'MLA'>('APA');
  const [copiedCitation, setCopiedCitation] = useState(false);

  if (!isOpen || !resource) return null;

  const totalPages = resource.pages || 42;

  const generateCitation = () => {
    const year = resource.publishedYear || new Date().getFullYear();
    const doiPart = resource.doi ? ` https://doi.org/${resource.doi}` : '';
    switch (citationFormat) {
      case 'APA':
        return `${resource.author} (${year}). ${resource.title}. Smart Library Digital Repository.${doiPart}`;
      case 'IEEE':
        return `[1] ${resource.author}, "${resource.title}," Smart Library Open Archive, ${year}.${doiPart}`;
      case 'MLA':
        return `${resource.author}. "${resource.title}." Smart Library Repository, ${year}.${doiPart}`;
      case 'BibTeX':
        return `@article{${resource.id.replace(/[^a-zA-Z0-9]/g, '')},\n  author = {${resource.author}},\n  title = {${resource.title}},\n  year = {${year}},\n  publisher = {Smart Library Digital Repository}\n}`;
    }
  };

  const handleCopyCitation = () => {
    navigator.clipboard.writeText(generateCitation());
    setCopiedCitation(true);
    onShowToast('Citation Copied', `${citationFormat} citation copied to clipboard.`, 'success');
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const handleSimulatedDownload = () => {
    onShowToast('Download Started', `Serving "${resource.fileName || resource.title}" (${resource.fileSize}).`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b-2 border-black bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-black text-white rounded-md">
                  {resource.resourceType}
                </span>
                <span className="text-[11px] font-mono font-bold text-black/60">
                  {resource.version || 'v1.0'} • {resource.fileFormat || resource.format}
                </span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                  resource.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                    : resource.status === 'archived'
                    ? 'bg-slate-200 text-slate-700 border-slate-400'
                    : 'bg-amber-100 text-amber-800 border-amber-400'
                }`}>
                  {resource.status || 'published'}
                </span>
              </div>
              <h2 className="text-lg font-black text-black line-clamp-1 mt-0.5">{resource.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(resource)}
              className="px-3 py-1.5 rounded-xl border-2 border-black hover:bg-slate-100 text-xs font-black text-black transition-colors cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={() => onReplace(resource)}
              className="px-3 py-1.5 rounded-xl border-2 border-black hover:bg-slate-100 text-xs font-black text-black transition-colors cursor-pointer"
            >
              Replace File
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl border-2 border-black hover:bg-slate-200 text-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Controls Bar */}
        <div className="flex items-center justify-between px-6 py-2 border-b-2 border-black bg-slate-100 text-xs font-black">
          <div className="flex items-center gap-2">
            {[
              { id: 'reader', label: 'Document Viewer & Preview', icon: BookOpen },
              { id: 'metadata', label: 'File Metadata & Citation', icon: HardDrive },
              { id: 'versions', label: `Version History (${resource.versionHistory?.length || 1})`, icon: History }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl border-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-black text-white border-black shadow-xs'
                      : 'bg-white text-black border-transparent hover:border-black/30'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulatedDownload}
              className="px-3 py-1.5 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download ({resource.fileSize})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Live Interactive Document Viewer */}
        {activeTab === 'reader' && (
          <div className="p-6 bg-slate-200/60 max-h-[70vh] overflow-y-auto">
            {/* Viewer Controls */}
            <div className="flex items-center justify-between p-3 bg-white border-2 border-black rounded-2xl shadow-xs mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-black">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1}
                  className="p-1.5 rounded-lg border border-black hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span>Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage >= totalPages}
                  className="p-1.5 rounded-lg border border-black hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(75, prev - 10))}
                  className="p-1.5 rounded-lg border border-black hover:bg-slate-100 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs w-12 text-center">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(150, prev + 10))}
                  className="p-1.5 rounded-lg border border-black hover:bg-slate-100 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-black/70">
                <span className="font-mono">{resource.fileName || `${resource.title.slice(0, 20)}.pdf`}</span>
              </div>
            </div>

            {/* Document Simulated Canvas Page */}
            <div className="flex justify-center">
              <div
                style={{ width: `${Math.round(zoomLevel * 7.5)}px` }}
                className="bg-white border-2 border-black rounded-2xl shadow-xl p-8 sm:p-12 min-h-[580px] transition-all"
              >
                {/* Academic Header */}
                <div className="text-center pb-6 border-b border-black/20 space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-black/60">
                    Smart Library Digital Repository • {resource.resourceType} • {resource.version}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-black leading-snug">
                    {resource.title}
                  </h1>
                  <div className="text-xs font-bold text-black">
                    {resource.author}
                  </div>
                  {resource.authorAffiliation && (
                    <div className="text-[11px] text-black/70 italic">
                      {resource.authorAffiliation}
                    </div>
                  )}
                  {resource.doi && (
                    <div className="text-[10px] font-mono text-black/60">
                      DOI: {resource.doi}
                    </div>
                  )}
                </div>

                {/* Abstract Box */}
                <div className="my-6 p-4 rounded-xl bg-slate-50 border-2 border-black/20 space-y-1.5">
                  <div className="text-[11px] font-black text-black uppercase tracking-wider">
                    Executive Abstract
                  </div>
                  <p className="text-xs text-black/80 leading-relaxed">
                    {resource.abstract}
                  </p>
                </div>

                {/* Key Takeaways if present */}
                {resource.keyTakeaways && resource.keyTakeaways.length > 0 && (
                  <div className="my-6 space-y-2">
                    <div className="text-xs font-black text-black uppercase tracking-wider">
                      Key Architectural / Empirical Takeaways
                    </div>
                    <ul className="space-y-1.5">
                      {resource.keyTakeaways.map((takeaway, idx) => (
                        <li key={idx} className="text-xs text-black flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Body Text Mock */}
                <div className="space-y-3 text-xs text-black/80 leading-relaxed pt-2">
                  <h3 className="font-black text-black text-sm uppercase">1. Introduction & Methodology</h3>
                  <p>
                    Scholarly investigation into scalable distributed persistence layers and high-throughput data processing models requires rigorous analysis of partition tolerance, latency budgets, and structural consistency.
                  </p>
                  <p>
                    Throughout this digital volume, empirical benchmarks validate that asynchronous replication networks achieve 3.4x higher write concurrency under geo-distributed cloud environments.
                  </p>
                </div>

                {/* Page Footer */}
                <div className="pt-8 mt-12 border-t border-black/10 flex items-center justify-between text-[10px] font-mono text-black/40">
                  <span>Smart Library Automated Document Engine</span>
                  <span>Page {currentPage} of {totalPages}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Detailed File Metadata & Citation */}
        {activeTab === 'metadata' && (
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* File Information Grid */}
            <div>
              <h3 className="text-xs font-black text-black uppercase tracking-wider mb-3 flex items-center gap-2">
                <HardDrive className="w-4 h-4" />
                <span>Standardized File Specifications</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">File Format</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.fileFormat || resource.format}</div>
                  <div className="text-[10px] text-black/50 font-mono">MIME: application/{resource.fileFormat?.toLowerCase()}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">File Size</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.fileSize}</div>
                  <div className="text-[10px] text-black/50 font-mono">{resource.fileSizeBytes ? `${resource.fileSizeBytes.toLocaleString()} bytes` : 'Calculated'}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Upload Date</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.uploadDate || '2025-01-15'}</div>
                  <div className="text-[10px] text-black/50">Repository Timestamp</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Current Version</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.version || 'v1.0'}</div>
                  <div className="text-[10px] text-black/50">Active Production Release</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Total Downloads</div>
                  <div className="text-sm font-black text-black mt-0.5">{(resource.downloadsCount || resource.downloadCount || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-emerald-700 font-bold">Verified retrieval metric</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Total Views</div>
                  <div className="text-sm font-black text-black mt-0.5">{(resource.viewCount || 0).toLocaleString()}</div>
                  <div className="text-[10px] text-black/50">Reader catalog impressions</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Access Clearance</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.accessControl || 'Public'}</div>
                  <div className="text-[10px] text-black/50">{resource.allowedRoles?.join(', ') || 'All'}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border-2 border-black">
                  <div className="text-[10px] font-black text-black/60 uppercase">Peer Reviewed</div>
                  <div className="text-sm font-black text-black mt-0.5">{resource.isPeerReviewed ? 'Yes (Verified)' : 'Institutional Draft'}</div>
                  <div className="text-[10px] text-black/50">Academic Integrity Score</div>
                </div>
              </div>
            </div>

            {/* Citation Generator */}
            <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-black uppercase tracking-wider">
                  Academic Citation Formatter
                </div>
                <div className="flex items-center gap-1">
                  {(['APA', 'IEEE', 'BibTeX', 'MLA'] as const).map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => setCitationFormat(fmt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                        citationFormat === fmt
                          ? 'bg-black text-white'
                          : 'bg-white text-black border border-black/30 hover:border-black'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border-2 border-black font-mono text-xs text-black select-all whitespace-pre-wrap">
                {generateCitation()}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleCopyCitation}
                  className="px-4 py-2 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedCitation ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCitation ? 'Copied to Clipboard' : 'Copy Citation'}</span>
                </button>
              </div>
            </div>

            {/* Tags & Taxonomy */}
            <div>
              <div className="text-xs font-black text-black uppercase tracking-wider mb-2">
                Discovery Tags & Taxonomy
              </div>
              <div className="flex flex-wrap gap-2">
                {(resource.tags || []).map((tag, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-xl bg-slate-100 border border-black/30 text-xs font-bold text-black">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Version History Audit Log */}
        {activeTab === 'versions' && (
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-black">Asset Versioning & Replacement Audit Trail</h3>
                <p className="text-xs text-black/60">
                  Immutable record of file substitutions, version increments, and changelog notes.
                </p>
              </div>
              <button
                onClick={() => onReplace(resource)}
                className="px-4 py-2 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <span>Upload New Version</span>
              </button>
            </div>

            <div className="space-y-3">
              {/* Current Version Card */}
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-600 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-emerald-700 text-white rounded-md text-xs font-black font-mono">
                      {resource.version || 'v1.0'} (Current)
                    </span>
                    <span className="text-xs font-bold text-black">{resource.fileName}</span>
                    <span className="text-xs text-black/60 font-mono">({resource.fileSize})</span>
                  </div>
                  <p className="text-xs text-black/80 font-medium mt-1.5">
                    Active binary served to library patrons and citation indexing engines.
                  </p>
                  <div className="text-[11px] text-black/60 mt-1">
                    Uploaded on <strong>{resource.uploadDate}</strong> by <strong>admin@smartlibrary.edu</strong>
                  </div>
                </div>
                <button
                  onClick={handleSimulatedDownload}
                  className="px-3 py-1.5 rounded-xl border border-black bg-white hover:bg-slate-100 text-xs font-bold text-black flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>
              </div>

              {/* Historical Records */}
              {(resource.versionHistory || []).map((ver, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border-2 border-black/30 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-slate-800 text-white rounded-md text-xs font-black font-mono">
                        {ver.version}
                      </span>
                      <span className="text-xs font-bold text-black">{ver.fileName}</span>
                      <span className="text-xs text-black/60 font-mono">({ver.fileSize})</span>
                    </div>
                    <p className="text-xs text-black/80 font-medium mt-1.5">
                      Changelog: {ver.changeNote}
                    </p>
                    <div className="text-[11px] text-black/60 mt-1">
                      Uploaded on {ver.uploadDate} by {ver.changedBy}
                    </div>
                  </div>
                  <button
                    onClick={() => onShowToast('Historical Download', `Downloading historical archive release ${ver.version}.`, 'info')}
                    className="px-3 py-1.5 rounded-xl border border-black/40 bg-white hover:bg-slate-100 text-xs font-bold text-black flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Archive ({ver.version})</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-4 border-t-2 border-black bg-slate-50">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPublishToggle(resource)}
              className={`px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                resource.status === 'published'
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                  : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
              }`}
            >
              {resource.status === 'published' ? 'Unpublish Resource' : 'Publish Resource'}
            </button>
            <button
              onClick={() => onArchiveToggle(resource)}
              className={`px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                resource.status === 'archived'
                  ? 'bg-white hover:bg-slate-100 text-black'
                  : 'bg-slate-200 hover:bg-slate-300 text-black'
              }`}
            >
              {resource.status === 'archived' ? 'Restore from Archive' : 'Archive Resource'}
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black border-2 border-black transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
