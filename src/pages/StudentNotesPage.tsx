import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';
import {
  BookOpen,
  FileText,
  Bookmark,
  Sparkles,
  Plus,
  Search,
  Tag,
  Copy,
  Download,
  Trash2,
  Edit3,
  CheckCircle2,
  ExternalLink,
  Highlighter,
  Quote,
  Share2,
  Filter,
  Layers,
  ChevronDown
} from 'lucide-react';

interface StudentNotesPageProps {
  navigate: (route: string, param?: string) => void;
}

interface NoteItem {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  chapter: string;
  pageNumber: number;
  highlightText: string;
  userNote: string;
  tags: string[];
  createdAt: string;
  color: 'yellow' | 'green' | 'blue' | 'purple';
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookAuthor: 'Martin Kleppmann',
    chapter: 'Chapter 5: Replication & Partitioning',
    pageNumber: 154,
    highlightText: 'A replica that is synchronous guarantees an up-to-date copy of the data, but if that replica does not respond, the write cannot be processed.',
    userNote: 'Crucial trade-off between write availability and strict consistency in distributed databases. Reference this for the CS440 research project on distributed consensus.',
    tags: ['Replication', 'Distributed Systems', 'Research', 'Exam Prep'],
    createdAt: '2026-08-14',
    color: 'yellow'
  },
  {
    id: 'note-2',
    bookId: 'book-2',
    bookTitle: 'Clean Architecture: A Craftsman\'s Guide',
    bookAuthor: 'Robert C. Martin',
    chapter: 'Chapter 22: The Clean Architecture Model',
    pageNumber: 203,
    highlightText: 'Source code dependencies must point only inward, toward higher-level policies.',
    userNote: 'The Dependency Inversion Principle applied at the macro architectural level. Domain entities should remain agnostic of external frameworks and UI libraries.',
    tags: ['Architecture', 'Software Engineering', 'Best Practices'],
    createdAt: '2026-08-12',
    color: 'green'
  },
  {
    id: 'note-3',
    bookId: 'book-3',
    bookTitle: 'Thinking, Fast and Slow',
    bookAuthor: 'Daniel Kahneman',
    chapter: 'Part 1: Two Systems',
    pageNumber: 42,
    highlightText: 'System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control. System 2 allocates attention to effortful mental operations.',
    userNote: 'Dual-process theory explanation of cognitive biases. When users encounter complex UI layouts, System 2 load increases dramatically.',
    tags: ['Cognitive Psychology', 'UX Design', 'Mental Models'],
    createdAt: '2026-08-08',
    color: 'blue'
  },
  {
    id: 'note-4',
    bookId: 'book-4',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    bookAuthor: 'Stuart Russell & Peter Norvig',
    chapter: 'Chapter 3: Solving Problems by Searching',
    pageNumber: 94,
    highlightText: 'An admissible heuristic never overestimates the cost to reach the goal. Because g(n) is the actual cost to reach n, f(n) never overestimates the true cost.',
    userNote: 'Key mathematical condition ensuring A* algorithm optimality. Required for the upcoming AI midterm.',
    tags: ['AI Foundations', 'Algorithms', 'Heuristics'],
    createdAt: '2026-08-04',
    color: 'purple'
  }
];

export const StudentNotesPage: React.FC<StudentNotesPageProps> = ({ navigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [citationFormat, setCitationFormat] = useState<'APA' | 'MLA' | 'IEEE' | 'BibTeX'>('APA');
  const [showCitationModal, setShowCitationModal] = useState<NoteItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Note Form State
  const [newBookTitle, setNewBookTitle] = useState('Designing Data-Intensive Applications');
  const [newBookAuthor, setNewBookAuthor] = useState('Martin Kleppmann');
  const [newChapter, setNewChapter] = useState('');
  const [newPageNumber, setNewPageNumber] = useState<number>(1);
  const [newHighlight, setNewHighlight] = useState('');
  const [newUserNote, setNewUserNote] = useState('');
  const [newTagsStr, setNewTagsStr] = useState('Research, Study');

  // Extract all unique tags
  const allTags = ['All', ...Array.from(new Set((notes || []).flatMap(n => n.tags || [])))];

  // Filtered notes
  const filteredNotes = (notes || []).filter(note => {
    const noteTags = note.tags || [];
    if (selectedTag !== 'All' && !noteTags.includes(selectedTag)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (note.bookTitle || '').toLowerCase().includes(q) ||
        (note.highlightText || '').toLowerCase().includes(q) ||
        (note.userNote || '').toLowerCase().includes(q) ||
        (note.chapter || '').toLowerCase().includes(q) ||
        noteTags.some(t => (t || '').toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Handle Add Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserNote.trim() && !newHighlight.trim()) {
      showToast('Incomplete Note', 'Please provide either a quote or a personal study note.', 'error');
      return;
    }

    const newNoteObj: NoteItem = {
      id: `note-${Date.now()}`,
      bookId: 'book-1',
      bookTitle: newBookTitle,
      bookAuthor: newBookAuthor,
      chapter: newChapter || 'General Annotation',
      pageNumber: Number(newPageNumber) || 1,
      highlightText: newHighlight.trim(),
      userNote: newUserNote.trim(),
      tags: newTagsStr.split(',').map(t => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString().split('T')[0],
      color: 'yellow'
    };

    setNotes([newNoteObj, ...notes]);
    setIsAddModalOpen(false);
    setNewHighlight('');
    setNewUserNote('');
    setNewChapter('');
    showToast('Annotation Saved', 'New study note successfully added to your notebook.', 'success');
  };

  // Delete note
  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    showToast('Note Deleted', 'Annotation removed from your notebook.', 'info');
  };

  // Generate citation string
  const generateCitation = (note: NoteItem, format: 'APA' | 'MLA' | 'IEEE' | 'BibTeX') => {
    const authorSplit = note.bookAuthor.split(' ');
    const lastName = authorSplit[authorSplit.length - 1];
    const firstInitial = authorSplit[0] ? authorSplit[0][0] + '.' : '';

    switch (format) {
      case 'APA':
        return `${lastName}, ${firstInitial} (2024). ${note.bookTitle} (p. ${note.pageNumber}). University Library Press.`;
      case 'MLA':
        return `${lastName}, ${note.bookAuthor.split(' ')[0]}. "${note.bookTitle}." SmartLibrary Editions, 2024, p. ${note.pageNumber}.`;
      case 'IEEE':
        return `[1] ${firstInitial} ${lastName}, "${note.bookTitle}," 3rd ed., SmartLibrary Press, 2024, pp. ${note.pageNumber}.`;
      case 'BibTeX':
        return `@book{${lastName.toLowerCase()}2024,\n  author = {${note.bookAuthor}},\n  title = {${note.bookTitle}},\n  year = {2024},\n  pages = {${note.pageNumber}},\n  publisher = {SmartLibrary Academic Press}\n}`;
      default:
        return `${note.bookAuthor}. ${note.bookTitle}.`;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to Clipboard', 'Citation text ready to paste in your bibliography.', 'success');
  };

  // Export Notes
  const handleExportMarkdown = () => {
    const mdContent = `# Academic Study Notes & Highlights
Generated for ${currentUser.name} (${currentUser.department})
Date: ${new Date().toLocaleDateString()}

${notes.map(n => `
---
## ${n.bookTitle} by ${n.bookAuthor}
- **Chapter**: ${n.chapter} (Page ${n.pageNumber})
- **Tags**: ${(n.tags || []).join(', ')}
- **Date**: ${n.createdAt}

> "${n.highlightText}"

**Scholar's Annotation**:
${n.userNote}
`).join('\n')}
`;
    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Study_Notes_${currentUser.name.replace(/\s+/g, '_')}.md`;
    a.click();
    showToast('Notes Exported', 'Markdown study compendium downloaded.', 'success');
  };

  return (
    <DashboardWrapper currentView="notes" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Highlighter className="w-3.5 h-3.5" />
              Scholarly Notebook & Citation Studio
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Reading Notes & Highlights
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Organize digital book highlights, chapter reflections, tags, and generate academic citations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportMarkdown}
              className="px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-xs font-black text-black flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-black" />
              Export Notes (.MD)
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Annotation
            </button>
          </div>
        </div>

        {/* Stats Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Total Notes</span>
              <FileText className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {notes.length}
            </div>
            <p className="text-[11px] text-black font-medium">Across 4 volumes</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Quotes Saved</span>
              <Quote className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {notes.filter(n => n.highlightText).length}
            </div>
            <p className="text-[11px] text-black font-bold">Direct excerpts</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Unique Topics</span>
              <Tag className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              {allTags.length - 1}
            </div>
            <p className="text-[11px] text-black font-medium">Active research tags</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border-2 border-black shadow-sm space-y-1">
            <div className="flex items-center justify-between text-black">
              <span className="text-xs font-black uppercase tracking-wider">Citations Made</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-black">
              18
            </div>
            <p className="text-[11px] text-black font-bold">APA & IEEE generated</p>
          </div>
        </div>

        {/* Toolbar: Search & Tag Chips */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-black absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search through annotations, highlighted excerpts, tags, or chapter titles..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-black text-xs sm:text-sm text-black font-bold placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          {/* Tag Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-black uppercase tracking-wider text-black shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter by Topic:
            </span>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1 rounded-full text-xs font-black whitespace-nowrap transition-all border-2 border-black cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-black text-white'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredNotes.map(note => (
            <div
              key={note.id}
              className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                {/* Header info */}
                <div className="flex items-start justify-between gap-2 border-b-2 border-black pb-3">
                  <div>
                    <h3 className="font-black text-base text-black leading-tight">
                      {note.bookTitle}
                    </h3>
                    <p className="text-xs text-black font-bold mt-0.5">
                      by {note.bookAuthor} • <span className="font-black">{note.chapter} (p. {note.pageNumber})</span>
                    </p>
                  </div>

                  <span className="text-[11px] font-mono font-black text-black px-2 py-0.5 rounded border border-black bg-slate-50 shrink-0">
                    {note.createdAt}
                  </span>
                </div>

                {/* Highlighted Quote Excerpt */}
                {note.highlightText && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-black space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-black">
                      <Quote className="w-3 h-3" /> Direct Book Excerpt:
                    </div>
                    <p className="text-xs font-serif italic text-black leading-relaxed">
                      "{note.highlightText}"
                    </p>
                  </div>
                )}

                {/* Personal Study Note */}
                {note.userNote && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black">
                      Scholar's Analysis & Reflection:
                    </span>
                    <p className="text-xs sm:text-sm text-black font-medium leading-relaxed">
                      {note.userNote}
                    </p>
                  </div>
                )}

                {/* Tag Pills */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(note.tags || []).map(t => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-black text-white text-[10px] font-black uppercase tracking-wider"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t-2 border-black flex items-center justify-between">
                <button
                  onClick={() => setShowCitationModal(note)}
                  className="px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Cite Source</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => copyToClipboard(`"${note.highlightText}"\n— ${note.bookTitle} (p. ${note.pageNumber})\nNote: ${note.userNote}`)}
                    className="p-2 rounded-xl border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                    title="Copy Note & Quote"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="p-2 rounded-xl border-2 border-black hover:bg-slate-100 text-black transition-colors cursor-pointer"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Citation Generator Modal */}
        {showCitationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 text-black">
              <div className="flex items-start justify-between border-b-2 border-black pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white text-[10px] font-black uppercase mb-1">
                    <Sparkles className="w-3 h-3" /> Academic Citation Studio
                  </div>
                  <h4 className="text-xl font-black">{showCitationModal.bookTitle}</h4>
                  <p className="text-xs font-bold text-black/70">Page reference: {showCitationModal.pageNumber}</p>
                </div>
              </div>

              {/* Format Switcher */}
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider block">Select Citation Standard:</span>
                <div className="grid grid-cols-4 gap-2">
                  {(['APA', 'MLA', 'IEEE', 'BibTeX'] as const).map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => setCitationFormat(fmt)}
                      className={`py-2 rounded-xl text-xs font-black border-2 border-black transition-all cursor-pointer ${
                        citationFormat === fmt
                          ? 'bg-black text-white'
                          : 'bg-white text-black hover:bg-slate-100'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generated Text Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black font-mono text-xs text-black leading-relaxed select-all">
                {generateCitation(showCitationModal, citationFormat)}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowCitationModal(null)}
                  className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    copyToClipboard(generateCitation(showCitationModal, citationFormat));
                    setShowCitationModal(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Citation</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Note Modal */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-black max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <h4 className="text-xl font-black">Add New Research Note</h4>
                </div>
              </div>

              <form onSubmit={handleAddNote} className="space-y-4 text-xs font-bold">
                <div className="space-y-1">
                  <label className="block text-black font-black">Book Title</label>
                  <input
                    type="text"
                    value={newBookTitle}
                    onChange={(e) => setNewBookTitle(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-black font-black">Author</label>
                    <input
                      type="text"
                      value={newBookAuthor}
                      onChange={(e) => setNewBookAuthor(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-black font-black">Page #</label>
                    <input
                      type="number"
                      value={newPageNumber}
                      onChange={(e) => setNewPageNumber(Number(e.target.value))}
                      min={1}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Chapter / Section</label>
                  <input
                    type="text"
                    value={newChapter}
                    onChange={(e) => setNewChapter(e.target.value)}
                    placeholder="e.g. Chapter 4: Distributed Consensus"
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Direct Excerpt / Quotation (Optional)</label>
                  <textarea
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    rows={2}
                    placeholder="Paste exact quote or key sentence from textbook..."
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Your Personal Note / Research Reflection</label>
                  <textarea
                    value={newUserNote}
                    onChange={(e) => setNewUserNote(e.target.value)}
                    rows={3}
                    placeholder="Write your analysis, summary, key takeaways or questions..."
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    value={newTagsStr}
                    onChange={(e) => setNewTagsStr(e.target.value)}
                    placeholder="e.g. Database, Final Exam, Research Project"
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Save Note</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
};
