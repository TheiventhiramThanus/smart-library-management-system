import React, { useState, useEffect } from 'react';
import {
  X,
  Edit,
  Save,
  Shield,
  Lock,
  Globe,
  Users,
  Check,
  Tag,
  BookOpen,
  FileText,
  Layers,
  GraduationCap,
  Compass
} from 'lucide-react';
import { DigitalResource, DigitalResourceType, DigitalResourceAccessControl, UserRole } from '../../types';

interface AdminDigitalResourceEditModalProps {
  isOpen: boolean;
  resource: DigitalResource | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<DigitalResource>) => void;
  onShowToast: (title: string, message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

const RESOURCE_TYPES: DigitalResourceType[] = [
  'E-books',
  'PDFs',
  'Research papers',
  'Journals',
  'Articles',
  'Study materials',
  'Documents'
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

export const AdminDigitalResourceEditModal: React.FC<AdminDigitalResourceEditModalProps> = ({
  isOpen,
  resource,
  onClose,
  onSave,
  onShowToast
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [authorAffiliation, setAuthorAffiliation] = useState('');
  const [resourceType, setResourceType] = useState<DigitalResourceType>('E-books');
  const [subject, setSubject] = useState('Computer Science & AI');
  const [abstract, setAbstract] = useState('');
  const [doi, setDoi] = useState('');
  const [language, setLanguage] = useState('English');
  const [thumbnail, setThumbnail] = useState('');
  const [accessControl, setAccessControl] = useState<DigitalResourceAccessControl>('Public');
  const [allowedRoles, setAllowedRoles] = useState<UserRole[]>(['student', 'librarian', 'admin']);
  const [restrictedPasscode, setRestrictedPasscode] = useState('');
  const [restrictedNotes, setRestrictedNotes] = useState('');
  const [status, setStatus] = useState<'published' | 'unpublished' | 'archived'>('published');
  const [tagsInput, setTagsInput] = useState('');
  const [department, setDepartment] = useState('');
  const [isPeerReviewed, setIsPeerReviewed] = useState(true);

  useEffect(() => {
    if (resource) {
      setTitle(resource.title || '');
      setAuthor(resource.author || '');
      setAuthorAffiliation(resource.authorAffiliation || '');
      setResourceType(resource.resourceType || 'E-books');
      setSubject(resource.subject || resource.category || 'Computer Science & AI');
      setAbstract(resource.abstract || '');
      setDoi(resource.doi || '');
      setLanguage(resource.language || 'English');
      setThumbnail(resource.thumbnail || '');
      setAccessControl(resource.accessControl || 'Public');
      setAllowedRoles(resource.allowedRoles || ['student', 'librarian', 'admin']);
      setRestrictedPasscode(resource.restrictedPasscode || '');
      setRestrictedNotes(resource.restrictedNotes || '');
      setStatus(resource.status || 'published');
      setTagsInput((resource.tags || []).join(', '));
      setDepartment(resource.department || '');
      setIsPeerReviewed(resource.isPeerReviewed !== undefined ? resource.isPeerReviewed : true);
    }
  }, [resource]);

  if (!isOpen || !resource) return null;

  const toggleRole = (role: UserRole) => {
    if (allowedRoles.includes(role)) {
      if (allowedRoles.length === 1) {
        onShowToast('Validation Notice', 'At least one role group must remain assigned.', 'warning');
        return;
      }
      setAllowedRoles(allowedRoles.filter(r => r !== role));
    } else {
      setAllowedRoles([...allowedRoles, role]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onShowToast('Validation Error', 'Title cannot be empty.', 'error');
      return;
    }
    if (!author.trim()) {
      onShowToast('Validation Error', 'Author cannot be empty.', 'error');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const updates: Partial<DigitalResource> = {
      title: title.trim(),
      author: author.trim(),
      authorAffiliation: authorAffiliation.trim() || undefined,
      resourceType,
      subject,
      category: subject,
      abstract: abstract.trim(),
      doi: doi.trim() || undefined,
      language,
      thumbnail: thumbnail.trim(),
      accessControl,
      allowedRoles: accessControl === 'Specific roles' ? allowedRoles : (accessControl === 'Public' ? ['student', 'librarian', 'admin', 'guest'] : ['student', 'librarian', 'admin']),
      restrictedPasscode: accessControl === 'Restricted' ? restrictedPasscode.trim() : undefined,
      restrictedNotes: accessControl === 'Restricted' ? restrictedNotes.trim() : undefined,
      status,
      tags,
      department: department.trim() || undefined,
      isPeerReviewed
    };

    onSave(resource.id, updates);
    onShowToast('Changes Saved', `Updated metadata for "${title}".`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white border-2 border-black rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b-2 border-black bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black">
              <Edit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-black">Edit Resource Metadata</h2>
              <p className="text-xs text-black/70 font-medium">
                Update bibliographic citation, access control policies, and discovery taxonomy.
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
        <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Top Identifier Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-100 rounded-2xl border-2 border-black/20 text-xs font-bold text-black">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-black text-white rounded-md font-mono text-[11px]">{resource.id}</span>
              <span className="text-black/60 font-mono">Format: {resource.fileFormat || resource.format}</span>
              <span className="text-black/60 font-mono">Size: {resource.fileSize}</span>
              <span className="text-black/60 font-mono">Version: {resource.version}</span>
            </div>
            <div className="flex items-center gap-2 text-black/70">
              <span>Views: <strong>{resource.viewCount?.toLocaleString()}</strong></span>
              <span>•</span>
              <span>Downloads: <strong>{(resource.downloadsCount || resource.downloadCount || 0).toLocaleString()}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-black mb-1.5">Document Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Resource Classification Type *</label>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value as DigitalResourceType)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
              >
                {RESOURCE_TYPES.map(rt => (
                  <option key={rt} value={rt}>{rt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Academic Discipline / Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
              >
                {SUBJECT_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Author(s) / Lead Investigator *</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Affiliation / Faculty Group</label>
              <input
                type="text"
                value={authorAffiliation}
                onChange={(e) => setAuthorAffiliation(e.target.value)}
                placeholder="e.g. MIT CSAIL"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">DOI Number</label>
              <input
                type="text"
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="10.1016/j..."
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Cover Thumbnail Image URL</label>
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          {/* Access Control & Governance */}
          <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-4">
            <h4 className="text-xs font-black text-black uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Access Control Policy & Clearance Tier</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { id: 'Public', label: 'Public Access', desc: 'Open to all visitors', icon: Globe },
                { id: 'Registered users', label: 'Registered Users', desc: 'Requires login', icon: Users },
                { id: 'Specific roles', label: 'Specific Roles', desc: 'Role restricted', icon: Shield },
                { id: 'Restricted', label: 'Restricted', desc: 'Passcode locked', icon: Lock }
              ].map(tier => {
                const Icon = tier.icon;
                const isSelected = accessControl === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setAccessControl(tier.id as DigitalResourceAccessControl)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white border-black shadow-sm'
                        : 'bg-white text-black border-black/40 hover:border-black'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs mb-1">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tier.label}</span>
                    </div>
                    <p className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-black/70'}`}>
                      {tier.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {accessControl === 'Specific roles' && (
              <div className="p-3 rounded-xl bg-white border-2 border-black space-y-2">
                <div className="text-[11px] font-black text-black">Active Clearance Roles:</div>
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

            {accessControl === 'Restricted' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-white border-2 border-black">
                <div>
                  <label className="block text-[11px] font-black text-black mb-1">Passcode / Keyphrase</label>
                  <input
                    type="text"
                    value={restrictedPasscode}
                    onChange={(e) => setRestrictedPasscode(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-black text-xs font-mono font-bold text-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-black mb-1">Clearance Reason</label>
                  <input
                    type="text"
                    value={restrictedNotes}
                    onChange={(e) => setRestrictedNotes(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border-2 border-black text-xs font-bold text-black"
                  />
                </div>
              </div>
            )}

            {/* Status & Peer Review */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/20">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-black">Publication Status:</span>
                {(['published', 'unpublished', 'archived'] as const).map(st => (
                  <label key={st} className="flex items-center gap-1.5 text-xs font-bold text-black capitalize cursor-pointer">
                    <input
                      type="radio"
                      name="edit-status"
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

          {/* Abstract & Tags */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-black mb-1.5">Abstract / Executive Summary *</label>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-black mb-1.5">Taxonomy Tags (comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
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
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
