import React, { useState, useMemo } from 'react';
import {
  Laptop,
  Search,
  Plus,
  Filter,
  Download,
  Eye,
  FileText,
  Video,
  Headphones,
  BookOpen,
  Lock,
  Globe,
  ExternalLink,
  Edit2,
  Trash2,
  X,
  Shield,
  Layers,
  Sparkles,
  HardDrive,
  GraduationCap
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { DigitalResource, DigitalResourceType, DigitalResourceAccessControl } from '../../types';

interface LibrarianDigitalResourcesProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianDigitalResources: React.FC<LibrarianDigitalResourcesProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const {
    digitalResources,
    addDigitalResource,
    updateDigitalResource,
    deleteDigitalResource,
    incrementResourceDownloads,
    incrementResourceViews
  } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [accessFilter, setAccessFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [previewResource, setPreviewResource] = useState<DigitalResource | null>(null);
  const [editingResource, setEditingResource] = useState<DigitalResource | null>(null);

  const [resourceForm, setResourceForm] = useState<Partial<DigitalResource>>({
    title: '',
    author: '',
    resourceType: 'E-books',
    subject: 'Computer Science',
    category: 'Technology',
    format: 'PDF',
    fileSize: '15.4 MB',
    accessControl: 'Public',
    abstract: '',
    thumbnail: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=400&q=80',
    fileUrl: 'https://smartlib.university.edu/digital/resource.pdf'
  });

  const filtered = useMemo(() => {
    return digitalResources.filter(r => {
      const matchSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.subject && r.subject.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchType = typeFilter === 'All' || r.resourceType === typeFilter;
      const matchAccess = accessFilter === 'All' || (r.accessControl || 'Public') === accessFilter;
      return matchSearch && matchType && matchAccess;
    });
  }, [digitalResources, searchQuery, typeFilter, accessFilter]);

  const handleOpenAdd = () => {
    setResourceForm({
      title: '',
      author: '',
      resourceType: 'E-books',
      subject: 'Computer Science',
      category: 'Technology',
      format: 'PDF',
      fileSize: '18.2 MB',
      accessControl: 'Public',
      abstract: '',
      thumbnail: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=400&q=80',
      fileUrl: 'https://smartlib.university.edu/digital/resource.pdf'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (res: DigitalResource) => {
    setEditingResource(res);
    setResourceForm({ ...res });
    setShowEditModal(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceForm.title || !resourceForm.author) {
      onShowToast('Please provide a resource title and author.', 'error');
      return;
    }
    const newRes: Omit<DigitalResource, 'id'> = {
      title: resourceForm.title || 'Untitled Resource',
      author: resourceForm.author || 'Author',
      authorAffiliation: 'Smart Library Campus',
      resourceType: (resourceForm.resourceType as DigitalResourceType) || 'E-books',
      subject: resourceForm.subject || 'General Academic',
      category: resourceForm.category || 'Academic',
      publishedDate: new Date().toISOString().split('T')[0],
      publishedYear: 2026,
      language: 'English',
      thumbnail: resourceForm.thumbnail || 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=400&q=80',
      abstract: resourceForm.abstract || 'Digital academic publication available for university patrons.',
      format: resourceForm.format || 'PDF',
      downloadsCount: 0,
      viewCount: 0,
      rating: 4.8,
      fileSize: resourceForm.fileSize || '12 MB',
      fileFormat: resourceForm.format || 'PDF',
      accessControl: (resourceForm.accessControl as DigitalResourceAccessControl) || 'Public',
      status: 'published',
      fileUrl: resourceForm.fileUrl || 'https://smartlib.university.edu'
    };
    addDigitalResource(newRes);
    setShowAddModal(false);
    onShowToast(`Digital resource "${newRes.title}" added (Sub-Maintained by Librarian)`, 'success');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;
    updateDigitalResource(editingResource.id, resourceForm);
    setShowEditModal(false);
    onShowToast(`Digital resource "${resourceForm.title}" updated`, 'success');
  };

  const handleDelete = (id: string, title: string) => {
    deleteDigitalResource(id);
    onShowToast(`Digital resource "${title}" unlinked from repository`, 'info');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300">
                E-Library & Media Repository
              </span>
              <span className="text-xs text-neutral-500 font-mono">Digital Asset Management</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Digital Resources & E-Catalog
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Manage online e-books, research journals, lecture recordings, and audiobook streams with role-based patron tiers.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Digital Item</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search e-books, journals, video lectures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black focus:outline-none font-medium"
            />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Formats</option>
              <option value="ebook">E-Books</option>
              <option value="journal">Journals & Papers</option>
              <option value="video">Lecture Videos</option>
              <option value="audiobook">Audiobooks</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resource Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Digital Stacks</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {filtered.length} Items
            </span>
          </div>
          <span className="text-xs text-neutral-500 font-mono">Instant digital streaming & downloads</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Item & Creator</th>
                <th className="p-3.5">Format & Size</th>
                <th className="p-3.5">Access Tier</th>
                <th className="p-3.5 text-center">Reads / Views</th>
                <th className="p-3.5 text-center">Downloads</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-neutral-100 border border-black flex items-center justify-center shrink-0">
                        {item.resourceType === 'E-books' && <BookOpen className="w-4 h-4 text-black" />}
                        {item.resourceType === 'PDFs' && <FileText className="w-4 h-4 text-black" />}
                        {item.resourceType === 'Journals' && <Layers className="w-4 h-4 text-black" />}
                        {item.resourceType === 'Research papers' && <GraduationCap className="w-4 h-4 text-black" />}
                        {item.resourceType === 'Study materials' && <HardDrive className="w-4 h-4 text-black" />}
                        {!['E-books', 'PDFs', 'Journals', 'Research papers', 'Study materials'].includes(item.resourceType) && (
                          <Laptop className="w-4 h-4 text-black" />
                        )}
                      </div>
                      <div className="min-w-0 max-w-xs">
                        <p className="font-extrabold text-black truncate">{item.title}</p>
                        <p className="text-[11px] text-neutral-600 truncate">{item.author}</p>
                        <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">{item.subject} • {item.publishedYear}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-3.5 font-mono text-[11px]">
                    <span className="font-bold text-black">{item.format || item.fileFormat || 'PDF'}</span>
                    <span className="block text-[10px] text-neutral-500">{item.fileSize || '15 MB'}</span>
                  </td>

                  <td className="p-3.5">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 border border-neutral-300 text-neutral-800">
                      {item.accessControl || 'Public'}
                    </span>
                  </td>

                  <td className="p-3.5 text-center font-mono font-bold text-black">
                    {(item.viewCount || 120).toLocaleString()}
                  </td>

                  <td className="p-3.5 text-center font-mono font-bold text-black">
                    {(item.downloadsCount || item.downloadCount || 45).toLocaleString()}
                  </td>

                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setPreviewResource(item);
                          incrementResourceViews(item.id);
                        }}
                        className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black"
                        title="Preview Resource"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black"
                        title="Edit Resource"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-rose-600"
                        title="Delete Resource"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD DIGITAL RESOURCE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Catalog Digital Resource</h3>
            <p className="text-xs text-neutral-600 mb-4">Publish e-books, journal PDFs, or campus study materials.</p>

            <form onSubmit={handleCreate} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={resourceForm.title}
                  onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="e.g. Modern Robotics 2nd Ed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Author / Institution *</label>
                <input
                  type="text"
                  required
                  value={resourceForm.author}
                  onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="e.g. Dr. Geoffrey Hinton"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Resource Type</label>
                  <select
                    value={resourceForm.resourceType}
                    onChange={(e) => setResourceForm({ ...resourceForm, resourceType: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="E-books">E-Books (PDF/EPUB)</option>
                    <option value="PDFs">PDF Document</option>
                    <option value="Journals">Journal Paper</option>
                    <option value="Research papers">Research Paper</option>
                    <option value="Study materials">Study Materials</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Access Tier</label>
                  <select
                    value={resourceForm.accessControl}
                    onChange={(e) => setResourceForm({ ...resourceForm, accessControl: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="Public">Public (All Patrons)</option>
                    <option value="Registered users">Registered Users Only</option>
                    <option value="Specific roles">Faculty & Researchers</option>
                    <option value="Restricted">Restricted Access</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Abstract / Overview</label>
                <textarea
                  rows={2}
                  value={resourceForm.abstract}
                  onChange={(e) => setResourceForm({ ...resourceForm, abstract: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="Summary of digital contents..."
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Direct CDN / Cloud URL</label>
                <input
                  type="url"
                  value={resourceForm.fileUrl}
                  onChange={(e) => setResourceForm({ ...resourceForm, fileUrl: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl font-mono"
                  placeholder="https://..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Publish Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DIGITAL RESOURCE MODAL */}
      {showEditModal && editingResource && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Edit Digital Resource</h3>
            <p className="text-xs text-neutral-600 mb-4">Update metadata, format, or access privileges.</p>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={resourceForm.title}
                  onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Author / Institution *</label>
                <input
                  type="text"
                  required
                  value={resourceForm.author}
                  onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Resource Type</label>
                  <select
                    value={resourceForm.resourceType}
                    onChange={(e) => setResourceForm({ ...resourceForm, resourceType: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="E-books">E-Books (PDF/EPUB)</option>
                    <option value="PDFs">PDF Document</option>
                    <option value="Journals">Journal Paper</option>
                    <option value="Research papers">Research Paper</option>
                    <option value="Study materials">Study Materials</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Access Tier</label>
                  <select
                    value={resourceForm.accessControl}
                    onChange={(e) => setResourceForm({ ...resourceForm, accessControl: e.target.value as any })}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="Public">Public (All Patrons)</option>
                    <option value="Registered users">Registered Users Only</option>
                    <option value="Specific roles">Faculty & Researchers</option>
                    <option value="Restricted">Restricted Access</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Update Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewResource && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setPreviewResource(null)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                {previewResource.resourceType}
              </span>
              <span className="text-xs text-neutral-500 font-mono">{previewResource.format} • {previewResource.fileSize}</span>
            </div>
            <h3 className="text-lg font-black text-black mb-1">{previewResource.title}</h3>
            <p className="text-xs text-neutral-700 font-semibold mb-3">By {previewResource.author}</p>
            
            <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl mb-4 text-xs text-neutral-700 leading-relaxed">
              <p className="font-bold mb-1">Abstract:</p>
              <p>{previewResource.abstract || 'No abstract available.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-4">
              <div className="p-2.5 bg-neutral-100 rounded-xl border border-neutral-200">
                <span className="text-[10px] text-neutral-500 block">Access Permission</span>
                <span className="font-bold text-black">{previewResource.accessControl || 'Public'}</span>
              </div>
              <div className="p-2.5 bg-neutral-100 rounded-xl border border-neutral-200">
                <span className="text-[10px] text-neutral-500 block">Total Downloads</span>
                <span className="font-bold text-black">{previewResource.downloadsCount || 0}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPreviewResource(null)}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  incrementResourceDownloads(previewResource.id);
                  onShowToast(`Downloading "${previewResource.title}"`, 'success');
                  setPreviewResource(null);
                }}
                className="px-5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download Asset
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
