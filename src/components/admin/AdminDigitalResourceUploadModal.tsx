import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  BookOpen,
  Layers,
  Sparkles,
  Compass,
  GraduationCap,
  Shield,
  Lock,
  Globe,
  Users,
  Check,
  AlertCircle,
  FileUp,
  Image as ImageIcon,
  Tag,
  Hash,
  Info
} from 'lucide-react';
import { DigitalResource, DigitalResourceType, DigitalResourceAccessControl, UserRole } from '../../types';

interface AdminDigitalResourceUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (resource: Omit<DigitalResource, 'id'>) => void;
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const RESOURCE_TYPES: { type: DigitalResourceType; label: string; icon: any; defaultExt: string }[] = [
  { type: 'E-books', label: 'E-books', icon: BookOpen, defaultExt: 'EPUB' },
  { type: 'PDFs', label: 'PDFs', icon: FileText, defaultExt: 'PDF' },
  { type: 'Research papers', label: 'Research papers', icon: FileText, defaultExt: 'PDF' },
  { type: 'Journals', label: 'Journals', icon: Layers, defaultExt: 'PDF' },
  { type: 'Articles', label: 'Articles', icon: Compass, defaultExt: 'PDF' },
  { type: 'Study materials', label: 'Study materials', icon: GraduationCap, defaultExt: 'PDF' },
  { type: 'Documents', label: 'Documents', icon: FileText, defaultExt: 'DOCX' }
];

const SUBJECT_OPTIONS = [
  'Computer Science & AI',
  'Physics & Quantum',
  'Biology & Life Sciences',
  'Economics & Finance',
  'Cognitive Psychology',
  'World History',
  'Education & Pedagogy',
  'Cyber Security',
  'Software Engineering'
];

const FORMAT_OPTIONS = ['PDF', 'EPUB', 'DOCX', 'PPTX', 'TXT', 'MD', 'ZIP'];

export const AdminDigitalResourceUploadModal: React.FC<AdminDigitalResourceUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  onShowToast
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resourceType, setResourceType] = useState<DigitalResourceType>('E-books');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [authorAffiliation, setAuthorAffiliation] = useState('');
  const [subject, setSubject] = useState('Computer Science & AI');
  const [language, setLanguage] = useState('English');
  const [abstract, setAbstract] = useState('');
  const [doi, setDoi] = useState('');
  const [pages, setPages] = useState<number>(45);
  const [readTimeMinutes, setReadTimeMinutes] = useState<number>(60);
  const [isPeerReviewed, setIsPeerReviewed] = useState(true);

  // File attributes
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('4.8 MB');
  const [fileFormat, setFileFormat] = useState('PDF');
  const [version, setVersion] = useState('v1.0');
  const [thumbnailUrl, setThumbnailUrl] = useState('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80');

  // Access Control & Status
  const [accessControl, setAccessControl] = useState<DigitalResourceAccessControl>('Public');
  const [allowedRoles, setAllowedRoles] = useState<UserRole[]>(['student', 'librarian', 'admin', 'guest']);
  const [restrictedPasscode, setRestrictedPasscode] = useState('');
  const [restrictedNotes, setRestrictedNotes] = useState('');
  const [status, setStatus] = useState<'published' | 'unpublished' | 'archived'>('published');
  const [tagsInput, setTagsInput] = useState('Academic, Repository');
  const [department, setDepartment] = useState('Faculty of Computer Science');

  // Drag & drop state
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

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

    // Auto extract title if empty
    if (!title) {
      const cleanTitle = name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setTitle(cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1));
    }

    // Auto detect format
    const ext = name.split('.').pop()?.toUpperCase();
    if (ext && FORMAT_OPTIONS.includes(ext)) {
      setFileFormat(ext);
    }

    onShowToast('File Analyzed', `Loaded "${name}" (${sizeInMb} MB). Ready for ingestion.`, 'info');
  };

  const toggleRole = (role: UserRole) => {
    if (allowedRoles.includes(role)) {
      if (allowedRoles.length === 1) {
        onShowToast('Validation Notice', 'At least one role must be selected for restricted access.', 'warning');
        return;
      }
      setAllowedRoles(allowedRoles.filter(r => r !== role));
    } else {
      setAllowedRoles([...allowedRoles, role]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onShowToast('Validation Error', 'Please specify a title for the digital resource.', 'error');
      return;
    }
    if (!author.trim()) {
      onShowToast('Validation Error', 'Author or issuing entity is required.', 'error');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const newResource: Omit<DigitalResource, 'id'> = {
      title: title.trim(),
      author: author.trim(),
      authorAffiliation: authorAffiliation.trim() || undefined,
      resourceType,
      subject,
      category: subject,
      publishedDate: new Date().toISOString().split('T')[0],
      publishedYear: new Date().getFullYear(),
      language,
      thumbnail: thumbnailUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
      abstract: abstract.trim() || 'Scholarly resource archived in the institution digital library.',
      doi: doi.trim() || undefined,
      format: fileFormat,
      fileFormat,
      fileSize: fileSize || '3.5 MB',
      uploadDate: new Date().toISOString().split('T')[0],
      version: version || 'v1.0',
      fileName: fileName || `${title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 25)}.${fileFormat.toLowerCase()}`,
      pages: Number(pages) || 30,
      readTimeMinutes: Number(readTimeMinutes) || 45,
      downloadsCount: 0,
      downloadCount: 0,
      viewCount: 1,
      rating: 5.0,
      isPeerReviewed,
      accessControl,
      allowedRoles: accessControl === 'Specific roles' ? allowedRoles : (accessControl === 'Public' ? ['student', 'librarian', 'admin', 'guest'] : ['student', 'librarian', 'admin']),
      restrictedPasscode: accessControl === 'Restricted' ? restrictedPasscode.trim() : undefined,
      restrictedNotes: accessControl === 'Restricted' ? restrictedNotes.trim() : undefined,
      status,
      tags: tags.length > 0 ? tags : [resourceType, subject],
      department: department.trim() || 'University Libraries',
      versionHistory: [
        {
          version: version || 'v1.0',
          uploadDate: new Date().toISOString().split('T')[0],
          changedBy: 'admin@smartlibrary.edu',
          changeNote: 'Initial digital asset deposit and indexing.',
          fileName: fileName || 'initial-upload',
          fileSize: fileSize || '3.5 MB',
          fileFormat
        }
      ]
    };

    onUpload(newResource);
    onShowToast('Resource Registered', `"${title}" has been successfully uploaded and catalogued.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-black bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-black">Upload Digital Library Resource</h2>
              <p className="text-xs text-black/70 font-medium">
                Ingest e-books, research manuscripts, journals, or institutional documents into the digital repository.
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
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* 1. Resource Type Selector */}
          <div>
            <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
              1. Resource Type Selection *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {RESOURCE_TYPES.map(rt => {
                const Icon = rt.icon;
                const isSelected = resourceType === rt.type;
                return (
                  <button
                    key={rt.type}
                    type="button"
                    onClick={() => {
                      setResourceType(rt.type);
                      if (!fileFormat) setFileFormat(rt.defaultExt);
                    }}
                    className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white border-black shadow-sm'
                        : 'bg-white text-black border-black/30 hover:border-black hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px] font-black leading-tight line-clamp-1">{rt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Drag & Drop File Ingestion Zone */}
          <div>
            <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
              2. File Attachment & Binary Ingestion *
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
                  ? 'border-black bg-slate-100 scale-[1.01]'
                  : 'border-black/50 hover:border-black hover:bg-slate-50 bg-slate-50/50'
              }`}
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-white border-2 border-black flex items-center justify-center shadow-xs">
                <FileUp className="w-6 h-6 text-black" />
              </div>
              <div className="text-sm font-black text-black">
                {fileName ? (
                  <span className="text-black font-mono flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 inline" />
                    <span>{fileName}</span>
                    <span className="text-xs px-2 py-0.5 bg-black text-white rounded-md">{fileSize}</span>
                  </span>
                ) : (
                  'Click to browse or drag & drop document file here'
                )}
              </div>
              <p className="text-xs text-black/60 font-medium mt-1">
                Supported formats: PDF, EPUB, DOCX, PPTX, TXT, Markdown, ZIP (Max 150 MB)
              </p>
            </div>
          </div>

          {/* 3. Basic Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-black mb-1.5">Document Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Designing Data-Intensive Applications"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Author(s) / Originator *</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Dr. Martin Kleppmann"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Affiliation / Institution</label>
              <input
                type="text"
                value={authorAffiliation}
                onChange={(e) => setAuthorAffiliation(e.target.value)}
                placeholder="e.g., University of Cambridge, Computer Lab"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Academic Discipline / Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                {SUBJECT_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-black text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Mandarin">Mandarin</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">DOI / Universal Persistent ID</label>
              <input
                type="text"
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="e.g., 10.1016/j.dataint.2025.01"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Cover Thumbnail URL</label>
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          {/* 4. File Information Parameters */}
          <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
            <h4 className="text-xs font-black text-black uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>File Information & Specifications</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-black text-black mb-1">File Format</label>
                <select
                  value={fileFormat}
                  onChange={(e) => setFileFormat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
                >
                  {FORMAT_OPTIONS.map(fmt => (
                    <option key={fmt} value={fmt}>{fmt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black text-black mb-1">File Size</label>
                <input
                  type="text"
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="e.g. 5.4 MB"
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-black mb-1">Version Identifier</label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0"
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-black mb-1">Estimated Pages</label>
                <input
                  type="number"
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  min={1}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                />
              </div>
            </div>
          </div>

          {/* 5. Access Control & Publishing Status */}
          <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-4">
            <h4 className="text-xs font-black text-black uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Access Control & Institutional Clearance *</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { id: 'Public', label: 'Public Access', desc: 'Available to all scholars & external guests', icon: Globe },
                { id: 'Registered users', label: 'Registered Users', desc: 'Requires authenticated student/staff login', icon: Users },
                { id: 'Specific roles', label: 'Specific Roles', desc: 'Clearance granted to defined user groups', icon: Shield },
                { id: 'Restricted', label: 'Restricted Tier', desc: 'Requires institutional passcode / clearance', icon: Lock }
              ].map(tier => {
                const Icon = tier.icon;
                const isSelected = accessControl === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setAccessControl(tier.id as DigitalResourceAccessControl)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-black text-white border-black shadow-sm'
                        : 'bg-white text-black border-black/40 hover:border-black'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-black text-xs mb-1">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{tier.label}</span>
                      </div>
                      <p className={`text-[10px] leading-tight ${isSelected ? 'text-white/80' : 'text-black/70'}`}>
                        {tier.desc}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="mt-2 text-[10px] font-black flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Active Rule</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Specific Roles Checkbox Selector */}
            {accessControl === 'Specific roles' && (
              <div className="p-3 rounded-xl bg-white border-2 border-black space-y-2">
                <div className="text-[11px] font-black text-black">Select Permitted Role Groups:</div>
                <div className="flex flex-wrap gap-2">
                  {(['student', 'librarian', 'admin'] as UserRole[]).map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleRole(role)}
                      className={`px-3 py-1.5 rounded-lg border-2 text-xs font-black capitalize transition-colors flex items-center gap-1.5 cursor-pointer ${
                        allowedRoles.includes(role)
                          ? 'bg-black text-white border-black'
                          : 'bg-slate-100 text-black border-black/30 hover:border-black'
                      }`}
                    >
                      {allowedRoles.includes(role) && <Check className="w-3 h-3" />}
                      <span>{role}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Restricted Passcode Details */}
            {accessControl === 'Restricted' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-white border-2 border-black">
                <div>
                  <label className="block text-[11px] font-black text-black mb-1">Institutional Passcode / Token</label>
                  <input
                    type="text"
                    value={restrictedPasscode}
                    onChange={(e) => setRestrictedPasscode(e.target.value)}
                    placeholder="e.g. LAB-SECURE-2025"
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-black text-xs font-mono font-bold text-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-black mb-1">Restricted Clearance Notes</label>
                  <input
                    type="text"
                    value={restrictedNotes}
                    onChange={(e) => setRestrictedNotes(e.target.value)}
                    placeholder="e.g. Embargoed until formal publication"
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black"
                  />
                </div>
              </div>
            )}

            {/* Publishing Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/20">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-black">Initial Lifecycle Status:</span>
                {(['published', 'unpublished', 'archived'] as const).map(st => (
                  <label key={st} className="flex items-center gap-1.5 text-xs font-bold text-black capitalize cursor-pointer">
                    <input
                      type="radio"
                      name="upload-status"
                      checked={status === st}
                      onChange={() => setStatus(st)}
                      className="w-4 h-4 accent-black"
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-black text-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPeerReviewed}
                  onChange={(e) => setIsPeerReviewed(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
                <span>Peer-Reviewed Badge</span>
              </label>
            </div>
          </div>

          {/* 6. Abstract & Tags */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-black mb-1.5">Abstract / Overview Synopsis *</label>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                rows={3}
                placeholder="Comprehensive summary of research findings, methodology, or curricular scope..."
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Keywords & Taxonomy Tags (comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Distributed Systems, Cloud, AI, Security"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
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
              <Upload className="w-4 h-4" />
              <span>Complete Ingestion & Publish</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
