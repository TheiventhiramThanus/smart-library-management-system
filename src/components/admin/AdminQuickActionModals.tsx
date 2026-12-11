import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Layers,
  FileText,
  UserPlus,
  Send,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Calendar,
  Download
} from 'lucide-react';
import { Book, Author, Category, DigitalResource, UserRole } from '../../types';
import { CATEGORIES } from '../../data/mockBooks';

export type QuickActionType =
  | 'add_book'
  | 'add_author'
  | 'add_category'
  | 'add_resource'
  | 'add_user'
  | 'send_notification'
  | 'generate_report'
  | null;

interface AdminQuickActionModalsProps {
  activeModal: QuickActionType;
  onClose: () => void;
  onAddBook: (book: Partial<Book>) => void;
  onAddAuthor?: (author: Partial<Author>) => void;
  onAddCategory?: (category: Partial<Category>) => void;
  onAddResource?: (resource: Partial<DigitalResource>) => void;
  onAddUser?: (user: any) => void;
  onSendNotification?: (notif: { title: string; message: string; target: string; priority: string }) => void;
  onGenerateReport?: (reportType: string, format: string, range: string) => void;
}

export const AdminQuickActionModals: React.FC<AdminQuickActionModalsProps> = ({
  activeModal,
  onClose,
  onAddBook,
  onAddAuthor,
  onAddCategory,
  onAddResource,
  onAddUser,
  onSendNotification,
  onGenerateReport
}) => {
  // 1. Book Form State
  const [bookForm, setBookForm] = useState<Partial<Book>>({
    title: '',
    author: '',
    isbn: `978-0${Math.floor(100000000 + Math.random() * 900000000)}`,
    category: 'Computer Science',
    publisher: 'Academic Press',
    publishYear: 2025,
    pages: 380,
    totalCopies: 5,
    availableCopies: 5,
    description: '',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    tags: ['Academic', 'Core'],
    difficulty: 'Intermediate',
    format: 'ebook',
    rating: 5.0,
    reviewCount: 1
  });

  // 2. Author Form State
  const [authorForm, setAuthorForm] = useState({
    name: '',
    role: 'Distinguished Professor & Author',
    bio: '',
    affiliation: 'MIT Computer Science & Artificial Intelligence Lab',
    nationality: 'United States',
    categories: ['Technology', 'Programming'],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    quote: 'Knowledge expands when shared across open systems.'
  });

  // 3. Category Form State
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    shortDescription: '',
    description: '',
    topics: 'Systems, Algorithms, Computing',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    bookCount: 1200
  });

  // 4. Digital Resource Form State
  const [resourceForm, setResourceForm] = useState({
    title: '',
    author: '',
    resourceType: 'E-Books',
    subject: 'Computer Science & AI',
    doi: '10.1145/3371038',
    format: 'EPUB',
    pages: 420,
    abstract: ''
  });

  // 5. User Form State
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    membershipId: `SCH-${Math.floor(10000 + Math.random() * 90000)}`,
    department: 'Computer Science & Engineering',
    role: 'student' as UserRole
  });

  // 6. Broadcast Notification State
  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    target: 'all',
    priority: 'info'
  });

  // 7. Generate Report State
  const [reportType, setReportType] = useState('full_catalog');
  const [reportFormat, setReportFormat] = useState('csv');
  const [reportRange, setReportRange] = useState('month');

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 text-black max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center font-black">
              {activeModal === 'add_book' && <BookOpen className="w-5 h-5" />}
              {activeModal === 'add_author' && <Sparkles className="w-5 h-5" />}
              {activeModal === 'add_category' && <Layers className="w-5 h-5" />}
              {activeModal === 'add_resource' && <FileText className="w-5 h-5" />}
              {activeModal === 'add_user' && <UserPlus className="w-5 h-5" />}
              {activeModal === 'send_notification' && <Send className="w-5 h-5" />}
              {activeModal === 'generate_report' && <FileSpreadsheet className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-xl font-black text-black">
                {activeModal === 'add_book' && 'Add Book to Catalog'}
                {activeModal === 'add_author' && 'Register New Academic Author'}
                {activeModal === 'add_category' && 'Add Knowledge Category'}
                {activeModal === 'add_resource' && 'Catalog Digital Resource / Paper'}
                {activeModal === 'add_user' && 'Create Scholar / User Account'}
                {activeModal === 'send_notification' && 'Broadcast System Notification'}
                {activeModal === 'generate_report' && 'Generate Analytics Report'}
              </h3>
              <p className="text-xs text-black font-semibold">Institutional Administrative Action</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border border-black hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. ADD BOOK FORM */}
        {activeModal === 'add_book' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (bookForm.title && bookForm.author) {
                onAddBook(bookForm);
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Book Title</label>
                <input
                  type="text"
                  value={bookForm.title || ''}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  placeholder="e.g. Distributed Consensus & Raft"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Author Name</label>
                <input
                  type="text"
                  value={bookForm.author || ''}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  placeholder="e.g. Diego Ongaro"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Academic Category</label>
                <select
                  value={bookForm.category || 'Computer Science'}
                  onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  {CATEGORIES.slice(1).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-black">ISBN Code</label>
                <input
                  type="text"
                  value={bookForm.isbn || ''}
                  onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Physical Copies</label>
                <input
                  type="number"
                  value={bookForm.totalCopies || 5}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setBookForm({ ...bookForm, totalCopies: num, availableCopies: num });
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Cover Image URL</label>
              <input
                type="text"
                value={bookForm.coverUrl || ''}
                onChange={(e) => setBookForm({ ...bookForm, coverUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-mono text-[11px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-black">Academic Synopsis</label>
              <textarea
                value={bookForm.description || ''}
                onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                rows={3}
                placeholder="Comprehensive reference covering distributed consensus..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save to Catalog</span>
              </button>
            </div>
          </form>
        )}

        {/* 2. ADD AUTHOR FORM */}
        {activeModal === 'add_author' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (authorForm.name) {
                if (onAddAuthor) onAddAuthor(authorForm);
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Author Full Name</label>
                <input
                  type="text"
                  value={authorForm.name}
                  onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                  placeholder="e.g. Barbara Liskov"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Academic Role / Title</label>
                <input
                  type="text"
                  value={authorForm.role}
                  onChange={(e) => setAuthorForm({ ...authorForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Institutional Affiliation</label>
              <input
                type="text"
                value={authorForm.affiliation}
                onChange={(e) => setAuthorForm({ ...authorForm, affiliation: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-black">Biography & Research Highlights</label>
              <textarea
                value={authorForm.bio}
                onChange={(e) => setAuthorForm({ ...authorForm, bio: e.target.value })}
                rows={3}
                placeholder="Turing Award laureate known for Liskov substitution principle..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Register Author</span>
              </button>
            </div>
          </form>
        )}

        {/* 3. ADD CATEGORY FORM */}
        {activeModal === 'add_category' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (categoryForm.name) {
                if (onAddCategory) {
                  onAddCategory({
                    id: categoryForm.name.toLowerCase().replace(/\s+/g, '-'),
                    name: categoryForm.name,
                    shortDescription: categoryForm.shortDescription,
                    description: categoryForm.description,
                    topics: categoryForm.topics.split(',').map(t => t.trim()),
                    coverImage: categoryForm.coverImage,
                    bookCount: categoryForm.bookCount
                  });
                }
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="space-y-1">
              <label className="block text-black">Category / Domain Name</label>
              <input
                type="text"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                placeholder="e.g. Quantum Computing & Cryptography"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-black">Key Topics (comma separated)</label>
              <input
                type="text"
                value={categoryForm.topics}
                onChange={(e) => setCategoryForm({ ...categoryForm, topics: e.target.value })}
                placeholder="Qubits, RSA, Post-Quantum, Lattice"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-black">Short Description</label>
              <textarea
                value={categoryForm.shortDescription}
                onChange={(e) => setCategoryForm({ ...categoryForm, shortDescription: e.target.value })}
                rows={2}
                placeholder="Foundations of quantum information theory..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Create Category</span>
              </button>
            </div>
          </form>
        )}

        {/* 4. ADD DIGITAL RESOURCE FORM */}
        {activeModal === 'add_resource' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (resourceForm.title) {
                if (onAddResource) onAddResource(resourceForm as any);
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="space-y-1">
              <label className="block text-black">Document / Resource Title</label>
              <input
                type="text"
                value={resourceForm.title}
                onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                placeholder="e.g. Spanner: Google's Globally-Distributed Database"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Primary Author / Group</label>
                <input
                  type="text"
                  value={resourceForm.author}
                  onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })}
                  placeholder="e.g. Corbett et al."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Resource Type</label>
                <select
                  value={resourceForm.resourceType}
                  onChange={(e) => setResourceForm({ ...resourceForm, resourceType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="E-Books">E-Books</option>
                  <option value="Research Papers">Research Papers</option>
                  <option value="Theses & Dissertations">Theses & Dissertations</option>
                  <option value="Journals">Journals</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Digital Object Identifier (DOI)</label>
                <input
                  type="text"
                  value={resourceForm.doi}
                  onChange={(e) => setResourceForm({ ...resourceForm, doi: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">File Format</label>
                <select
                  value={resourceForm.format}
                  onChange={(e) => setResourceForm({ ...resourceForm, format: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="PDF">PDF (Portable Document)</option>
                  <option value="EPUB">EPUB (E-Book)</option>
                  <option value="HTML5">HTML5 (Web Reader)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Upload Resource</span>
              </button>
            </div>
          </form>
        )}

        {/* 5. ADD USER FORM */}
        {activeModal === 'add_user' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (userForm.name && userForm.email) {
                if (onAddUser) onAddUser(userForm);
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Full Legal Name</label>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  placeholder="e.g. Samantha Wu"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Academic Email Address</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="samantha.wu@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Faculty Department</label>
                <input
                  type="text"
                  value={userForm.department}
                  onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Assigned Access Role</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="student">Student Scholar</option>
                  <option value="librarian">Librarian Staff</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Register Scholar</span>
              </button>
            </div>
          </form>
        )}

        {/* 6. BROADCAST NOTIFICATION */}
        {activeModal === 'send_notification' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (notifForm.title && notifForm.message) {
                if (onSendNotification) onSendNotification(notifForm);
                onClose();
              }
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="space-y-1">
              <label className="block text-black">Notification Title</label>
              <input
                type="text"
                value={notifForm.title}
                onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                placeholder="e.g. Scheduled System Maintenance / New Catalog Volumes"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Target Audience</label>
                <select
                  value={notifForm.target}
                  onChange={(e) => setNotifForm({ ...notifForm, target: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="all">All Registered Users (Scholars & Faculty)</option>
                  <option value="students">Students Only</option>
                  <option value="librarians">Circulation & Librarian Staff</option>
                  <option value="overdue">Users with Overdue Loans</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Urgency / Priority</label>
                <select
                  value={notifForm.priority}
                  onChange={(e) => setNotifForm({ ...notifForm, priority: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="info">General Info (Standard)</option>
                  <option value="warning">Important Alert</option>
                  <option value="urgent">Urgent Circulation Notice</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-black">Broadcast Message Content</label>
              <textarea
                value={notifForm.message}
                onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                rows={3}
                placeholder="Enter details of announcement to be dispatched..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Send Broadcast</span>
              </button>
            </div>
          </form>
        )}

        {/* 7. GENERATE REPORT */}
        {activeModal === 'generate_report' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (onGenerateReport) {
                onGenerateReport(reportType, reportFormat, reportRange);
              }
              onClose();
            }}
            className="space-y-4 text-xs font-black"
          >
            <div className="space-y-1">
              <label className="block text-black">Report Dataset</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
              >
                <option value="full_catalog">Complete Catalog & Inventory Assessment</option>
                <option value="circulation_fines">Circulation, Loans & Fine Schedules</option>
                <option value="user_reading_telemetry">Scholar Reading Hours & Completion Rates</option>
                <option value="ai_vector_audit">AI Recommendation Affinity & Conversion Audit</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Export File Format</label>
                <select
                  value={reportFormat}
                  onChange={(e) => setReportFormat(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="csv">CSV Spreadsheet (.csv)</option>
                  <option value="json">JSON Data Structure (.json)</option>
                  <option value="pdf">Summary Printable (.pdf)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Reporting Timeframe</label>
                <select
                  value={reportRange}
                  onChange={(e) => setReportRange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none cursor-pointer"
                >
                  <option value="week">Past 7 Days</option>
                  <option value="month">Current Month (30 Days)</option>
                  <option value="quarter">Academic Semester (90 Days)</option>
                  <option value="year">Full Academic Year</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-black space-y-1">
              <p className="text-[11px] font-black text-black">Dataset Summary Notice:</p>
              <p className="text-[11px] text-black font-medium leading-relaxed">
                Generated reports include anonymized scholar IDs, inventory copy tracking, fine summaries, and vector affinity indices.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Export & Download Report</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
