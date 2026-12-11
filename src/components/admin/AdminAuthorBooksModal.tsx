import React from 'react';
import { Author, Book } from '../../types';
import {
  X,
  BookOpen,
  Plus,
  Star,
  Layers,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Hash,
  Bookmark,
  Calendar,
  Building
} from 'lucide-react';

interface AdminAuthorBooksModalProps {
  author: Author | null;
  books: Book[];
  onClose: () => void;
  onAddBookForAuthor: (authorName: string) => void;
  onSelectBook?: (bookId: string) => void;
}

export const AdminAuthorBooksModal: React.FC<AdminAuthorBooksModalProps> = ({
  author,
  books,
  onClose,
  onAddBookForAuthor,
  onSelectBook
}) => {
  if (!author) return null;

  // Filter catalog books by this author
  const matchingBooks = books.filter(b => {
    const authorLower = author.name.toLowerCase();
    const bookAuthorLower = b.author.toLowerCase();
    return (
      bookAuthorLower.includes(authorLower) ||
      authorLower.includes(bookAuthorLower) ||
      (b.coAuthors && b.coAuthors.some(co => co.toLowerCase().includes(authorLower) || authorLower.includes(co.toLowerCase())))
    );
  });

  const totalCopies = matchingBooks.reduce((sum, b) => sum + (b.totalCopies || 0), 0);
  const availableCopies = matchingBooks.reduce((sum, b) => sum + (b.availableCopies || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl space-y-6 text-black max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b-2 border-black">
          <div className="flex items-center gap-4">
            <img
              src={author.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
              alt={author.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-black shadow-xs shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-black tracking-tight">{author.name}</h3>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border border-black ${
                  author.isActive !== false ? 'bg-emerald-100 text-emerald-950' : 'bg-slate-200 text-slate-700'
                }`}>
                  {author.isActive !== false ? 'Active Faculty' : 'Deactivated'}
                </span>
              </div>
              <p className="text-xs text-black font-semibold mt-0.5">
                {author.role} • {author.affiliation || author.country || 'Institutional Author'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border-2 border-transparent hover:border-black hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-black" />
          </button>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-black text-center">
            <span className="text-[10px] font-black uppercase text-black/70 block">Catalog Titles</span>
            <span className="text-lg font-black text-black font-mono">{matchingBooks.length}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-black text-center">
            <span className="text-[10px] font-black uppercase text-black/70 block">Total Copies</span>
            <span className="text-lg font-black text-black font-mono">{totalCopies}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-black text-center">
            <span className="text-[10px] font-black uppercase text-black/70 block">Available Now</span>
            <span className="text-lg font-black text-emerald-800 font-mono">{availableCopies}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-black text-center">
            <span className="text-[10px] font-black uppercase text-black/70 block">Author Rating</span>
            <span className="text-lg font-black text-amber-700 font-mono">★ {author.rating.toFixed(2)}</span>
          </div>
        </div>

        {/* List of Books */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3 min-h-[220px]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Catalog Publications ({matchingBooks.length})</span>
            </h4>
            <button
              onClick={() => {
                onClose();
                onAddBookForAuthor(author.name);
              }}
              className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Book for this Author</span>
            </button>
          </div>

          {matchingBooks.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border-2 border-dashed border-black/40 bg-slate-50 space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-black/40" />
              <div>
                <p className="text-sm font-black text-black">No Catalog Volumes Found</p>
                <p className="text-xs text-black/70 font-medium max-w-sm mx-auto mt-1">
                  There are no catalog titles currently mapped directly to &quot;{author.name}&quot;. You can register a new volume now.
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onAddBookForAuthor(author.name);
                }}
                className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Title with {author.name}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {matchingBooks.map(book => (
                <div
                  key={book.id}
                  className="p-3.5 rounded-2xl bg-white border-2 border-black hover:bg-slate-50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-12 h-16 rounded-lg object-cover border border-black shadow-xs shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-black truncate" title={book.title}>
                        {book.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-black/80 font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-black text-[10px]">
                          {book.category}
                        </span>
                        <span className="font-mono">ISBN: {book.isbn}</span>
                        <span>•</span>
                        <span>{book.pages} pages</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <div className="text-right">
                      <div className="text-xs font-mono font-black text-black">
                        {book.availableCopies} / {book.totalCopies} copies
                      </div>
                      <div className="text-[10px] font-bold text-emerald-800">
                        {book.availableCopies > 0 ? 'In Circulation' : 'All Borrowed'}
                      </div>
                    </div>

                    {onSelectBook && (
                      <button
                        onClick={() => {
                          onClose();
                          onSelectBook(book.id);
                        }}
                        className="p-2 rounded-xl border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                        title="View Book Catalog Details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Notable Works Stated */}
          {author.notableWorks && author.notableWorks.length > 0 && (
            <div className="pt-4 border-t-2 border-black/20">
              <h5 className="text-xs font-black uppercase tracking-wider text-black mb-2">
                Stated Notable Works & Bibliography
              </h5>
              <div className="flex flex-wrap gap-2">
                {author.notableWorks.map(work => (
                  <span
                    key={work}
                    className="px-3 py-1 rounded-xl bg-white border-2 border-black text-xs font-bold text-black"
                  >
                    📖 {work}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t-2 border-black">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
