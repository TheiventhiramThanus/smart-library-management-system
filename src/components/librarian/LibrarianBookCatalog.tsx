import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Filter,
  Download,
  Printer,
  Edit2,
  Copy,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Tag,
  MapPin,
  QrCode,
  Layers,
  History,
  FileSpreadsheet,
  FileText,
  ExternalLink,
  ChevronDown,
  X,
  Shield,
  Sliders
} from 'lucide-react';
import { Book } from '../../types';
import { MOCK_LIBRARIAN_SHELF_LOCATIONS } from '../../data/mockLibrarianModulesData';
import { AdminAddBookSlideOver } from '../admin/AdminAddBookSlideOver';

interface LibrarianBookCatalogProps {
  books: Book[];
  onAddBook: (book: Partial<Book>) => void;
  onUpdateBook: (book: Book) => void;
  onDeleteBook: (bookId: string) => void;
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianBookCatalog: React.FC<LibrarianBookCatalogProps> = ({
  books,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onQuickAction,
  onShowToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState<'all' | 'available' | 'checked_out' | 'low_stock'>('all');
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Active' | 'Reserved' | 'Damaged' | 'Lost' | 'Under Maintenance'>('All');
  const [selectedFloor, setSelectedFloor] = useState('All');

  // SlideOver and Modals
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [showPrintLabelModal, setShowPrintLabelModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Extract distinct categories & floors
  const categories = useMemo(() => {
    const set = new Set(books.map(b => b.category));
    return ['All', ...Array.from(set)];
  }, [books]);

  // Filtered Books
  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const matchSearch =
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.locationShelf && b.locationShelf.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCat = selectedCategory === 'All' || b.category === selectedCategory;
      const matchFormat = selectedFormat === 'All' || b.format === selectedFormat;
      
      let matchAvail = true;
      if (selectedAvailability === 'available') matchAvail = b.availableCopies > 0;
      else if (selectedAvailability === 'checked_out') matchAvail = b.availableCopies === 0;
      else if (selectedAvailability === 'low_stock') matchAvail = b.availableCopies === 1;

      let matchFloor = true;
      if (selectedFloor !== 'All') {
        matchFloor = b.locationShelf ? b.locationShelf.includes(selectedFloor) : false;
      }

      return matchSearch && matchCat && matchFormat && matchAvail && matchFloor;
    });
  }, [books, searchQuery, selectedCategory, selectedAvailability, selectedFormat, selectedFloor]);

  // Handlers
  const handleOpenAdd = () => {
    setSelectedBook(null);
    setIsSlideOverOpen(true);
  };

  const handleOpenEdit = (book: Book) => {
    setSelectedBook(book);
    setIsSlideOverOpen(true);
  };

  const handleSlideOverSave = (bookData: Omit<Book, 'id'> | Book, actionType: 'draft' | 'publish' | 'schedule') => {
    if ('id' in bookData && bookData.id) {
      onUpdateBook(bookData as Book);
      onShowToast(`Book record "${bookData.title}" updated in catalog (Sub-Maintained by Librarian)`, 'success');
    } else {
      onAddBook(bookData as Partial<Book>);
      onShowToast(`New book "${bookData.title}" cataloged and added to library inventory`, 'success');
    }
    setIsSlideOverOpen(false);
    setSelectedBook(null);
  };

  const handleOpenPrintLabel = (book: Book) => {
    setSelectedBook(book);
    setShowPrintLabelModal(true);
  };

  const handleOpenHistory = (book: Book) => {
    setSelectedBook(book);
    setShowHistoryModal(true);
  };

  const handleDuplicate = (book: Book) => {
    const duplicated: Partial<Book> = {
      ...book,
      title: `${book.title} (Copy 2)`,
      isbn: `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      availableCopies: book.availableCopies,
      totalCopies: book.totalCopies
    };
    onAddBook(duplicated);
    onShowToast(`Duplicated inventory record created for "${book.title}"`, 'success');
  };

  const handleExport = (format: 'CSV' | 'PDF' | 'Excel') => {
    onShowToast(`Catalog inventory exported as ${format} (${filteredBooks.length} records)`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Catalog Controls */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300">
                Inventory & Stacks
              </span>
              <span className="text-xs text-neutral-500 font-mono">Real-time Stock Control</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Book & Physical Catalog Management
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Manage call numbers, shelf locations, barcodes, book condition, and multi-copy inventory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => handleExport('CSV')}
              className="px-3 py-2 bg-white hover:bg-neutral-100 text-black border-2 border-black rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Catalog</span>
            </button>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all border-2 border-black"
              id="librarian-add-book-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Book</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          
          {/* Search Input */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, author, ISBN, shelf rack..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black focus:outline-none focus:ring-1 focus:ring-black font-medium"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value as any)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="all">All Availability</option>
              <option value="available">Available in Stock</option>
              <option value="checked_out">Fully Borrowed (0 left)</option>
              <option value="low_stock">Low Stock (1 left)</option>
            </select>
          </div>

          {/* Floor / Section Filter */}
          <div>
            <select
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Floors</option>
              <option value="Floor 1">Floor 1 (General)</option>
              <option value="Floor 2">Floor 2 (Tech & AI)</option>
              <option value="Floor 3">Floor 3 (Sciences)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Inventory Directory</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {filteredBooks.length} items
            </span>
          </div>
          <p className="text-xs text-neutral-500 hidden sm:block">Click any row action to edit, print labels, or issue</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Book & Details</th>
                <th className="p-3.5">ISBN & Barcode</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Location / Shelf</th>
                <th className="p-3.5 text-center">Copies (Avail/Total)</th>
                <th className="p-3.5">Format</th>
                <th className="p-3.5 text-right">Librarian Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredBooks.map((b) => {
                const isAvailable = b.availableCopies > 0;
                return (
                  <tr key={b.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.coverUrl}
                          alt={b.title}
                          className="w-10 h-14 object-cover rounded-lg border border-black shadow-xs shrink-0"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="font-extrabold text-black truncate">{b.title}</p>
                          <p className="text-[11px] text-neutral-600 font-medium truncate">{b.author}</p>
                          <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                            {b.publisher} • {b.publishYear}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5 font-mono text-[11px]">
                      <div className="font-bold text-black">{b.isbn}</div>
                      <span className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                        <QrCode className="w-3 h-3 text-neutral-600" />
                        BC-{b.isbn.replace(/-/g, '').slice(-6)}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 border border-neutral-300 text-neutral-800">
                        {b.category}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-black">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span>{b.locationShelf || 'Floor 2 • Aisle 4 • Shelf A1'}</span>
                      </div>
                      <span className="text-[10px] text-neutral-500 font-mono block mt-0.5">
                        Call No: QA 76.{Math.floor(b.pages / 5)} .K{b.publishYear}
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      <div className="inline-flex items-center gap-1 font-mono font-extrabold">
                        <span className={isAvailable ? 'text-emerald-600' : 'text-rose-600'}>
                          {b.availableCopies}
                        </span>
                        <span className="text-neutral-400">/</span>
                        <span className="text-neutral-800">{b.totalCopies}</span>
                      </div>
                      <span className={`block text-[9px] font-bold uppercase mt-0.5 ${
                        isAvailable ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {isAvailable ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-neutral-100 border border-neutral-300">
                        {b.format}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onQuickAction('issue_book', { bookId: b.id })}
                          disabled={!isAvailable}
                          className="px-2 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg hover:bg-neutral-800 disabled:opacity-40 transition-colors"
                          title="Issue this item"
                        >
                          Issue
                        </button>
                        <button
                          onClick={() => handleOpenPrintLabel(b)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Print Spine Label & Barcode"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(b)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Edit Book Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(b)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Duplicate Record"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenHistory(b)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black transition-colors"
                          title="Borrowing History"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* UNIFIED FULL-SPECTRUM BOOK SLIDE-OVER (SHARED IDENTICALLY WITH ADMIN) */}
      <AdminAddBookSlideOver
        isOpen={isSlideOverOpen}
        onClose={() => {
          setIsSlideOverOpen(false);
          setSelectedBook(null);
        }}
        onSave={handleSlideOverSave}
        onShowToast={(title, msg, type) => onShowToast(`${title}: ${msg}`, type)}
        initialBook={selectedBook}
      />

      {/* PRINT SPINE LABEL / BARCODE MODAL */}
      {showPrintLabelModal && selectedBook && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowPrintLabelModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Print Spine & Barcode Label</h3>
            <p className="text-xs text-neutral-600 mb-4">Standard library thermal label printer preview.</p>

            <div className="p-4 border-2 border-dashed border-black rounded-xl bg-neutral-50 text-center font-mono space-y-2">
              <p className="text-xs font-black uppercase text-black">SMART LIBRARY SYSTEM</p>
              <div className="py-2 bg-white border border-neutral-300 rounded-lg">
                <p className="font-extrabold text-sm text-black truncate px-2">{selectedBook.title}</p>
                <p className="text-[11px] text-neutral-600">{selectedBook.author}</p>
                <div className="my-2 flex justify-center">
                  <div className="p-2 bg-neutral-100 border border-black rounded flex items-center gap-2">
                    <QrCode className="w-12 h-12" />
                    <div className="text-left text-[10px]">
                      <p className="font-bold">CALL NO:</p>
                      <p className="text-black font-extrabold">QA 76.{Math.floor(selectedBook.pages / 5)} .K{selectedBook.publishYear}</p>
                      <p className="text-neutral-500 mt-0.5">LOC: {selectedBook.locationShelf || 'F2-A4-B2'}</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-black tracking-widest text-black">
                  *{selectedBook.isbn.replace(/-/g, '')}*
                </p>
              </div>
              <p className="text-[10px] text-neutral-500">Standard Dymo 30256 / Zebra 2.25" x 1.25" Label</p>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowPrintLabelModal(false)}
                className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowPrintLabelModal(false);
                  onShowToast(`Print command sent to Thermal Spine Printer #1`, 'success');
                }}
                className="px-5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Label Sheet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BORROWING HISTORY MODAL */}
      {showHistoryModal && selectedBook && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowHistoryModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Borrowing History: {selectedBook.title}</h3>
            <p className="text-xs text-neutral-600 mb-4">Past circulation logs for physical copies of this title.</p>

            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {[
                { member: 'Alex Morgan (LIB-STU-2025-001)', issue: '2026-02-10', ret: 'Active Loan', status: 'On Loan' },
                { member: 'Sarah Jenkins (LIB-RES-2025-112)', issue: '2026-01-10', ret: '2026-01-24', status: 'Returned' },
                { member: 'Marcus Chen (LIB-STU-2025-089)', issue: '2025-11-15', ret: '2025-12-01', status: 'Returned' }
              ].map((h, idx) => (
                <div key={idx} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-black">{h.member}</p>
                    <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                      Issued: {h.issue} • Due/Ret: {h.ret}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    h.status === 'On Loan' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {h.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 bg-black text-white rounded-xl text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
