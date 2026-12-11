import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AdminSystemConfig,
  AuditLogItem,
  AuthorItem,
  Book,
  Bookmark,
  BorrowRecord,
  CategoryItem,
  DigitalResourceItem,
  LibraryMember,
  User,
  UserLibraryItem,
  UserRole,
} from '../types';
import {
  DEMO_USERS,
  FALLBACK_AUTHORS,
  FALLBACK_BOOKS,
  FALLBACK_BORROW_RECORDS,
  FALLBACK_CATEGORIES,
  FALLBACK_DIGITAL_RESOURCES,
  FALLBACK_MEMBERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_MOBILE_LIBRARY,
} from '../data/fallbackData';
import {
  checkServerHealth,
  createBookApi,
  createBorrowRecordApi,
  DEFAULT_API_URL,
  deleteBookApi,
  fetchBooksFromApi,
  fetchBorrowRecordsFromApi,
  getApiBaseUrl,
  setApiBaseUrl,
  updateBookApi,
  updateBorrowRecordApi,
} from '../services/api';

const STORAGE_KEYS = {
  USER: 'slm_mobile_user',
  BOOKS: 'slm_mobile_books',
  USERS_LIST: 'slm_mobile_users_list',
  CATEGORIES: 'slm_mobile_categories',
  AUTHORS: 'slm_mobile_authors',
  DIGITAL_RESOURCES: 'slm_mobile_digital_resources',
  AUDIT_LOGS: 'slm_mobile_audit_logs',
  ADMIN_CONFIG: 'slm_mobile_admin_config',
  LIBRARY: 'slm_mobile_library',
  BORROWS: 'slm_mobile_borrows',
  BOOKMARKS: 'slm_mobile_bookmarks',
};

const DEFAULT_ADMIN_CONFIG: AdminSystemConfig = {
  aiSimilarityWeight: 75,
  aiRatingBias: 25,
  maxLoanDays: 14,
  dailyFineAmount: 0.5,
  enableSemanticReranking: true,
  autoApproveReservations: true,
};

interface MobileAppContextValue {
  currentUser: User | null;
  isHydrating: boolean;
  apiUrl: string;
  serverReachable: boolean;
  databaseConnected: boolean;
  books: Book[];
  usersList: User[];
  categories: CategoryItem[];
  authors: AuthorItem[];
  digitalResources: DigitalResourceItem[];
  auditLogs: AuditLogItem[];
  adminConfig: AdminSystemConfig;
  myLibrary: UserLibraryItem[];
  borrowRecords: BorrowRecord[];
  members: LibraryMember[];
  bookmarks: Bookmark[];
  loginWithEmail: (email: string, role: UserRole) => Promise<void>;
  quickDemoLogin: (role: UserRole) => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateServerUrl: (url: string) => Promise<{ reachable: boolean; databaseConnected: boolean }>;
  syncWithServer: () => Promise<void>;
  // Admin CRUD
  addBook: (book: Omit<Book, 'id'>) => Promise<void>;
  updateBook: (id: string, updates: Partial<Book>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  addUser: (user: { name: string; email: string; role: UserRole; department: string }) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleUserStatus: (userId: string) => void;
  addCategory: (cat: { name: string; shortDescription: string }) => void;
  toggleCategoryStatus: (catId: string) => void;
  addAuthor: (author: { name: string; role: string; affiliation: string }) => void;
  addDigitalResource: (res: { title: string; category: string; fileFormat: string }) => void;
  toggleResourceStatus: (resId: string) => void;
  updateAdminConfig: (updates: Partial<AdminSystemConfig>) => void;
  logAudit: (event: string, target: string, status?: AuditLogItem['status']) => void;
  // Student & Reader
  getLibraryItem: (bookId: string) => UserLibraryItem | undefined;
  addToShelf: (bookId: string, shelf?: UserLibraryItem['shelf']) => void;
  toggleFavorite: (bookId: string) => void;
  toggleDownloadBook: (bookId: string) => void;
  updateReadingProgress: (bookId: string, chapterIndex: number, totalChapters: number) => void;
  addBookmark: (bookId: string, chapterIndex: number, chapterTitle: string, note?: string) => void;
  removeBookmark: (bookmarkId: string) => void;
  // Circulation
  borrowBook: (bookId: string, targetMember?: LibraryMember) => Promise<{ ok: boolean; message: string }>;
  renewBorrowRecord: (recordId: string) => Promise<{ ok: boolean; message: string }>;
  returnBorrowRecord: (recordId: string) => Promise<{ ok: boolean; message: string }>;
  findBookByQueryOrIsbn: (code: string) => Book | undefined;
  findMemberByBarcodeOrEmail: (code: string) => LibraryMember | undefined;
}

const MobileAppContext = createContext<MobileAppContextValue | undefined>(undefined);

export const MobileAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [serverReachable, setServerReachable] = useState(false);
  const [databaseConnected, setDatabaseConnected] = useState(false);

  const [books, setBooks] = useState<Book[]>(FALLBACK_BOOKS);
  const [usersList, setUsersList] = useState<User[]>(DEMO_USERS);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [authors, setAuthors] = useState<AuthorItem[]>(FALLBACK_AUTHORS);
  const [digitalResources, setDigitalResources] = useState<DigitalResourceItem[]>(
    FALLBACK_DIGITAL_RESOURCES
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);
  const [adminConfig, setAdminConfig] = useState<AdminSystemConfig>(DEFAULT_ADMIN_CONFIG);

  const [myLibrary, setMyLibrary] = useState<UserLibraryItem[]>(INITIAL_MOBILE_LIBRARY);
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>(FALLBACK_BORROW_RECORDS);
  const [members] = useState<LibraryMember[]>(FALLBACK_MEMBERS);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  const syncWithServer = useCallback(async () => {
    const currentUrl = await getApiBaseUrl();
    setApiUrl(currentUrl);
    const health = await checkServerHealth(currentUrl);
    setServerReachable(health.reachable);
    setDatabaseConnected(health.databaseConnected);

    if (health.reachable && health.databaseConnected) {
      const [apiBooks, apiBorrows] = await Promise.all([
        fetchBooksFromApi(),
        fetchBorrowRecordsFromApi(),
      ]);
      if (apiBooks && apiBooks.length > 0) {
        setBooks(apiBooks);
      }
      if (apiBorrows && apiBorrows.length > 0) {
        setBorrowRecords(apiBorrows);
      }
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [
          savedUser,
          savedBooks,
          savedUsers,
          savedCats,
          savedAuthors,
          savedRes,
          savedLogs,
          savedCfg,
          savedLib,
          savedBorrows,
          savedBookmarks,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.USER),
          AsyncStorage.getItem(STORAGE_KEYS.BOOKS),
          AsyncStorage.getItem(STORAGE_KEYS.USERS_LIST),
          AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES),
          AsyncStorage.getItem(STORAGE_KEYS.AUTHORS),
          AsyncStorage.getItem(STORAGE_KEYS.DIGITAL_RESOURCES),
          AsyncStorage.getItem(STORAGE_KEYS.AUDIT_LOGS),
          AsyncStorage.getItem(STORAGE_KEYS.ADMIN_CONFIG),
          AsyncStorage.getItem(STORAGE_KEYS.LIBRARY),
          AsyncStorage.getItem(STORAGE_KEYS.BORROWS),
          AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS),
        ]);

        if (savedUser) setCurrentUser(JSON.parse(savedUser));
        if (savedBooks) {
          const parsed = JSON.parse(savedBooks);
          if (Array.isArray(parsed) && parsed.length > 0) setBooks(parsed);
        }
        if (savedUsers) setUsersList(JSON.parse(savedUsers));
        if (savedCats) setCategories(JSON.parse(savedCats));
        if (savedAuthors) setAuthors(JSON.parse(savedAuthors));
        if (savedRes) setDigitalResources(JSON.parse(savedRes));
        if (savedLogs) setAuditLogs(JSON.parse(savedLogs));
        if (savedCfg) setAdminConfig(JSON.parse(savedCfg));
        if (savedLib) setMyLibrary(JSON.parse(savedLib));
        if (savedBorrows) setBorrowRecords(JSON.parse(savedBorrows));
        if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
      } catch {
        // use defaults
      } finally {
        setIsHydrating(false);
        syncWithServer();
      }
    })();
  }, [syncWithServer]);

  useEffect(() => {
    if (isHydrating) return;
    AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(usersList)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.AUTHORS, JSON.stringify(authors)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.DIGITAL_RESOURCES, JSON.stringify(digitalResources)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.ADMIN_CONFIG, JSON.stringify(adminConfig)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.LIBRARY, JSON.stringify(myLibrary)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.BORROWS, JSON.stringify(borrowRecords)).catch(() => {});
    AsyncStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks)).catch(() => {});
  }, [
    isHydrating,
    books,
    usersList,
    categories,
    authors,
    digitalResources,
    auditLogs,
    adminConfig,
    myLibrary,
    borrowRecords,
    bookmarks,
  ]);

  const logAudit = (
    event: string,
    target: string,
    status: AuditLogItem['status'] = 'success'
  ) => {
    const next: AuditLogItem = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      event,
      target,
      actor: currentUser?.email || 'admin.marcus@smartlibrary.org',
      time: 'Just now',
      status,
    };
    setAuditLogs((prev) => [next, ...prev]);
  };

  const loginWithEmail = async (email: string, role: UserRole) => {
    const cleanEmail = email.trim();
    const matched = usersList.find(
      (u) => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.role === role
    );
    const user: User =
      matched || {
        id: `user-${role}-${Date.now()}`,
        name:
          cleanEmail
            .split('@')[0]
            .replace(/[._]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Library Member',
        email: cleanEmail,
        role,
        membershipId: `LIB-${role.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
        department:
          role === 'librarian'
            ? 'Circulation Services'
            : role === 'admin'
            ? 'Central Digital Library Operations'
            : 'Academic Community',
        avatar:
          DEMO_USERS.find((u) => u.role === role)?.avatar || DEMO_USERS[0].avatar,
        barcode: `BC-MEM-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'active',
        joinedDate: new Date().toISOString().split('T')[0],
        dailyGoalMinutes: role === 'admin' ? 60 : 30,
      };
    setCurrentUser(user);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  };

  const quickDemoLogin = async (role: UserRole) => {
    const demo = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
    setCurrentUser(demo);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(demo));
  };

  const switchRole = async (role: UserRole) => {
    await quickDemoLogin(role);
  };

  const logout = async () => {
    setCurrentUser(null);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  };

  const updateServerUrl = async (url: string) => {
    const normalized = await setApiBaseUrl(url);
    setApiUrl(normalized);
    const health = await checkServerHealth(normalized);
    setServerReachable(health.reachable);
    setDatabaseConnected(health.databaseConnected);
    if (health.reachable && health.databaseConnected) {
      await syncWithServer();
    }
    return { reachable: health.reachable, databaseConnected: health.databaseConnected };
  };

  // --- Admin CRUD ---
  const addBook = async (bookData: Omit<Book, 'id'>) => {
    const newBook: Book = {
      ...bookData,
      id: `book-${Date.now()}`,
    };
    setBooks((prev) => [newBook, ...prev]);
    logAudit('New Title Registered', newBook.title, 'success');
    if (databaseConnected) {
      await createBookApi(newBook);
    }
  };

  const updateBook = async (id: string, updates: Partial<Book>) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
    logAudit('Catalog Title Updated', updates.title || id, 'success');
    if (databaseConnected) {
      await updateBookApi(id, updates);
    }
  };

  const deleteBook = async (id: string) => {
    const target = books.find((b) => b.id === id);
    setBooks((prev) => prev.filter((b) => b.id !== id));
    logAudit('Catalog Title Deleted', target?.title || id, 'warning');
    if (databaseConnected) {
      await deleteBookApi(id);
    }
  };

  const addUser = (user: { name: string; email: string; role: UserRole; department: string }) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: user.name.trim(),
      email: user.email.trim(),
      role: user.role,
      department: user.department.trim() || 'Computer Science',
      membershipId: `SCH-${Math.floor(10000 + Math.random() * 90000)}`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      status: 'active',
      joinedDate: new Date().toISOString().split('T')[0],
      dailyGoalMinutes: 30,
    };
    setUsersList((prev) => [newUser, ...prev]);
    logAudit('Scholar Account Created', `${newUser.name} (${newUser.role.toUpperCase()})`, 'success');
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    const target = usersList.find((u) => u.id === userId);
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    logAudit('User Role Modified', `${target?.name || userId} -> ${role.toUpperCase()}`, 'success');
  };

  const toggleUserStatus = (userId: string) => {
    const target = usersList.find((u) => u.id === userId);
    const nextStatus = target?.status === 'suspended' ? 'active' : 'suspended';
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );
    logAudit(
      'Account Status Updated',
      `${target?.name || userId} -> ${nextStatus.toUpperCase()}`,
      nextStatus === 'suspended' ? 'warning' : 'success'
    );
  };

  const addCategory = (cat: { name: string; shortDescription: string }) => {
    const created: CategoryItem = {
      id: `cat-${Date.now()}`,
      name: cat.name.trim(),
      shortDescription: cat.shortDescription.trim() || 'Academic domain taxonomy',
      bookCount: 0,
      isActive: true,
      avgRating: 4.8,
    };
    setCategories((prev) => [created, ...prev]);
    logAudit('Taxonomy Category Added', created.name, 'success');
  };

  const toggleCategoryStatus = (catId: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const addAuthor = (author: { name: string; role: string; affiliation: string }) => {
    const created: AuthorItem = {
      id: `auth-${Date.now()}`,
      name: author.name.trim(),
      role: author.role.trim() || 'Author & Researcher',
      affiliation: author.affiliation.trim() || 'Academic Faculty',
      totalBooks: 1,
      rating: 4.8,
      isActive: true,
    };
    setAuthors((prev) => [created, ...prev]);
    logAudit('Faculty Author Registered', created.name, 'success');
  };

  const addDigitalResource = (res: { title: string; category: string; fileFormat: string }) => {
    const created: DigitalResourceItem = {
      id: `res-${Date.now()}`,
      title: res.title.trim(),
      category: res.category.trim() || 'Technology',
      fileFormat: res.fileFormat || 'PDF',
      fileSize: '2.4 MB',
      status: 'published',
      viewsCount: 0,
      downloadsCount: 0,
    };
    setDigitalResources((prev) => [created, ...prev]);
    logAudit('Digital Resource Cataloged', created.title, 'success');
  };

  const toggleResourceStatus = (resId: string) => {
    setDigitalResources((prev) =>
      prev.map((r) =>
        r.id === resId
          ? { ...r, status: r.status === 'published' ? 'archived' : 'published' }
          : r
      )
    );
  };

  const updateAdminConfig = (updates: Partial<AdminSystemConfig>) => {
    setAdminConfig((prev) => ({ ...prev, ...updates }));
    logAudit('System Policy Updated', Object.keys(updates).join(', '), 'info');
  };

  // --- Student & Reader ---
  const getLibraryItem = (bookId: string) => myLibrary.find((i) => i.bookId === bookId);

  const addToShelf = (bookId: string, shelf: UserLibraryItem['shelf'] = 'want_to_read') => {
    setMyLibrary((prev) => {
      const exists = prev.find((i) => i.bookId === bookId);
      if (exists) {
        return prev.map((i) => (i.bookId === bookId ? { ...i, shelf } : i));
      }
      return [
        {
          bookId,
          shelf,
          addedAt: new Date().toISOString(),
          isFavorite: shelf === 'favorites',
          isDownloaded: false,
          progressPercent: 0,
          lastChapterIndex: 0,
        },
        ...prev,
      ];
    });
  };

  const toggleFavorite = (bookId: string) => {
    setMyLibrary((prev) => {
      const exists = prev.find((i) => i.bookId === bookId);
      if (!exists) {
        return [
          {
            bookId,
            shelf: 'favorites',
            addedAt: new Date().toISOString(),
            isFavorite: true,
            isDownloaded: false,
            progressPercent: 0,
            lastChapterIndex: 0,
          },
          ...prev,
        ];
      }
      return prev.map((i) => (i.bookId === bookId ? { ...i, isFavorite: !i.isFavorite } : i));
    });
  };

  const toggleDownloadBook = (bookId: string) => {
    setMyLibrary((prev) => {
      const exists = prev.find((i) => i.bookId === bookId);
      if (!exists) {
        return [
          {
            bookId,
            shelf: 'reading',
            addedAt: new Date().toISOString(),
            isFavorite: false,
            isDownloaded: true,
            progressPercent: 0,
            lastChapterIndex: 0,
          },
          ...prev,
        ];
      }
      return prev.map((i) => (i.bookId === bookId ? { ...i, isDownloaded: !i.isDownloaded } : i));
    });
  };

  const updateReadingProgress = (bookId: string, chapterIndex: number, totalChapters: number) => {
    const safeTotal = Math.max(1, totalChapters);
    const pct = Math.min(100, Math.round(((chapterIndex + 1) / safeTotal) * 100));
    setMyLibrary((prev) => {
      const exists = prev.find((i) => i.bookId === bookId);
      if (!exists) {
        return [
          {
            bookId,
            shelf: pct >= 100 ? 'completed' : 'reading',
            addedAt: new Date().toISOString(),
            isFavorite: false,
            isDownloaded: false,
            progressPercent: pct,
            lastChapterIndex: chapterIndex,
          },
          ...prev,
        ];
      }
      return prev.map((i) =>
        i.bookId === bookId
          ? {
              ...i,
              lastChapterIndex: chapterIndex,
              progressPercent: Math.max(i.progressPercent, pct),
              shelf: pct >= 100 ? 'completed' : i.shelf,
            }
          : i
      );
    });
  };

  const addBookmark = (
    bookId: string,
    chapterIndex: number,
    chapterTitle: string,
    note?: string
  ) => {
    const next: Bookmark = {
      id: `bm-${Date.now()}`,
      bookId,
      chapterIndex,
      chapterTitle,
      createdAt: new Date().toISOString(),
      note: note || chapterTitle,
    };
    setBookmarks((prev) => [next, ...prev]);
  };

  const removeBookmark = (bookmarkId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
  };

  const borrowBook = async (
    bookId: string,
    targetMember?: LibraryMember
  ): Promise<{ ok: boolean; message: string }> => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return { ok: false, message: 'Book not found in catalog.' };
    if (book.availableCopies <= 0) {
      return { ok: false, message: 'No copies currently available.' };
    }

    const borrowerId = targetMember?.id || currentUser?.id || 'user-student';
    const borrowerName = targetMember?.name || currentUser?.name || 'Alex Morgan';
    const borrowerEmail = targetMember?.email || currentUser?.email || 'alex.morgan@university.edu';

    const alreadyActive = borrowRecords.some(
      (r) =>
        r.bookId === bookId &&
        r.userId === borrowerId &&
        (r.status === 'active' || r.status === 'overdue')
    );
    if (alreadyActive) {
      return { ok: false, message: `${borrowerName} already has an active loan for this book.` };
    }

    const newRecord: BorrowRecord = {
      id: `br-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      bookCover: book.coverUrl,
      userId: borrowerId,
      userName: borrowerName,
      userEmail: borrowerEmail,
      borrowDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + adminConfig.maxLoanDays * 86400000).toISOString(),
      status: 'active',
      renewalCount: 0,
      fineAmount: 0,
      finePaid: false,
    };

    setBorrowRecords((prev) => [newRecord, ...prev]);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? {
              ...b,
              availableCopies: Math.max(0, b.availableCopies - 1),
              isAvailable: b.availableCopies - 1 > 0,
            }
          : b
      )
    );
    logAudit('Loan Issued', `${book.title} -> ${borrowerName}`, 'success');

    if (databaseConnected) {
      await createBorrowRecordApi(newRecord);
    }

    return {
      ok: true,
      message: `Issued "${book.title}" to ${borrowerName} (${adminConfig.maxLoanDays}-day loan).`,
    };
  };

  const renewBorrowRecord = async (recordId: string): Promise<{ ok: boolean; message: string }> => {
    const target = borrowRecords.find((r) => r.id === recordId);
    if (!target) return { ok: false, message: 'Loan record not found.' };
    if (target.renewalCount >= 2) {
      return { ok: false, message: 'Maximum renewal limit (2) reached.' };
    }
    const nextDue = new Date(new Date(target.dueDate).getTime() + 7 * 86400000).toISOString();
    setBorrowRecords((prev) =>
      prev.map((r) =>
        r.id === recordId
          ? { ...r, dueDate: nextDue, renewalCount: r.renewalCount + 1, status: 'active' }
          : r
      )
    );
    logAudit('Loan Renewed', target.bookTitle, 'info');
    if (databaseConnected) {
      await updateBorrowRecordApi(recordId, {
        dueDate: nextDue,
        renewalCount: target.renewalCount + 1,
        status: 'active',
      });
    }
    return {
      ok: true,
      message: `Renewed until ${new Date(nextDue).toLocaleDateString()}.`,
    };
  };

  const returnBorrowRecord = async (recordId: string): Promise<{ ok: boolean; message: string }> => {
    const target = borrowRecords.find((r) => r.id === recordId);
    if (!target) return { ok: false, message: 'Loan record not found.' };
    const returnDate = new Date().toISOString();
    setBorrowRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, status: 'returned', returnDate } : r))
    );
    setBooks((prev) =>
      prev.map((b) =>
        b.id === target.bookId
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1), isAvailable: true }
          : b
      )
    );
    logAudit('Circulation Return Processed', target.bookTitle, 'success');
    if (databaseConnected) {
      await updateBorrowRecordApi(recordId, { status: 'returned', returnDate });
    }
    return { ok: true, message: `Returned "${target.bookTitle}".` };
  };

  const findBookByQueryOrIsbn = (code: string) => {
    const normalized = code.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    return books.find((b) => {
      const isbnClean = (b.isbn || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      return (
        isbnClean === normalized ||
        b.id.toLowerCase() === code.trim().toLowerCase() ||
        b.title.toLowerCase().includes(code.trim().toLowerCase())
      );
    });
  };

  const findMemberByBarcodeOrEmail = (code: string) => {
    const clean = code.trim().toLowerCase();
    return members.find(
      (m) =>
        m.barcode.toLowerCase() === clean ||
        m.membershipId.toLowerCase() === clean ||
        m.email.toLowerCase() === clean
    );
  };

  return (
    <MobileAppContext.Provider
      value={{
        currentUser,
        isHydrating,
        apiUrl,
        serverReachable,
        databaseConnected,
        books,
        usersList,
        categories,
        authors,
        digitalResources,
        auditLogs,
        adminConfig,
        myLibrary,
        borrowRecords,
        members,
        bookmarks,
        loginWithEmail,
        quickDemoLogin,
        switchRole,
        logout,
        updateServerUrl,
        syncWithServer,
        addBook,
        updateBook,
        deleteBook,
        addUser,
        updateUserRole,
        toggleUserStatus,
        addCategory,
        toggleCategoryStatus,
        addAuthor,
        addDigitalResource,
        toggleResourceStatus,
        updateAdminConfig,
        logAudit,
        getLibraryItem,
        addToShelf,
        toggleFavorite,
        toggleDownloadBook,
        updateReadingProgress,
        addBookmark,
        removeBookmark,
        borrowBook,
        renewBorrowRecord,
        returnBorrowRecord,
        findBookByQueryOrIsbn,
        findMemberByBarcodeOrEmail,
      }}
    >
      {children}
    </MobileAppContext.Provider>
  );
};

export function useMobileApp() {
  const ctx = useContext(MobileAppContext);
  if (!ctx) throw new Error('useMobileApp must be used inside MobileAppProvider');
  return ctx;
}
