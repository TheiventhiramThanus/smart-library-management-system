import React, { createContext, useContext, useState, useEffect } from 'react';
import { Book, BookVersion, UserLibraryItem, Review, AIRecommendation, BorrowRecord, ActivityLog, Author, Category, Subcategory, DigitalResource } from '../types';
import { 
  fetchBooks, 
  addBook as apiAddBook, 
  updateBook as apiUpdateBook, 
  deleteBook as apiDeleteBook,
  fetchAuthors,
  addAuthor as apiAddAuthor,
  updateAuthor as apiUpdateAuthor,
  deleteAuthor as apiDeleteAuthor,
  fetchCategories,
  addCategory as apiAddCategory,
  updateCategory as apiUpdateCategory,
  deleteCategory as apiDeleteCategory,
  fetchDigitalResources,
  addDigitalResource as apiAddDigitalResource,
  updateDigitalResource as apiUpdateDigitalResource,
  deleteDigitalResource as apiDeleteDigitalResource,
  fetchReviews,
  addReview as apiAddReview,
  fetchBorrowRecords,
  addBorrowRecord as apiAddBorrowRecord,
  updateBorrowRecord as apiUpdateBorrowRecord
} from '../db/api';
import { INITIAL_BOOKS } from '../data/mockBooks';
import { MOCK_AUTHORS } from '../data/mockAuthors';
import { FEATURED_CATEGORIES } from '../data/mockCategories';
import { MOCK_DIGITAL_RESOURCES } from '../data/mockDigitalResources';
import { INITIAL_USER_LIBRARY, INITIAL_REVIEWS, INITIAL_BORROW_RECORDS, INITIAL_ACTIVITY_LOGS } from '../data/mockReadingData';
import {
  LibrarianMember,
  LibrarianCirculationRecord,
  LibrarianReservation,
  LibrarianFine,
  LibrarianStudyRoomBooking,
  MOCK_LIBRARIAN_MEMBERS,
  MOCK_LIBRARIAN_RESERVATIONS,
  MOCK_LIBRARIAN_FINES,
  MOCK_LIBRARIAN_STUDY_ROOMS,
  MOCK_LIBRARIAN_CIRCULATION
} from '../data/mockLibrarianModulesData';
import { useAuth } from './AuthContext';

interface LibraryContextType {
  books: Book[];
  authors: Author[];
  categories: Category[];
  digitalResources: DigitalResource[];
  myLibrary: UserLibraryItem[];
  reviews: Review[];
  borrowRecords: BorrowRecord[];
  activityLogs: ActivityLog[];
  // Librarian & Admin Shared Operational State
  reservations: LibrarianReservation[];
  fineRecords: LibrarianFine[];
  studyRoomBookings: LibrarianStudyRoomBooking[];
  members: LibrarianMember[];
  addToLibrary: (bookId: string, shelf?: 'reading' | 'want_to_read' | 'completed' | 'favorites') => void;
  removeFromLibrary: (bookId: string) => void;
  toggleFavorite: (bookId: string) => void;
  toggleDownloaded: (bookId: string) => void;
  updateShelf: (bookId: string, shelf: 'reading' | 'want_to_read' | 'completed' | 'favorites' | 'custom', customShelfName?: string) => void;
  getUserLibraryItem: (bookId: string) => UserLibraryItem | undefined;
  getBookById: (id: string) => Book | undefined;
  addBook: (book: Omit<Book, 'id'>) => void;
  updateBook: (id: string, updates: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  bulkDeleteBooks: (ids: string[]) => void;
  bulkUpdateBooks: (ids: string[], updates: Partial<Book>) => void;
  importBooks: (newBooks: Omit<Book, 'id'>[]) => void;
  // Digital Resources Operations
  getDigitalResourceById: (id: string) => DigitalResource | undefined;
  addDigitalResource: (resource: Omit<DigitalResource, 'id'>) => void;
  updateDigitalResource: (id: string, updates: Partial<DigitalResource>) => void;
  deleteDigitalResource: (id: string) => void;
  bulkDeleteDigitalResources: (ids: string[]) => void;
  bulkUpdateDigitalResources: (ids: string[], updates: Partial<DigitalResource>) => void;
  publishDigitalResource: (id: string) => void;
  unpublishDigitalResource: (id: string) => void;
  archiveDigitalResource: (id: string) => void;
  replaceDigitalResourceFile: (id: string, fileData: { fileName: string; fileSize: string; fileFormat: string; newVersion: string; changeNote: string; fileUrl?: string }) => void;
  incrementResourceViews: (id: string) => void;
  incrementResourceDownloads: (id: string) => void;
  // Author Operations
  getAuthorById: (id: string) => Author | undefined;
  addAuthor: (author: Omit<Author, 'id'>) => void;
  updateAuthor: (id: string, updates: Partial<Author>) => void;
  deleteAuthor: (id: string) => void;
  toggleAuthorStatus: (id: string) => void;
  bulkDeleteAuthors: (ids: string[]) => void;
  bulkUpdateAuthors: (ids: string[], updates: Partial<Author>) => void;
  // Category Operations
  getCategoryById: (id: string) => Category | undefined;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryStatus: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;
  moveCategoryOrder: (id: string, direction: 'up' | 'down') => void;
  bulkDeleteCategories: (ids: string[]) => void;
  bulkUpdateCategories: (ids: string[], updates: Partial<Category>) => void;
  addSubcategory: (categoryId: string, subcategory: Omit<Subcategory, 'id'>) => void;
  updateSubcategory: (categoryId: string, subcategoryId: string, updates: Partial<Subcategory>) => void;
  deleteSubcategory: (categoryId: string, subcategoryId: string) => void;
  toggleSubcategoryStatus: (categoryId: string, subcategoryId: string) => void;
  reorderSubcategories: (categoryId: string, orderedSubIds: string[]) => void;
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'helpfulCount'>) => void;
  voteHelpfulReview: (reviewId: string) => void;
  getReviewsForBook: (bookId: string) => Review[];
  getAIRecommendations: () => AIRecommendation[];
  customShelves: string[];
  createCustomShelf: (name: string) => void;
  // Circulation & Shared Operations
  borrowPhysicalBook: (bookId: string) => boolean;
  returnPhysicalBook: (recordId: string, condition?: string, calculatedFine?: number) => void;
  renewPhysicalBook: (recordId: string) => boolean;
  issueLoanToMember: (bookId: string, member: Partial<LibrarianMember>, loanDays?: number) => BorrowRecord | null;
  // Reservations Operations
  addReservation: (bookId: string, member?: Partial<LibrarianMember>) => boolean;
  updateReservation: (id: string, updates: Partial<LibrarianReservation>) => void;
  cancelReservation: (id: string) => void;
  fulfillReservation: (id: string) => void;
  extendReservationWindow: (id: string, days?: number) => void;
  notifyReservationReady: (id: string) => void;
  // Fines Operations
  payFine: (fineId: string, amount: number, method?: string) => void;
  waiveFine: (fineId: string, reason: string, waivedBy?: string) => void;
  addFineRecord: (fine: Omit<LibrarianFine, 'id'>) => void;
  // Member Sub-Maintenance
  addMember: (member: Omit<LibrarianMember, 'id'>) => void;
  updateMember: (id: string, updates: Partial<LibrarianMember>) => void;
  deleteMember: (id: string) => void;
  // Study Rooms Operations
  bookStudyRoom: (booking: Omit<LibrarianStudyRoomBooking, 'id'>) => void;
  cancelStudyRoomBooking: (id: string) => void;
  checkInStudyRoomBooking: (id: string) => void;
  logActivity: (action: string, details: string, status?: 'success' | 'warning' | 'info') => void;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const normalizeBook = (b: Partial<Book>, fallback?: Book): Book => {
  const fb = fallback || INITIAL_BOOKS.find(item => item.id === b.id);
  const rawTags = Array.isArray(b.tags) ? b.tags : (fb?.tags || ['General', 'Literature']);
  return {
    id: b.id || fb?.id || `book-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    title: b.title || fb?.title || 'Untitled Book',
    subtitle: b.subtitle || fb?.subtitle,
    author: b.author || fb?.author || 'Unknown Author',
    coAuthors: Array.isArray(b.coAuthors) ? b.coAuthors : (fb?.coAuthors || []),
    authorBio: b.authorBio || fb?.authorBio,
    isbn: b.isbn || fb?.isbn || '978-0000000000',
    isbn13: b.isbn13 || fb?.isbn13,
    callNumber: b.callNumber || fb?.callNumber,
    deweyDecimal: b.deweyDecimal || fb?.deweyDecimal,
    publisher: b.publisher || fb?.publisher || 'Library Press',
    publishYear: b.publishYear ?? fb?.publishYear ?? 2023,
    publicationDate: b.publicationDate || fb?.publicationDate,
    edition: b.edition || fb?.edition || '1st Edition',
    pages: b.pages ?? fb?.pages ?? 250,
    language: b.language || fb?.language || 'English',
    languageCode: b.languageCode || fb?.languageCode || 'en',
    category: b.category || fb?.category || 'General',
    subcategory: b.subcategory || fb?.subcategory,
    subject: b.subject || fb?.subject,
    tags: rawTags,
    readingLevel: b.readingLevel || fb?.readingLevel,
    difficulty: b.difficulty || fb?.difficulty || 'Intermediate',
    coverUrl: b.coverUrl || fb?.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    previewImages: Array.isArray(b.previewImages) ? b.previewImages : (fb?.previewImages || []),
    digitalFileUrl: b.digitalFileUrl || fb?.digitalFileUrl,
    fileUrl: b.fileUrl || fb?.fileUrl,
    samplePages: Array.isArray(b.samplePages) ? b.samplePages : (fb?.samplePages || []),
    shortDescription: b.shortDescription || fb?.shortDescription,
    description: b.description || fb?.description || 'A comprehensive volume curated for academic and personal inquiry.',
    rating: typeof b.rating === 'number' && !isNaN(b.rating) && b.rating > 0 ? b.rating : (fb?.rating ?? 4.7),
    reviewCount: typeof b.reviewCount === 'number' && !isNaN(b.reviewCount) ? b.reviewCount : (fb?.reviewCount ?? 15),
    isAvailable: b.isAvailable ?? (b.availableCopies !== undefined ? b.availableCopies > 0 : (fb?.isAvailable ?? true)),
    availableCopies: typeof b.availableCopies === 'number' ? b.availableCopies : (fb?.availableCopies ?? 5),
    totalCopies: typeof b.totalCopies === 'number' ? b.totalCopies : (fb?.totalCopies ?? 8),
    borrowedCount: b.borrowedCount ?? fb?.borrowedCount ?? 3,
    format: (b.format as any) || fb?.format || 'ebook',
    availabilityType: b.availabilityType || fb?.availabilityType || 'both',
    bindingType: b.bindingType || fb?.bindingType || 'Paperback',
    condition: b.condition || fb?.condition || 'Good',
    price: b.price ?? fb?.price ?? 0,
    status: b.status || fb?.status || 'published',
    isFeatured: b.isFeatured ?? fb?.isFeatured ?? false,
    isTrending: b.isTrending ?? fb?.isTrending ?? false,
    isNewArrival: b.isNewArrival ?? fb?.isNewArrival ?? false,
    locationShelf: b.locationShelf || fb?.locationShelf || 'Main-Stack-A1',
    shelfRack: b.shelfRack || fb?.shelfRack,
    floor: b.floor || fb?.floor,
    barcode: b.barcode || fb?.barcode,
    rfidTag: b.rfidTag || fb?.rfidTag,
    series: b.series || fb?.series,
    volumeNumber: b.volumeNumber || fb?.volumeNumber,
    tableOfContents: Array.isArray(b.tableOfContents) ? b.tableOfContents : (fb?.tableOfContents || []),
    chapters: Array.isArray(b.chapters) && b.chapters.length > 0 ? b.chapters : (fb?.chapters || []),
    excerpt: b.excerpt || fb?.excerpt || '',
    keywords: Array.isArray(b.keywords) ? b.keywords : (fb?.keywords || []),
  };
};

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();

  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('smart_library_books');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(b => normalizeBook(b));
        }
      } catch {}
    }
    return INITIAL_BOOKS.map(b => normalizeBook(b));
  });

  useEffect(() => {
    // 1. Fetch books from DB
    fetchBooks().then(apiData => {
      if (Array.isArray(apiData) && apiData.length > 0) {
        setBooks(apiData.map(b => normalizeBook(b)));
      }
    }).catch(err => {
      console.warn("Could not fetch API books:", err);
    });

    // 2. Fetch authors from DB
    fetchAuthors().then(apiAuthors => {
      if (Array.isArray(apiAuthors) && apiAuthors.length > 0) {
        setAuthors(apiAuthors);
      }
    }).catch(err => {
      console.warn("Could not fetch API authors:", err);
    });

    // 3. Fetch categories from DB
    fetchCategories().then(apiCats => {
      if (Array.isArray(apiCats) && apiCats.length > 0) {
        setCategories(apiCats);
      }
    }).catch(err => {
      console.warn("Could not fetch API categories:", err);
    });

    // 4. Fetch digital resources from DB
    fetchDigitalResources().then(apiRes => {
      if (Array.isArray(apiRes) && apiRes.length > 0) {
        setDigitalResources(apiRes);
      }
    }).catch(err => {
      console.warn("Could not fetch API digital resources:", err);
    });

    // 5. Fetch reviews from DB
    fetchReviews().then(apiReviews => {
      if (Array.isArray(apiReviews) && apiReviews.length > 0) {
        setReviews(apiReviews);
      }
    }).catch(err => {
      console.warn("Could not fetch API reviews:", err);
    });

    // 6. Fetch borrow records from DB
    fetchBorrowRecords().then(apiBorrows => {
      if (Array.isArray(apiBorrows) && apiBorrows.length > 0) {
        setBorrowRecords(apiBorrows);
      }
    }).catch(err => {
      console.warn("Could not fetch API borrow records:", err);
    });
  }, []);

  const isDemoUser =
    currentUser?.email?.toLowerCase() === 'alex.morgan@university.edu' ||
    currentUser?.id === 'user-student-1';

  const [myLibrary, setMyLibrary] = useState<UserLibraryItem[]>(() => {
    const key = `smart_library_my_library_${currentUser?.id || 'guest'}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return isDemoUser ? INITIAL_USER_LIBRARY : [];
  });

  useEffect(() => {
    const uid = currentUser?.id || 'guest';
    const demo =
      currentUser?.email?.toLowerCase() === 'alex.morgan@university.edu' ||
      uid === 'user-student-1';
    const saved = localStorage.getItem(`smart_library_my_library_${uid}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMyLibrary(Array.isArray(parsed) ? parsed : []);
        return;
      } catch {}
    }
    setMyLibrary(demo ? INITIAL_USER_LIBRARY : []);
  }, [currentUser?.id, currentUser?.email]);

  useEffect(() => {
    try {
      localStorage.setItem(`smart_library_my_library_${currentUser?.id || 'guest'}`, JSON.stringify(myLibrary));
    } catch {}
  }, [myLibrary, currentUser?.id]);

  const [authors, setAuthors] = useState<Author[]>(() => {
    const saved = localStorage.getItem('smart_library_authors');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_AUTHORS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('smart_library_categories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return FEATURED_CATEGORIES;
  });

  const [digitalResources, setDigitalResources] = useState<DigitalResource[]>(() => {
    const saved = localStorage.getItem('smart_library_digital_resources');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_DIGITAL_RESOURCES;
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('smart_library_reviews');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_REVIEWS;
  });

  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>(() => {
    const saved = localStorage.getItem('smart_library_borrows');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_BORROW_RECORDS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('smart_library_activity_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_ACTIVITY_LOGS;
  });

  const [reservations, setReservations] = useState<LibrarianReservation[]>(() => {
    const saved = localStorage.getItem('smart_library_reservations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_LIBRARIAN_RESERVATIONS;
  });

  const [fineRecords, setFineRecords] = useState<LibrarianFine[]>(() => {
    const saved = localStorage.getItem('smart_library_fines');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_LIBRARIAN_FINES;
  });

  const [studyRoomBookings, setStudyRoomBookings] = useState<LibrarianStudyRoomBooking[]>(() => {
    const saved = localStorage.getItem('smart_library_study_rooms');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_LIBRARIAN_STUDY_ROOMS;
  });

  const [members, setMembers] = useState<LibrarianMember[]>(() => {
    const saved = localStorage.getItem('smart_library_members');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return MOCK_LIBRARIAN_MEMBERS;
  });

  const [customShelves, setCustomShelves] = useState<string[]>(['Thesis Research', 'Weekend Fast Reads', 'Interview Prep']);

  useEffect(() => {
    localStorage.setItem('smart_library_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('smart_library_my_library', JSON.stringify(myLibrary));
  }, [myLibrary]);

  useEffect(() => {
    localStorage.setItem('smart_library_authors', JSON.stringify(authors));
  }, [authors]);

  useEffect(() => {
    localStorage.setItem('smart_library_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('smart_library_digital_resources', JSON.stringify(digitalResources));
  }, [digitalResources]);

  useEffect(() => {
    localStorage.setItem('smart_library_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('smart_library_borrows', JSON.stringify(borrowRecords));
  }, [borrowRecords]);

  useEffect(() => {
    localStorage.setItem('smart_library_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('smart_library_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('smart_library_fines', JSON.stringify(fineRecords));
  }, [fineRecords]);

  useEffect(() => {
    localStorage.setItem('smart_library_study_rooms', JSON.stringify(studyRoomBookings));
  }, [studyRoomBookings]);

  useEffect(() => {
    localStorage.setItem('smart_library_members', JSON.stringify(members));
  }, [members]);

  const logActivity = (action: string, details: string, status: 'success' | 'warning' | 'info' = 'info') => {
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      details,
      timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      status,
      ipAddress: '192.168.1.55'
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const getBookById = (id: string) => books.find(b => b.id === id);

  const getUserLibraryItem = (bookId: string) => myLibrary.find(item => item.bookId === bookId);

  const addToLibrary = (bookId: string, shelf: 'reading' | 'want_to_read' | 'completed' | 'favorites' = 'want_to_read') => {
    const book = getBookById(bookId);
    if (!book) return;

    setMyLibrary(prev => {
      const existing = prev.find(item => item.bookId === bookId);
      if (existing) {
        return prev.map(item => item.bookId === bookId ? { ...item, shelf } : item);
      }
      const newItem: UserLibraryItem = {
        bookId,
        shelf,
        addedAt: new Date().toISOString().split('T')[0],
        isFavorite: shelf === 'favorites',
        isDownloaded: false,
        progress: {
          bookId,
          currentPage: 0,
          totalPages: book.pages,
          percentage: 0,
          timeSpentSeconds: 0,
          lastReadAt: '',
          status: shelf === 'reading' ? 'reading' : 'not_started',
          speedWpm: 0,
          bookmarks: [],
          highlights: []
        }
      };
      return [newItem, ...prev];
    });

    logActivity('Added to Library', `Saved "${book.title}" to ${shelf.replace('_', ' ')}.`);
  };

  const removeFromLibrary = (bookId: string) => {
    const book = getBookById(bookId);
    setMyLibrary(prev => prev.filter(item => item.bookId !== bookId));
    if (book) {
      logActivity('Removed from Library', `Removed "${book.title}" from personal collection.`, 'warning');
    }
  };

  const toggleFavorite = (bookId: string) => {
    setMyLibrary(prev => {
      const existing = prev.find(item => item.bookId === bookId);
      if (existing) {
        return prev.map(item => item.bookId === bookId ? { ...item, isFavorite: !item.isFavorite } : item);
      } else {
        const book = getBookById(bookId);
        if (!book) return prev;
        return [{
          bookId,
          shelf: 'favorites',
          addedAt: new Date().toISOString().split('T')[0],
          isFavorite: true,
          isDownloaded: false,
          progress: {
            bookId,
            currentPage: 0,
            totalPages: book.pages,
            percentage: 0,
            timeSpentSeconds: 0,
            lastReadAt: '',
            status: 'not_started',
            speedWpm: 0,
            bookmarks: [],
            highlights: []
          }
        }, ...prev];
      }
    });
  };

  const toggleDownloaded = (bookId: string) => {
    setMyLibrary(prev => prev.map(item => item.bookId === bookId ? { ...item, isDownloaded: !item.isDownloaded } : item));
  };

  const updateShelf = (bookId: string, shelf: 'reading' | 'want_to_read' | 'completed' | 'favorites' | 'custom', customShelfName?: string) => {
    setMyLibrary(prev => prev.map(item => item.bookId === bookId ? { ...item, shelf, customShelfName } : item));
  };

  const createCustomShelf = (name: string) => {
    if (name.trim() && !customShelves.includes(name.trim())) {
      setCustomShelves(prev => [...prev, name.trim()]);
    }
  };

  const addBook = async (bookData: Omit<Book, 'id'>) => {
    try {
      const newBook = await apiAddBook(bookData);
      setBooks(prev => [newBook, ...prev]);
      logActivity('Book Created', `Added "${newBook.title}" to catalog.`, 'success');
    } catch (error) {
      logActivity('Error', 'Failed to add book', 'warning');
    }
  };

  const updateBook = async (id: string, updates: Partial<Book>) => {
    try {
      const updatedBook = await apiUpdateBook(id, updates);
      setBooks(prev => prev.map(b => b.id === id ? updatedBook : b));
      logActivity('Book Updated', `Modified details for "${updatedBook.title || 'book'}".`, 'info');
    } catch (error) {
      logActivity('Error', 'Failed to update book', 'warning');
    }
  };

  const deleteBook = async (id: string) => {
    try {
      const book = getBookById(id);
      await apiDeleteBook(id);
      setBooks(prev => prev.filter(b => b.id !== id));
      setMyLibrary(prev => prev.filter(item => item.bookId !== id));
      if (book) {
        logActivity('Book Deleted', `Deleted "${book.title}" from library index.`, 'warning');
      }
    } catch (error) {
      logActivity('Error', 'Failed to delete book', 'warning');
    }
  };

  const bulkDeleteBooks = (ids: string[]) => {
    const idsSet = new Set(ids);
    setBooks(prev => prev.filter(b => !idsSet.has(b.id)));
    setMyLibrary(prev => prev.filter(item => !idsSet.has(item.bookId)));
    logActivity('Bulk Deletion', `Removed ${ids.length} titles from catalog.`, 'warning');
  };

  const bulkUpdateBooks = (ids: string[], updates: Partial<Book>) => {
    const idsSet = new Set(ids);
    setBooks(prev => prev.map(b => idsSet.has(b.id) ? { ...b, ...updates } : b));
    logActivity('Bulk Update', `Updated ${ids.length} books in catalog.`, 'info');
  };

  const importBooks = (newBooksData: Omit<Book, 'id'>[]) => {
    const timestamp = Date.now();
    const createdBooks: Book[] = newBooksData.map((b, idx) => ({
      ...b,
      id: `book-${timestamp}-${idx}`
    }));
    setBooks(prev => [...createdBooks, ...prev]);
    logActivity('Batch Catalog Import', `Successfully imported ${createdBooks.length} new volumes.`, 'success');
  };

  const getAuthorById = (id: string) => authors.find(a => a.id === id);

  const addAuthor = async (authorData: Omit<Author, 'id'>) => {
    const newAuthor: Author = {
      ...authorData,
      id: `author-${Date.now()}`,
      isActive: authorData.isActive !== undefined ? authorData.isActive : true,
      country: authorData.country || authorData.nationality || 'United States',
      totalBooks: authorData.totalBooks || (authorData.notableWorks ? authorData.notableWorks.length : 1),
      totalReads: authorData.totalReads || 12000,
      popularityScore: authorData.popularityScore || Math.round(authorData.rating * 19.5),
      mostPopularBook: authorData.mostPopularBook || (authorData.notableWorks && authorData.notableWorks[0] ? authorData.notableWorks[0] : 'Academic Publication')
    };
    setAuthors(prev => [newAuthor, ...prev]);
    try {
      await apiAddAuthor(newAuthor);
    } catch (err) {
      console.warn("Could not persist author to DB", err);
    }
    logActivity('Author Registered', `Added faculty author "${newAuthor.name}" to directory.`, 'success');
  };

  const updateAuthor = async (id: string, updates: Partial<Author>) => {
    setAuthors(prev => prev.map(a => (a.id === id ? { ...a, ...updates } : a)));
    try {
      await apiUpdateAuthor(id, updates);
    } catch (err) {
      console.warn("Could not persist author update to DB", err);
    }
    logActivity('Author Updated', `Updated metadata profile for author ID: ${id}.`, 'info');
  };

  const deleteAuthor = async (id: string) => {
    const authorToDelete = authors.find(a => a.id === id);
    setAuthors(prev => prev.filter(a => a.id !== id));
    try {
      await apiDeleteAuthor(id);
    } catch (err) {
      console.warn("Could not delete author from DB", err);
    }
    logActivity('Author Deleted', `Removed author "${authorToDelete?.name || id}" from database.`, 'warning');
  };

  const toggleAuthorStatus = (id: string) => {
    setAuthors(prev => prev.map(a => {
      if (a.id === id) {
        const nextStatus = a.isActive === false ? true : false;
        apiUpdateAuthor(id, { isActive: nextStatus }).catch(() => {});
        logActivity('Author Status Toggled', `${a.name} is now ${nextStatus ? 'ACTIVE' : 'DEACTIVATED'}.`, 'info');
        return { ...a, isActive: nextStatus };
      }
      return a;
    }));
  };

  const bulkDeleteAuthors = (ids: string[]) => {
    const idSet = new Set(ids);
    setAuthors(prev => prev.filter(a => !idSet.has(a.id)));
    ids.forEach(id => apiDeleteAuthor(id).catch(() => {}));
    logActivity('Bulk Author Deletion', `Removed ${ids.length} authors from directory.`, 'warning');
  };

  const bulkUpdateAuthors = (ids: string[], updates: Partial<Author>) => {
    const idSet = new Set(ids);
    setAuthors(prev => prev.map(a => (idSet.has(a.id) ? { ...a, ...updates } : a)));
    ids.forEach(id => apiUpdateAuthor(id, updates).catch(() => {}));
    logActivity('Bulk Author Update', `Updated ${ids.length} authors in directory.`, 'info');
  };

  // Category Operations
  const getCategoryById = (id: string) => categories.find(c => c.id === id);

  const addCategory = async (categoryData: Omit<Category, 'id'>) => {
    const slug = categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory: Category = {
      ...categoryData,
      id: slug || `cat-${Date.now()}`,
      displayOrder: categoryData.displayOrder || categories.length + 1,
      status: categoryData.status || (categoryData.isActive !== false ? 'active' : 'inactive'),
      isActive: categoryData.isActive !== undefined ? categoryData.isActive : true,
      subcategories: categoryData.subcategories || [],
      topics: categoryData.topics || [],
      featuredAuthors: categoryData.featuredAuthors || [],
      relatedCategories: categoryData.relatedCategories || []
    };
    setCategories(prev => [...prev, newCategory]);
    try {
      await apiAddCategory(newCategory);
    } catch (err) {
      console.warn("Could not persist category to DB", err);
    }
    logActivity('Category Created', `Added category "${newCategory.name}" to classification tree.`, 'success');
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => {
      if (c.id === id) {
        const merged = { ...c, ...updates };
        if (updates.isActive !== undefined) {
          merged.status = updates.isActive ? 'active' : 'inactive';
        } else if (updates.status !== undefined) {
          merged.isActive = updates.status === 'active';
        }
        return merged;
      }
      return c;
    }));
    try {
      await apiUpdateCategory(id, updates);
    } catch (err) {
      console.warn("Could not persist category update to DB", err);
    }
    logActivity('Category Updated', `Updated taxonomy properties for category ID: ${id}.`, 'info');
  };

  const deleteCategory = async (id: string) => {
    const cat = categories.find(c => c.id === id);
    setCategories(prev => prev.filter(c => c.id !== id));
    try {
      await apiDeleteCategory(id);
    } catch (err) {
      console.warn("Could not delete category from DB", err);
    }
    logActivity('Category Deleted', `Removed category "${cat?.name || id}" from taxonomy.`, 'warning');
  };

  const toggleCategoryStatus = (id: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === id) {
        const nextActive = c.isActive === false ? true : false;
        const nextStatus = nextActive ? 'active' : 'inactive';
        logActivity('Category Status Changed', `${c.name} is now ${nextStatus.toUpperCase()}.`, 'info');
        return { ...c, isActive: nextActive, status: nextStatus };
      }
      return c;
    }));
  };

  const reorderCategories = (orderedIds: string[]) => {
    setCategories(prev => {
      const map = new Map<string, Category>(prev.map(c => [c.id, c]));
      const reordered: Category[] = [];
      orderedIds.forEach((id, idx) => {
        const item = map.get(id);
        if (item) {
          reordered.push({ ...item, displayOrder: idx + 1 });
          map.delete(id);
        }
      });
      // Append any remaining
      map.forEach((item) => {
        reordered.push({ ...item, displayOrder: reordered.length + 1 });
      });
      return reordered;
    });
    logActivity('Categories Reordered', 'Updated display sequence of library categories.', 'info');
  };

  const moveCategoryOrder = (id: string, direction: 'up' | 'down') => {
    setCategories(prev => {
      const sorted = [...prev].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      const index = sorted.findIndex(c => c.id === id);
      if (index === -1) return prev;
      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === sorted.length - 1) return prev;

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = sorted[index];
      sorted[index] = sorted[targetIndex];
      sorted[targetIndex] = temp;

      return sorted.map((c, idx) => ({ ...c, displayOrder: idx + 1 }));
    });
  };

  const bulkDeleteCategories = (ids: string[]) => {
    const idSet = new Set(ids);
    setCategories(prev => prev.filter(c => !idSet.has(c.id)));
    logActivity('Bulk Category Deletion', `Removed ${ids.length} categories from taxonomy.`, 'warning');
  };

  const bulkUpdateCategories = (ids: string[], updates: Partial<Category>) => {
    const idSet = new Set(ids);
    setCategories(prev => prev.map(c => {
      if (idSet.has(c.id)) {
        const merged = { ...c, ...updates };
        if (updates.isActive !== undefined) {
          merged.status = updates.isActive ? 'active' : 'inactive';
        } else if (updates.status !== undefined) {
          merged.isActive = updates.status === 'active';
        }
        return merged;
      }
      return c;
    }));
    logActivity('Bulk Category Update', `Updated ${ids.length} categories in taxonomy.`, 'info');
  };

  // Subcategory Operations
  const addSubcategory = (categoryId: string, subcategoryData: Omit<Subcategory, 'id'>) => {
    const subId = `sub-${Date.now()}`;
    const slug = subcategoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newSub: Subcategory = {
      ...subcategoryData,
      id: subId,
      slug: subcategoryData.slug || slug,
      isActive: subcategoryData.isActive !== undefined ? subcategoryData.isActive : true,
      displayOrder: subcategoryData.displayOrder || 1,
      bookCount: subcategoryData.bookCount || 0
    };

    setCategories(prev => prev.map(c => {
      if (c.id === categoryId) {
        const subs = c.subcategories || [];
        const nextSubs = [...subs, { ...newSub, displayOrder: subs.length + 1 }];
        return { ...c, subcategories: nextSubs };
      }
      return c;
    }));
    logActivity('Subcategory Created', `Added subcategory "${newSub.name}" under ${categoryId}.`, 'success');
  };

  const updateSubcategory = (categoryId: string, subcategoryId: string, updates: Partial<Subcategory>) => {
    setCategories(prev => prev.map(c => {
      if (c.id === categoryId) {
        const subs = (c.subcategories || []).map(s => s.id === subcategoryId ? { ...s, ...updates } : s);
        return { ...c, subcategories: subs };
      }
      return c;
    }));
    logActivity('Subcategory Updated', `Updated subcategory ID: ${subcategoryId}.`, 'info');
  };

  const deleteSubcategory = (categoryId: string, subcategoryId: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === categoryId) {
        const subs = (c.subcategories || []).filter(s => s.id !== subcategoryId);
        return { ...c, subcategories: subs };
      }
      return c;
    }));
    logActivity('Subcategory Deleted', `Removed subcategory ID: ${subcategoryId}.`, 'warning');
  };

  const toggleSubcategoryStatus = (categoryId: string, subcategoryId: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === categoryId) {
        const subs = (c.subcategories || []).map(s => {
          if (s.id === subcategoryId) {
            const nextActive = s.isActive === false ? true : false;
            return { ...s, isActive: nextActive };
          }
          return s;
        });
        return { ...c, subcategories: subs };
      }
      return c;
    }));
  };

  const reorderSubcategories = (categoryId: string, orderedSubIds: string[]) => {
    setCategories(prev => prev.map(c => {
      if (c.id === categoryId) {
        const map = new Map<string, Subcategory>((c.subcategories || []).map(s => [s.id, s]));
        const reordered: Subcategory[] = [];
        orderedSubIds.forEach((id, idx) => {
          const item = map.get(id);
          if (item) {
            reordered.push({ ...item, displayOrder: idx + 1 });
            map.delete(id);
          }
        });
        map.forEach(item => {
          reordered.push({ ...item, displayOrder: reordered.length + 1 });
        });
        return { ...c, subcategories: reordered };
      }
      return c;
    }));
  };

  // Digital Resource Operations
  const getDigitalResourceById = (id: string) => digitalResources.find(r => r.id === id);

  const addDigitalResource = async (resourceData: Omit<DigitalResource, 'id'>) => {
    const newResource: DigitalResource = {
      ...resourceData,
      id: `res-${Date.now()}`,
      status: resourceData.status || 'published',
      accessControl: resourceData.accessControl || 'Public',
      downloadsCount: resourceData.downloadsCount || resourceData.downloadCount || 0,
      downloadCount: resourceData.downloadCount || resourceData.downloadsCount || 0,
      viewCount: resourceData.viewCount || 0,
      rating: resourceData.rating || 5.0,
      version: resourceData.version || 'v1.0',
      uploadDate: resourceData.uploadDate || new Date().toISOString().split('T')[0],
      fileSize: resourceData.fileSize || '5.0 MB',
      fileFormat: resourceData.fileFormat || resourceData.format || 'PDF',
      format: resourceData.format || resourceData.fileFormat || 'PDF',
      fileName: resourceData.fileName || `${resourceData.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 30)}.pdf`
    };
    setDigitalResources(prev => [newResource, ...prev]);
    try {
      await apiAddDigitalResource(newResource);
    } catch (err) {
      console.warn("Could not persist digital resource to DB", err);
    }
    logActivity('Digital Resource Uploaded', `Uploaded ${newResource.resourceType}: "${newResource.title}" (${newResource.version}).`, 'success');
  };

  const updateDigitalResource = async (id: string, updates: Partial<DigitalResource>) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        return {
          ...r,
          ...updates,
          downloadCount: updates.downloadCount !== undefined ? updates.downloadCount : (updates.downloadsCount !== undefined ? updates.downloadsCount : r.downloadCount),
          downloadsCount: updates.downloadsCount !== undefined ? updates.downloadsCount : (updates.downloadCount !== undefined ? updates.downloadCount : r.downloadsCount)
        };
      }
      return r;
    }));
    try {
      await apiUpdateDigitalResource(id, updates);
    } catch (err) {
      console.warn("Could not persist digital resource update to DB", err);
    }
    logActivity('Digital Resource Updated', `Modified metadata for resource ID: ${id}.`, 'info');
  };

  const deleteDigitalResource = async (id: string) => {
    const resToDelete = getDigitalResourceById(id);
    setDigitalResources(prev => prev.filter(r => r.id !== id));
    try {
      await apiDeleteDigitalResource(id);
    } catch (err) {
      console.warn("Could not delete digital resource from DB", err);
    }
    logActivity('Digital Resource Deleted', `Removed resource "${resToDelete?.title || id}" from repository.`, 'warning');
  };

  const bulkDeleteDigitalResources = (ids: string[]) => {
    const idsSet = new Set(ids);
    setDigitalResources(prev => prev.filter(r => !idsSet.has(r.id)));
    ids.forEach(id => apiDeleteDigitalResource(id).catch(() => {}));
    logActivity('Bulk Resource Deletion', `Removed ${ids.length} digital resources.`, 'warning');
  };

  const bulkUpdateDigitalResources = (ids: string[], updates: Partial<DigitalResource>) => {
    const idsSet = new Set(ids);
    setDigitalResources(prev => prev.map(r => idsSet.has(r.id) ? { ...r, ...updates } : r));
    ids.forEach(id => apiUpdateDigitalResource(id, updates).catch(() => {}));
    logActivity('Bulk Resource Update', `Updated access/status on ${ids.length} digital resources.`, 'info');
  };

  const publishDigitalResource = (id: string) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        apiUpdateDigitalResource(id, { status: 'published' }).catch(() => {});
        logActivity('Resource Published', `Published "${r.title}" to public discovery catalogue.`, 'success');
        return { ...r, status: 'published' };
      }
      return r;
    }));
  };

  const unpublishDigitalResource = (id: string) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        apiUpdateDigitalResource(id, { status: 'unpublished' }).catch(() => {});
        logActivity('Resource Unpublished', `Set "${r.title}" to unpublished draft mode.`, 'warning');
        return { ...r, status: 'unpublished' };
      }
      return r;
    }));
  };

  const archiveDigitalResource = (id: string) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        apiUpdateDigitalResource(id, { status: 'archived' }).catch(() => {});
        logActivity('Resource Archived', `Archived "${r.title}" with historical records preserved.`, 'info');
        return { ...r, status: 'archived' };
      }
      return r;
    }));
  };

  const replaceDigitalResourceFile = (id: string, fileData: { fileName: string; fileSize: string; fileFormat: string; newVersion: string; changeNote: string; fileUrl?: string }) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        const historyEntry = {
          version: r.version || 'v1.0',
          uploadDate: r.uploadDate || new Date().toISOString().split('T')[0],
          changedBy: currentUser?.email || 'admin@smartlibrary.edu',
          changeNote: fileData.changeNote || 'File asset replacement and version increment.',
          fileName: r.fileName || 'previous-file',
          fileSize: r.fileSize || 'N/A',
          fileFormat: r.fileFormat || r.format || 'PDF'
        };

        const updatedHistory = [historyEntry, ...(r.versionHistory || [])];

        logActivity('Digital File Replaced', `Replaced asset for "${r.title}" (${r.version} ➔ ${fileData.newVersion}).`, 'success');

        const updatedResource = {
          ...r,
          fileName: fileData.fileName,
          fileSize: fileData.fileSize,
          fileFormat: fileData.fileFormat,
          format: fileData.fileFormat,
          version: fileData.newVersion,
          uploadDate: new Date().toISOString().split('T')[0],
          fileUrl: fileData.fileUrl || r.fileUrl,
          versionHistory: updatedHistory
        };

        apiUpdateDigitalResource(id, updatedResource).catch(() => {});
        return updatedResource;
      }
      return r;
    }));
  };

  const incrementResourceViews = (id: string) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        const nextViews = (r.viewCount || 0) + 1;
        apiUpdateDigitalResource(id, { viewCount: nextViews }).catch(() => {});
        return { ...r, viewCount: nextViews };
      }
      return r;
    }));
  };

  const incrementResourceDownloads = (id: string) => {
    setDigitalResources(prev => prev.map(r => {
      if (r.id === id) {
        const next = (r.downloadsCount || r.downloadCount || 0) + 1;
        apiUpdateDigitalResource(id, { downloadsCount: next, downloadCount: next }).catch(() => {});
        return { ...r, downloadsCount: next, downloadCount: next };
      }
      return r;
    }));
  };

  const addReview = async (reviewData: Omit<Review, 'id' | 'createdAt' | 'helpfulCount'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      createdAt: 'Just now',
      helpfulCount: 0
    };
    setReviews(prev => [newReview, ...prev]);

    try {
      await apiAddReview(newReview);
    } catch (err) {
      console.warn("Could not persist review to DB", err);
    }

    // Recalculate book rating
    const bookReviews = [...reviews.filter(r => r.bookId === reviewData.bookId), newReview];
    const avgRating = Number((bookReviews.reduce((acc, curr) => acc + curr.rating, 0) / bookReviews.length).toFixed(1));
    updateBook(reviewData.bookId, {
      rating: avgRating,
      reviewCount: bookReviews.length
    });

    logActivity('Review Published', `Submitted rating (${reviewData.rating}★) for book.`);
  };

  const voteHelpfulReview = (reviewId: string) => {
    setReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        const isHelpful = !r.isHelpfulByMe;
        return {
          ...r,
          helpfulCount: isHelpful ? r.helpfulCount + 1 : Math.max(0, r.helpfulCount - 1),
          isHelpfulByMe: isHelpful
        };
      }
      return r;
    }));
  };

  const getReviewsForBook = (bookId: string) => reviews.filter(r => r.bookId === bookId);

  const borrowPhysicalBook = (bookId: string): boolean => {
    const book = getBookById(bookId);
    if (!book || book.availableCopies <= 0) return false;

    // Deduct available count
    updateBook(bookId, { availableCopies: book.availableCopies - 1, isAvailable: book.availableCopies - 1 > 0 });

    const due = new Date();
    due.setDate(due.getDate() + 21); // 3 weeks loan

    const newBorrow: BorrowRecord = {
      id: `bor-${Date.now()}`,
      bookId,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookCover: book.coverUrl,
      bookBarcode: book.barcode || `BC-${book.id.toUpperCase()}`,
      bookCallNumber: book.callNumber || 'STACKS-MAIN',
      shelfLocation: book.locationShelf || 'Main Reading Room',
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      userPhone: currentUser.phone || '+1 (555) 000-0000',
      memberType: currentUser.memberType || 'Student',
      membershipId: currentUser.membershipId,
      transactionType: 'issue',
      borrowDate: new Date().toISOString().split('T')[0],
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: due.toISOString().split('T')[0],
      status: 'active',
      fineAmount: 0,
      calculatedFine: 0,
      fineStatus: 'none',
      renewalCount: 0,
      renewalsCount: 0,
      maxRenewals: 3,
      conditionOnReturn: 'Good',
      processedBy: 'Desk #04 Circulation System'
    };

    setBorrowRecords(prev => [newBorrow, ...prev]);
    apiAddBorrowRecord(newBorrow).catch(err => console.warn("Could not persist borrow record to DB", err));
    addToLibrary(bookId, 'reading');
    logActivity('Physical Borrow', `Issued loan for "${book.title}" (Due: ${newBorrow.dueDate}).`, 'success');
    return true;
  };

  const returnPhysicalBook = (recordId: string, condition: string = 'Good', calculatedFine: number = 0) => {
    const record = borrowRecords.find(b => b.id === recordId);
    if (!record) return;

    const returnDateStr = new Date().toISOString().split('T')[0];
    const updatedBorrow = {
      status: 'returned' as const,
      returnDate: returnDateStr,
      conditionOnReturn: condition as any,
      calculatedFine: calculatedFine,
      fineStatus: (calculatedFine > 0 ? 'unpaid' : 'none') as any
    };

    setBorrowRecords(prev => prev.map(b => b.id === recordId ? {
      ...b,
      ...updatedBorrow
    } : b));

    apiUpdateBorrowRecord(recordId, updatedBorrow).catch(err => console.warn("Could not update borrow record in DB", err));

    const book = getBookById(record.bookId);
    if (book) {
      updateBook(book.id, { availableCopies: book.availableCopies + 1, isAvailable: true });
    }

    if (calculatedFine > 0) {
      const fineEntry: LibrarianFine = {
        id: `fine-${Date.now()}`,
        receiptNumber: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
        memberId: record.userId,
        memberName: record.userName,
        memberEmail: record.userEmail,
        memberPhone: record.userPhone || '+1 (555) 000-0000',
        bookId: record.bookId,
        bookTitle: record.bookTitle,
        bookBarcode: record.bookBarcode,
        reason: condition !== 'Good' ? 'Damaged Book' : 'Overdue',
        amount: calculatedFine,
        daysOverdue: record.status === 'overdue' ? 7 : 0,
        status: 'unpaid',
        paidAmount: 0,
        createdAt: returnDateStr
      };
      setFineRecords(prev => [fineEntry, ...prev]);
    }

    logActivity('Book Returned', `Processed return for "${record.bookTitle}" (Condition: ${condition}).`, 'info');
  };

  const renewPhysicalBook = (recordId: string): boolean => {
    const record = borrowRecords.find(b => b.id === recordId);
    if (!record || record.renewalCount >= (record.maxRenewals || 3)) return false;

    const currentDue = new Date(record.dueDate);
    currentDue.setDate(currentDue.getDate() + 14); // 2 more weeks

    setBorrowRecords(prev => prev.map(b => b.id === recordId ? {
      ...b,
      dueDate: currentDue.toISOString().split('T')[0],
      renewalCount: (b.renewalCount || 0) + 1,
      renewalsCount: (b.renewalsCount || 0) + 1,
      status: 'renewed'
    } : b));

    logActivity('Loan Renewed', `Extended loan for "${record.bookTitle}" by 14 days.`, 'success');
    return true;
  };

  const issueLoanToMember = (bookId: string, member: Partial<LibrarianMember>, loanDays: number = 14): BorrowRecord | null => {
    const book = getBookById(bookId);
    if (!book || book.availableCopies <= 0) return null;

    updateBook(bookId, { availableCopies: book.availableCopies - 1, isAvailable: book.availableCopies - 1 > 0 });

    const today = new Date();
    const due = new Date();
    due.setDate(today.getDate() + loanDays);

    const newBorrow: BorrowRecord = {
      id: `CIRC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookCover: book.coverUrl,
      bookBarcode: book.barcode || `BC-${book.isbn.replace(/-/g, '').slice(-6)}`,
      bookCallNumber: book.callNumber || `QA 76.${Math.floor(book.pages / 5)} .K2025`,
      shelfLocation: book.locationShelf || 'Floor 2 • Aisle 4',
      userId: member.id || currentUser.id,
      userName: member.name || currentUser.name,
      userEmail: member.email || currentUser.email,
      userPhone: member.phone || '+1 (555) 000-0000',
      memberType: member.memberType || 'Student',
      membershipId: member.membershipId || `LIB-STU-2026-${Math.floor(100 + Math.random() * 900)}`,
      transactionType: 'issue',
      borrowDate: today.toISOString().split('T')[0],
      issueDate: today.toISOString().split('T')[0],
      dueDate: due.toISOString().split('T')[0],
      status: 'active',
      fineAmount: 0,
      calculatedFine: 0,
      fineStatus: 'none',
      renewalCount: 0,
      renewalsCount: 0,
      maxRenewals: member.maxLoanLimit ? Math.min(3, member.maxLoanLimit) : 3,
      conditionOnReturn: 'Good',
      processedBy: currentUser.role === 'admin' ? 'Master Admin' : 'Desk Librarian'
    };

    setBorrowRecords(prev => [newBorrow, ...prev]);
    logActivity('Book Issued', `Issued "${book.title}" to ${member.name || currentUser.name}.`, 'success');
    return newBorrow;
  };

  // Reservations
  const addReservation = (bookId: string, member?: Partial<LibrarianMember>): boolean => {
    const book = getBookById(bookId);
    if (!book) return false;

    const today = new Date();
    const expiry = new Date();
    expiry.setDate(today.getDate() + 7);

    const targetMember = member || {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone || '+1 (555) 234-5678',
      memberType: currentUser.memberType || 'Student'
    };

    const newRes: LibrarianReservation = {
      id: `RES-${Math.floor(2000 + Math.random() * 8000)}`,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookCover: book.coverUrl,
      bookBarcode: book.barcode || `BC-${book.id.toUpperCase()}`,
      memberId: targetMember.id || currentUser.id,
      memberName: targetMember.name || currentUser.name,
      memberEmail: targetMember.email || currentUser.email,
      memberPhone: targetMember.phone || '+1 (555) 234-5678',
      memberType: targetMember.memberType || 'Student',
      reservationDate: today.toISOString().split('T')[0],
      expiryDate: expiry.toISOString().split('T')[0],
      queuePosition: reservations.filter(r => r.bookId === bookId && r.status === 'waiting').length + 1,
      status: 'waiting',
      pickupShelfLocation: 'Hold Shelf Slot #12 (Main Desk)',
      notificationSent: false
    };

    setReservations(prev => [newRes, ...prev]);
    logActivity('Hold Placed', `Placed hold reservation on "${book.title}" for ${targetMember.name}.`, 'info');
    return true;
  };

  const updateReservation = (id: string, updates: Partial<LibrarianReservation>) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const cancelReservation = (id: string) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' } : r));
    logActivity('Hold Cancelled', `Reservation #${id} was cancelled.`, 'warning');
  };

  const fulfillReservation = (id: string) => {
    const res = reservations.find(r => r.id === id);
    if (!res) return;
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'picked_up' } : r));
    logActivity('Hold Fulfilled', `Hold for "${res.bookTitle}" picked up by ${res.memberName}.`, 'success');
  };

  const extendReservationWindow = (id: string, days: number = 7) => {
    const res = reservations.find(r => r.id === id);
    if (!res) return;
    const currentExpiry = new Date(res.expiryDate);
    currentExpiry.setDate(currentExpiry.getDate() + days);
    updateReservation(id, { expiryDate: currentExpiry.toISOString().split('T')[0] });
    logActivity('Hold Extended', `Hold pickup window extended by ${days} days for ${res.memberName}.`, 'info');
  };

  const notifyReservationReady = (id: string) => {
    const res = reservations.find(r => r.id === id);
    if (!res) return;
    updateReservation(id, { notificationSent: true, status: 'available_for_pickup' });
    logActivity('Hold Notice Sent', `Pickup readiness notification sent to ${res.memberName}.`, 'info');
  };

  // Fines
  const payFine = (fineId: string, amount: number, method: string = 'Card') => {
    setFineRecords(prev => prev.map(f => {
      if (f.id === fineId) {
        const newPaid = (f.paidAmount || 0) + amount;
        return {
          ...f,
          paidAmount: newPaid,
          status: newPaid >= f.amount ? 'paid' : 'partially_paid',
          paymentMethod: method as any,
          paymentDate: new Date().toISOString().split('T')[0],
          collectedBy: currentUser.name
        };
      }
      return f;
    }));
    logActivity('Fine Paid', `Collected payment of $${amount.toFixed(2)} for Fine #${fineId}.`, 'success');
  };

  const waiveFine = (fineId: string, reason: string, waivedBy?: string) => {
    setFineRecords(prev => prev.map(f => {
      if (f.id === fineId) {
        return {
          ...f,
          status: 'waived',
          waivedReason: reason,
          waivedBy: waivedBy || currentUser.name
        };
      }
      return f;
    }));
    logActivity('Fine Waived', `Waived fine #${fineId}: "${reason}".`, 'warning');
  };

  const addFineRecord = (fine: Omit<LibrarianFine, 'id'>) => {
    const newFine: LibrarianFine = {
      ...fine,
      id: `fine-${Date.now()}`
    };
    setFineRecords(prev => [newFine, ...prev]);
  };

  // Members
  const addMember = (member: Omit<LibrarianMember, 'id'>) => {
    const newMem: LibrarianMember = {
      ...member,
      id: `mem-${Date.now()}`
    };
    setMembers(prev => [newMem, ...prev]);
    logActivity('Member Registered', `Registered library patron "${newMem.name}".`, 'success');
  };

  const updateMember = (id: string, updates: Partial<LibrarianMember>) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    logActivity('Member Updated', `Updated profile for member #${id}.`, 'info');
  };

  const deleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    logActivity('Member Removed', `Removed member #${id} from circulation records.`, 'warning');
  };

  // Study Rooms
  const bookStudyRoom = (booking: Omit<LibrarianStudyRoomBooking, 'id'>) => {
    const newBooking: LibrarianStudyRoomBooking = {
      ...booking,
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`
    };
    setStudyRoomBookings(prev => [newBooking, ...prev]);
    logActivity('Room Booked', `Reserved ${booking.roomOrDeskNumber} for ${booking.memberName}.`, 'success');
  };

  const cancelStudyRoomBooking = (id: string) => {
    setStudyRoomBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    logActivity('Room Cancelled', `Study booking #${id} cancelled.`, 'warning');
  };

  const checkInStudyRoomBooking = (id: string) => {
    setStudyRoomBookings(prev => prev.map(b => b.id === id ? {
      ...b,
      status: 'active',
      checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } : b));
    logActivity('Room Checked In', `Patron checked into booking #${id}.`, 'info');
  };

  const getAIRecommendations = (): AIRecommendation[] => {
    const userFavs = currentUser?.preferences?.favoriteGenres || [];
    const readBookIds = (myLibrary || []).map(item => item.bookId);

    // Score all books
    return (books || [])
      .filter(b => !readBookIds.includes(b.id) || (b.rating || 0) >= 4.8)
      .map(book => {
        let score = 75;
        const matchedInterests: string[] = [];
        const bCat = book.category || 'General';

        if (userFavs.some(fav => (fav || '').toLowerCase() === bCat.toLowerCase())) {
          score += 15;
          matchedInterests.push(bCat);
        }

        if ((book.rating || 0) >= 4.8) {
          score += 8;
        }

        if (book.isTrending || book.isFeatured) {
          score += 5;
        }

        const tagMatches = (book.tags || []).filter(t => userFavs.some(fav => (fav || '').toLowerCase().includes((t || '').toLowerCase())));
        if (tagMatches.length > 0) {
          score += 5;
          matchedInterests.push(...tagMatches);
        }

        let reasonTag = 'High Match';
        let explanation = `Recommended based on your affinity for ${bCat} and high community ratings (${book.rating || 4.7}★).`;

        if (bCat.includes('Computer Science') || bCat.includes('AI') || bCat.includes('Technology')) {
          reasonTag = 'Because You Read Architecture';
          explanation = 'Readers who studied Distributed Systems found this essential for deepening software craft.';
        } else if (bCat.includes('Security')) {
          reasonTag = 'Security Specialization';
          explanation = 'Expands your defensive engineering toolkit with hands-on labs and vulnerability teardowns.';
        } else if (bCat.includes('Psychology') || bCat.includes('Self-Growth')) {
          reasonTag = 'Cognitive Edge';
          explanation = 'Complements your analytical interests with empirical frameworks for habit formation and focus.';
        }

        return {
          book,
          matchScore: Math.min(99, score),
          reasonTag,
          explanation,
          matchedInterests: Array.from(new Set(matchedInterests))
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  };

  return (
    <LibraryContext.Provider
      value={{
        books,
        authors,
        categories,
        digitalResources,
        myLibrary,
        reviews,
        borrowRecords,
        activityLogs,
        reservations,
        fineRecords,
        studyRoomBookings,
        members,
        addToLibrary,
        removeFromLibrary,
        toggleFavorite,
        toggleDownloaded,
        updateShelf,
        getUserLibraryItem,
        getBookById,
        addBook,
        updateBook,
        deleteBook,
        bulkDeleteBooks,
        bulkUpdateBooks,
        importBooks,
        getDigitalResourceById,
        addDigitalResource,
        updateDigitalResource,
        deleteDigitalResource,
        bulkDeleteDigitalResources,
        bulkUpdateDigitalResources,
        publishDigitalResource,
        unpublishDigitalResource,
        archiveDigitalResource,
        replaceDigitalResourceFile,
        incrementResourceViews,
        incrementResourceDownloads,
        getAuthorById,
        addAuthor,
        updateAuthor,
        deleteAuthor,
        toggleAuthorStatus,
        bulkDeleteAuthors,
        bulkUpdateAuthors,
        getCategoryById,
        addCategory,
        updateCategory,
        deleteCategory,
        toggleCategoryStatus,
        reorderCategories,
        moveCategoryOrder,
        bulkDeleteCategories,
        bulkUpdateCategories,
        addSubcategory,
        updateSubcategory,
        deleteSubcategory,
        toggleSubcategoryStatus,
        reorderSubcategories,
        addReview,
        voteHelpfulReview,
        getReviewsForBook,
        getAIRecommendations,
        customShelves,
        createCustomShelf,
        borrowPhysicalBook,
        returnPhysicalBook,
        renewPhysicalBook,
        issueLoanToMember,
        addReservation,
        updateReservation,
        cancelReservation,
        fulfillReservation,
        extendReservationWindow,
        notifyReservationReady,
        payFine,
        waiveFine,
        addFineRecord,
        addMember,
        updateMember,
        deleteMember,
        bookStudyRoom,
        cancelStudyRoomBooking,
        checkInStudyRoomBooking,
        logActivity
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
