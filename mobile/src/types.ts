export type UserRole = 'guest' | 'student' | 'librarian' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  membershipId: string;
  department: string;
  avatar: string;
  barcode?: string;
  idCardNumber?: string;
  status?: 'active' | 'suspended';
  joinedDate?: string;
  dailyGoalMinutes: number;
}

export interface Chapter {
  id: string;
  title: string;
  pageNumber: number;
  content: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  coverUrl: string;
  description: string;
  pages: number;
  rating: number;
  reviewCount: number;
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
  format: 'ebook' | 'physical' | 'audiobook' | 'pdf';
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  locationShelf?: string;
  publisher?: string;
  publishYear?: number;
  tags: string[];
  isFeatured?: boolean;
  isTrending?: boolean;
  chapters?: Chapter[];
  excerpt?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  shortDescription: string;
  bookCount: number;
  isActive: boolean;
  avgRating: number;
}

export interface AuthorItem {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  totalBooks: number;
  rating: number;
  isActive: boolean;
}

export interface DigitalResourceItem {
  id: string;
  title: string;
  category: string;
  fileFormat: string;
  fileSize: string;
  status: 'published' | 'draft' | 'archived';
  viewsCount: number;
  downloadsCount: number;
}

export interface AuditLogItem {
  id: string;
  event: string;
  target: string;
  actor: string;
  time: string;
  status: 'success' | 'warning' | 'info';
}

export interface AdminSystemConfig {
  aiSimilarityWeight: number;
  aiRatingBias: number;
  maxLoanDays: number;
  dailyFineAmount: number;
  enableSemanticReranking: boolean;
  autoApproveReservations: boolean;
}

export interface Bookmark {
  id: string;
  bookId: string;
  chapterIndex: number;
  chapterTitle: string;
  createdAt: string;
  note?: string;
}

export interface UserLibraryItem {
  bookId: string;
  shelf: 'reading' | 'want_to_read' | 'completed' | 'favorites';
  addedAt: string;
  isFavorite: boolean;
  isDownloaded: boolean;
  progressPercent: number;
  lastChapterIndex: number;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookCover?: string;
  userId: string;
  userName: string;
  userEmail: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue' | 'renewed';
  renewalCount: number;
  fineAmount: number;
  finePaid?: boolean;
}

export interface LibraryMember {
  id: string;
  membershipId: string;
  name: string;
  email: string;
  department: string;
  memberType: 'Student' | 'Faculty' | 'Staff';
  barcode: string;
  activeLoansCount: number;
  maxLoanLimit: number;
  status: 'active' | 'suspended';
}
