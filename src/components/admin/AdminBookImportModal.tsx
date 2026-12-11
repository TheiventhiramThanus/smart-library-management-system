import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  Sparkles,
  ArrowRight,
  Database,
  RefreshCw,
  Info
} from 'lucide-react';
import { Book, BookStatus } from '../../types';

interface AdminBookImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (books: Omit<Book, 'id'>[]) => void;
  existingBooks: Book[];
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

interface ParsedImportItem {
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  publishYear: number;
  pages: number;
  totalCopies: number;
  availableCopies: number;
  format: 'ebook' | 'physical' | 'audiobook' | 'pdf';
  status: BookStatus;
  locationShelf: string;
  description: string;
  coverUrl: string;
  tags: string[];
  isValid: boolean;
  error?: string;
  isDuplicate?: boolean;
}

const SAMPLE_PRESET_BOOKS: Omit<Book, 'id'>[] = [
  {
    title: 'Distributed Consensus & Raft Architecture',
    author: 'Diego Ongaro & John Ousterhout',
    isbn: '978-0134494166',
    category: 'Technology',
    publisher: 'Stanford Academic Press',
    publishYear: 2024,
    pages: 340,
    language: 'English',
    format: 'ebook',
    status: 'published',
    totalCopies: 10,
    availableCopies: 10,
    isAvailable: true,
    rating: 4.9,
    reviewCount: 38,
    difficulty: 'Advanced',
    locationShelf: 'CS-Tier-05A',
    coverUrl: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=800&q=80',
    description: 'In-depth breakdown of state machine replication, leader election, and log consensus.',
    tags: ['Distributed Systems', 'Consensus', 'Raft', 'Architecture']
  },
  {
    title: 'Category Theory for Applied Computing',
    author: 'Emily Riehl',
    isbn: '978-0486809038',
    category: 'Science',
    publisher: 'Dover Publications',
    publishYear: 2023,
    pages: 280,
    language: 'English',
    format: 'pdf',
    status: 'published',
    totalCopies: 6,
    availableCopies: 6,
    isAvailable: true,
    rating: 4.85,
    reviewCount: 19,
    difficulty: 'Advanced',
    locationShelf: 'MATH-Tier-02B',
    coverUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    description: 'Mathematical structures uniting functional programming, monads, and algebraic topology.',
    tags: ['Mathematics', 'Category Theory', 'Type Theory']
  },
  {
    title: 'Modern Compiler Implementation in ML',
    author: 'Andrew W. Appel',
    isbn: '978-0521607643',
    category: 'Technology',
    publisher: 'Cambridge University Press',
    publishYear: 2022,
    pages: 544,
    language: 'English',
    format: 'physical',
    status: 'published',
    totalCopies: 8,
    availableCopies: 8,
    isAvailable: true,
    rating: 4.8,
    reviewCount: 52,
    difficulty: 'Advanced',
    locationShelf: 'CS-Lang-01',
    coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    description: 'Comprehensive guide to lexical analysis, parsing, intermediate representations, and register allocation.',
    tags: ['Compilers', 'Languages', 'Computer Science']
  },
  {
    title: 'The Design of Everyday Things: Revised Edition',
    author: 'Don Norman',
    isbn: '978-0465050659',
    category: 'Business',
    publisher: 'Basic Books',
    publishYear: 2023,
    pages: 368,
    language: 'English',
    format: 'ebook',
    status: 'published',
    totalCopies: 12,
    availableCopies: 12,
    isAvailable: true,
    rating: 4.92,
    reviewCount: 310,
    difficulty: 'Beginner',
    locationShelf: 'DSGN-Main-01',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    description: 'The definitive handbook on human-centered design, affordances, signifiers, and feedback loops.',
    tags: ['Design', 'HCI', 'Psychology', 'Product']
  }
];

export const AdminBookImportModal: React.FC<AdminBookImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  existingBooks,
  onShowToast
}) => {
  const [parsedItems, setParsedItems] = useState<ParsedImportItem[]>([]);
  const [rawText, setRawText] = useState('');
  const [importMode, setImportMode] = useState<'upload' | 'preset' | 'paste'>('upload');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const existingIsbnSet = new Set(existingBooks.map(b => b.isbn.replace(/[^0-9]/g, '')));

  const parseCsvContent = (content: string) => {
    const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) {
      onShowToast('Empty File', 'The provided CSV file contains no data rows.', 'warning');
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
    const rows = lines.slice(1);

    const items: ParsedImportItem[] = rows.map((row, idx) => {
      // Split with basic CSV quote consideration
      const cols = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || row.split(',');
      const cleanCols = cols.map(c => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));

      const getCol = (name: string, fallbackIdx: number): string => {
        const headerIdx = headers.findIndex(h => h.includes(name));
        if (headerIdx !== -1 && cleanCols[headerIdx] !== undefined) {
          return cleanCols[headerIdx];
        }
        return cleanCols[fallbackIdx] || '';
      };

      const title = getCol('title', 0) || `Imported Volume #${idx + 1}`;
      const author = getCol('author', 1) || 'University Faculty';
      const rawIsbn = getCol('isbn', 2) || `978-0${Math.floor(100000000 + Math.random() * 900000000)}`;
      const cleanIsbn = rawIsbn.replace(/[^0-9]/g, '');
      const category = getCol('category', 3) || 'Technology';
      const publisher = getCol('publisher', 4) || 'Academic Press';
      const publishYear = parseInt(getCol('year', 5), 10) || 2024;
      const pages = parseInt(getCol('pages', 6), 10) || 350;
      const copies = parseInt(getCol('copies', 7), 10) || 8;
      const format = (getCol('format', 8).toLowerCase() as any) || 'ebook';
      const shelf = getCol('shelf', 9) || 'Main Stacks';

      const isDuplicate = existingIsbnSet.has(cleanIsbn);
      const isValid = title.length > 1 && author.length > 1;

      return {
        title,
        author,
        isbn: rawIsbn,
        category,
        publisher,
        publishYear,
        pages,
        totalCopies: copies,
        availableCopies: copies,
        format: ['ebook', 'physical', 'audiobook', 'pdf'].includes(format) ? format : 'ebook',
        status: 'published',
        locationShelf: shelf,
        description: `Academic volume cataloged via batch import on ${new Date().toLocaleDateString()}.`,
        coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
        tags: [category, 'Academic', 'Catalog-Import'],
        isValid,
        isDuplicate,
        error: !isValid ? 'Missing required title or author' : undefined
      };
    });

    setParsedItems(items);
    onShowToast('Parsed Records', `Discovered ${items.length} records ready for validation.`, 'info');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    if (file.name.endsWith('.json')) {
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          const arrayData = Array.isArray(json) ? json : [json];
          const items: ParsedImportItem[] = arrayData.map((b: any, idx: number) => ({
            title: b.title || `Imported Volume #${idx + 1}`,
            author: b.author || 'Academic Scholar',
            isbn: b.isbn || `978-0${Math.floor(100000000 + Math.random() * 900000000)}`,
            category: b.category || 'Technology',
            publisher: b.publisher || 'Academic Press',
            publishYear: Number(b.publishYear) || 2024,
            pages: Number(b.pages) || 300,
            totalCopies: Number(b.totalCopies) || 6,
            availableCopies: Number(b.availableCopies ?? b.totalCopies) || 6,
            format: b.format || 'ebook',
            status: b.status || 'published',
            locationShelf: b.locationShelf || 'Main Stacks',
            description: b.description || 'Imported via digital JSON manifest.',
            coverUrl: b.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
            tags: b.tags || ['Imported'],
            isValid: Boolean(b.title && b.author),
            isDuplicate: existingIsbnSet.has(String(b.isbn || '').replace(/[^0-9]/g, ''))
          }));
          setParsedItems(items);
          onShowToast('JSON Loaded', `Parsed ${items.length} books from ${file.name}.`, 'success');
        } catch (err) {
          onShowToast('Parse Error', 'Invalid JSON syntax in uploaded file.', 'error');
        }
      };
      reader.readAsText(file);
    } else {
      // Default to CSV
      reader.onload = (event) => {
        parseCsvContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleLoadSamplePreset = () => {
    const items: ParsedImportItem[] = SAMPLE_PRESET_BOOKS.map(b => ({
      title: b.title,
      author: b.author,
      isbn: b.isbn,
      category: b.category,
      publisher: b.publisher,
      publishYear: b.publishYear,
      pages: b.pages,
      totalCopies: b.totalCopies,
      availableCopies: b.availableCopies,
      format: b.format,
      status: b.status || 'published',
      locationShelf: b.locationShelf || 'CS-Main',
      description: b.description,
      coverUrl: b.coverUrl,
      tags: b.tags || [],
      isValid: true,
      isDuplicate: existingIsbnSet.has(b.isbn.replace(/[^0-9]/g, ''))
    }));
    setParsedItems(items);
    setFileName('sample_academic_catalog.csv');
    onShowToast('Preset Loaded', `Loaded 4 curated academic textbook items.`, 'success');
  };

  const handleDownloadCsvTemplate = () => {
    const csvContent = 'data:text/csv;charset=utf-8,' +
      'Title,Author,ISBN,Category,Publisher,Year,Pages,Copies,Format,Shelf\n' +
      '"Algorithms in C++","Robert Sedgewick","978-0201350883","Technology","Addison-Wesley",2023,520,8,"ebook","CS-Shelf-01"\n' +
      '"Quantum Information Theory","Mark M. Wilde","978-1107175891","Science","Cambridge Press",2022,680,5,"physical","PHYS-Shelf-04"\n' +
      '"Principles of Economics","N. Gregory Mankiw","978-0357038314","Business","Cengage",2024,860,12,"ebook","ECON-Shelf-02"\n';
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodeURI(csvContent));
    downloadAnchor.setAttribute("download", "library_import_template.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onShowToast('Template Downloaded', 'Sample CSV template saved to your computer.', 'info');
  };

  const handleConfirmImport = () => {
    const validItems = parsedItems.filter(p => p.isValid);
    if (validItems.length === 0) {
      onShowToast('No Valid Records', 'There are no valid book records to import.', 'error');
      return;
    }

    const booksToImport: Omit<Book, 'id'>[] = validItems.map(p => ({
      title: p.title,
      author: p.author,
      isbn: p.isbn,
      category: p.category,
      publisher: p.publisher,
      publishYear: p.publishYear,
      pages: p.pages,
      language: 'English',
      totalCopies: p.totalCopies,
      availableCopies: p.availableCopies,
      isAvailable: p.availableCopies > 0,
      format: p.format,
      status: p.status,
      locationShelf: p.locationShelf,
      description: p.description,
      coverUrl: p.coverUrl,
      tags: p.tags,
      rating: 4.8,
      reviewCount: 1,
      difficulty: 'Intermediate'
    }));

    onImport(booksToImport);
    onShowToast('Import Succeeded', `Added ${booksToImport.length} new volumes to catalog.`, 'success');
    onClose();
  };

  const validCount = parsedItems.filter(p => p.isValid).length;
  const duplicateCount = parsedItems.filter(p => p.isDuplicate).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border-2 border-black bg-black text-white">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-black">
                Batch Book Catalog Import
              </h2>
              <p className="text-xs text-black font-bold">
                Import bulk bibliographic data from CSV or JSON manifests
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
          {/* Source Selection & Helpers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Upload Box */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-5 rounded-2xl border-2 border-dashed border-black bg-slate-50 hover:bg-slate-100 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-2 group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="p-2.5 rounded-xl bg-white border-2 border-black group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-6 h-6 text-black" />
              </div>
              <div>
                <p className="text-xs font-black text-black">Click to Choose File</p>
                <p className="text-[10px] text-black/70">Supports .CSV & .JSON</p>
              </div>
              {fileName && (
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-black text-white truncate max-w-full">
                  {fileName}
                </span>
              )}
            </div>

            {/* Quick Sample Dataset */}
            <div
              onClick={handleLoadSamplePreset}
              className="p-5 rounded-2xl border-2 border-black bg-white hover:bg-slate-50 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-2"
            >
              <div className="p-2.5 rounded-xl bg-slate-100 border-2 border-black">
                <Sparkles className="w-6 h-6 text-black" />
              </div>
              <div>
                <p className="text-xs font-black text-black">Load Sample Catalog</p>
                <p className="text-[10px] text-black/70">4 curated academic titles</p>
              </div>
              <span className="text-[10px] font-bold text-black underline">
                Test Ingest Flow →
              </span>
            </div>

            {/* Template Download */}
            <div
              onClick={handleDownloadCsvTemplate}
              className="p-5 rounded-2xl border-2 border-black bg-white hover:bg-slate-50 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-2"
            >
              <div className="p-2.5 rounded-xl bg-slate-100 border-2 border-black">
                <Download className="w-6 h-6 text-black" />
              </div>
              <div>
                <p className="text-xs font-black text-black">Download CSV Template</p>
                <p className="text-[10px] text-black/70">Standardized field headers</p>
              </div>
              <span className="text-[10px] font-bold text-black underline">
                Get blank template
              </span>
            </div>
          </div>

          {/* Validation Status Strip */}
          {parsedItems.length > 0 && (
            <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs font-black text-black">
                  <CheckCircle2 className="w-4 h-4 text-black" />
                  <span>{validCount} Ready for Ingest</span>
                </div>

                {duplicateCount > 0 && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{duplicateCount} Existing ISBN (Will Update)</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setParsedItems([]);
                  setFileName('');
                }}
                className="text-xs font-bold text-black underline cursor-pointer hover:text-black/70"
              >
                Clear Loaded Data
              </button>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedItems.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-black">
                  Ingest Preview & Schema Validation ({parsedItems.length} Titles)
                </h4>
              </div>

              <div className="border-2 border-black rounded-2xl overflow-hidden overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs bg-white">
                  <thead className="bg-slate-100 border-b-2 border-black font-black uppercase sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3">Title & Author</th>
                      <th className="py-2.5 px-3">ISBN</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Year / Format</th>
                      <th className="py-2.5 px-3">Stock Copies</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {parsedItems.map((item, idx) => (
                      <tr key={idx} className={item.isValid ? 'hover:bg-slate-50' : 'bg-red-50'}>
                        <td className="py-2.5 px-3">
                          <p className="font-black text-black truncate max-w-xs">{item.title}</p>
                          <p className="text-[11px] text-black/70 font-bold">{item.author}</p>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-black">{item.isbn}</td>
                        <td className="py-2.5 px-3 font-bold text-black">
                          <span className="px-2 py-0.5 rounded border border-black text-[10px] bg-slate-50">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-black font-bold">
                          {item.publishYear} • <span className="uppercase text-[10px]">{item.format}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-black text-black">{item.totalCopies} copies</td>
                        <td className="py-2.5 px-3 text-right">
                          {item.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-black">
                              <CheckCircle2 className="w-3.5 h-3.5 text-black" /> Valid
                            </span>
                          ) : (
                            <span className="text-[10px] font-black text-red-600">
                              {item.error || 'Invalid'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-8 border-2 border-black rounded-2xl bg-slate-50 text-center space-y-2">
              <Database className="w-8 h-8 mx-auto text-black/50" />
              <p className="text-xs font-black text-black">No Dataset Loaded</p>
              <p className="text-[11px] text-black/70">
                Upload a CSV/JSON spreadsheet or click "Load Sample Catalog" to preview books prior to committing.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t-2 border-black bg-white flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleConfirmImport}
            disabled={validCount === 0}
            className="px-6 py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-black text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Commit {validCount} Volumes to Catalog</span>
          </button>
        </div>
      </div>
    </div>
  );
};
