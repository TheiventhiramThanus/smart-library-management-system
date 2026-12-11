export type UserRole = 'guest' | 'student' | 'librarian' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar: string;
  role: UserRole;
  membershipId: string;
  memberType?: 'Student' | 'Faculty' | 'Staff' | 'Researcher' | 'Visitor' | 'Alumni' | 'Admin';
  department?: string;
  status?: 'active' | 'suspended' | 'expired' | 'blocked' | 'inactive' | 'pending';
  joinedDate: string;
  expiryDate?: string;
  isVerified: boolean;
  maxLoanLimit?: number;
  activeLoansCount?: number;
  overdueCount?: number;
  unpaidFines?: number;
  idCardNumber?: string;
  barcode?: string;
  rfidTag?: string;
  address?: string;
  city?: string;
  zipCode?: string;
  emergencyContact?: string;
  notes?: string;
  lastLogin?: string;
  preferences: ReadingPreferences;
}

export interface ReadingPreferences {
  favoriteGenres: string[];
  favoriteCategories?: string[];
  favoriteAuthors?: string[];
  readingSpeed: 'slow' | 'average' | 'fast';
  dailyGoalMinutes: number;
  monthlyBookGoal?: number;
  readingGoals?: string[];
  preferredLanguages: string[];
  preferredFormat: ('ebook' | 'physical' | 'audiobook' | 'pdf')[];
  notificationsEnabled: boolean;
  aiRecommendationsEnabled: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  pageNumber: number;
  content: string;
}

export type BookStatus = 'published' | 'draft' | 'archived';

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  coAuthors?: string[];
  authorBio?: string;
  isbn: string;
  isbn13?: string;
  callNumber?: string;
  deweyDecimal?: string;
  publisher: string;
  publishYear: number;
  publicationDate?: string;
  edition?: string;
  pages: number;
  language: string;
  languageCode?: string;
  category: string;
  subcategory?: string;
  subject?: string;
  tags: string[];
  readingLevel?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  coverUrl: string;
  previewImages?: string[];
  digitalFileUrl?: string;
  fileUrl?: string;
  samplePages?: string[];
  shortDescription?: string;
  description: string;
  rating: number;
  reviewCount: number;
  isAvailable: boolean;
  availableCopies: number;
  totalCopies: number;
  borrowedCount?: number;
  format: 'ebook' | 'physical' | 'audiobook' | 'pdf';
  availabilityType?: 'physical' | 'digital' | 'both';
  bindingType?: 'Hardcover' | 'Paperback' | 'Digital License' | 'Spiral';
  condition?: 'New' | 'Good' | 'Fair' | 'Archival';
  price?: number;
  status?: BookStatus;
  scheduledPublishDate?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  locationShelf?: string;
  shelfRack?: string;
  floor?: string;
  barcode?: string;
  rfidTag?: string;
  series?: string;
  volumeNumber?: number;
  tableOfContents?: { title: string; page: number }[];
  chapters?: Chapter[];
  excerpt?: string;
  seoTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  slug?: string;
  version?: number;
  lastModifiedBy?: string;
  lastModifiedByEmail?: string;
  lastModifiedAt?: string;
  versionHistory?: BookVersion[];
}

export interface BookVersion {
  id: string;
  versionNumber: number;
  timestamp: string;
  modifiedBy: string;
  modifiedByEmail?: string;
  changeSummary: string;
  snapshot: Partial<Book>;
}

export interface Bookmark {
  id: string;
  bookId: string;
  page: number;
  chapterTitle: string;
  createdAt: string;
  note?: string;
}

export interface Highlight {
  id: string;
  bookId: string;
  page: number;
  text: string;
  color: 'yellow' | 'green' | 'blue' | 'pink' | 'purple';
  note?: string;
  createdAt: string;
}

export interface ReadingProgress {
  bookId: string;
  currentPage: number;
  totalPages: number;
  percentage: number;
  timeSpentSeconds: number;
  lastReadAt: string;
  status: 'not_started' | 'reading' | 'completed' | 'on_hold';
  rating?: number;
  bookmarks: Bookmark[];
  highlights: Highlight[];
  speedWpm: number;
}

export type ShelfType = 'all' | 'reading' | 'want_to_read' | 'completed' | 'on_hold' | 'favorites' | 'custom';

export interface UserLibraryItem {
  bookId: string;
  shelf: 'reading' | 'want_to_read' | 'completed' | 'on_hold' | 'favorites' | 'custom';
  customShelfName?: string;
  customShelfId?: string;
  addedAt: string;
  progress: ReadingProgress;
  isFavorite: boolean;
  isDownloaded: boolean;
}

export interface ReadingTask {
  id: string;
  title: string;
  description: string;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  targetChapter?: string;
  startDate: string;
  dueDate: string;
  targetPages: number;
  completedPages: number;
  priority: 'low' | 'medium' | 'high';
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  isCompleted?: boolean;
  reminderEnabled: boolean;
  createdAt: string;
}

export interface ReadingGoal {
  id: string;
  title: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  metric: 'books' | 'pages' | 'minutes' | 'categories';
  targetValue: number;
  currentValue: number;
  deadline: string;
  streakDays: number;
  completed: boolean;
}

export interface UserStats {
  currentStreakDays: number;
  longestStreakDays: number;
  totalReadingMinutes: number;
  totalPagesRead: number;
  totalBooksRead: number;
  totalPoints: number;
  earnedBadgesCount: number;
  readingSpeedWpm: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName?: string;
  icon?: string;
  category: 'streak' | 'volume' | 'genre' | 'speed' | 'social';
  unlockedAt?: string;
  isEarned?: boolean;
  earnedDate?: string;
  progress: number;
  maxProgress: number;
  points: number;
}

export interface Review {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
  isHelpfulByMe?: boolean;
  isVerifiedBorrower: boolean;
  tags?: string[];
}

export interface AIRecommendation {
  book: Book;
  matchScore: number;
  reasonTag: string;
  explanation: string;
  matchedInterests: string[];
  basedOnBookTitle?: string;
}

export interface LibraryNotification {
  id: string;
  type: 'recommendation' | 'reading_reminder' | 'task_deadline' | 'goal_milestone' | 'new_arrival' | 'availability' | 'system';
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
  actionLabel?: string;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  bookAuthor?: string;
  bookBarcode?: string;
  bookCallNumber?: string;
  shelfLocation?: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  memberType?: string;
  membershipId?: string;
  transactionType?: 'issue' | 'return' | 'renewal' | 'lost';
  borrowDate: string;
  issueDate?: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue' | 'reserved' | 'lost' | 'renewed';
  fineAmount: number;
  calculatedFine?: number;
  fineStatus?: 'none' | 'unpaid' | 'paid' | 'waived';
  renewalCount: number;
  renewalsCount?: number;
  maxRenewals?: number;
  conditionOnReturn?: 'Good' | 'Damaged' | 'Pages Missing' | 'Water Damaged';
  processedBy?: string;
  isReservedByNextMember?: boolean;
  nextReservedMemberName?: string;
}

export interface LibrarianMember {
  id: string;
  membershipId: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  memberType: 'Student' | 'Faculty' | 'Staff' | 'Researcher' | 'Visitor' | 'Alumni' | 'Admin';
  department: string;
  status: 'active' | 'suspended' | 'expired' | 'blocked' | 'inactive' | 'pending';
  joinedDate: string;
  expiryDate: string;
  maxLoanLimit: number;
  activeLoansCount: number;
  overdueCount: number;
  unpaidFines: number;
  idCardNumber: string;
  barcode: string;
  rfidTag: string;
  address?: string;
  city?: string;
  zipCode?: string;
  emergencyContact?: string;
  notes?: string;
}

export interface LibrarianCirculationRecord {
  id: string;
  transactionType: 'issue' | 'return' | 'renewal' | 'lost';
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  bookBarcode: string;
  bookCallNumber: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberType: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue' | 'lost' | 'renewed';
  renewalsCount: number;
  maxRenewals: number;
  conditionOnReturn?: 'Good' | 'Damaged' | 'Pages Missing' | 'Water Damaged';
  calculatedFine: number;
  fineStatus?: 'none' | 'unpaid' | 'paid' | 'waived';
  processedBy: string;
  shelfLocation: string;
  isReservedByNextMember?: boolean;
  nextReservedMemberName?: string;
}

export interface LibrarianReservation {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  bookBarcode: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  memberType: string;
  reservationDate: string;
  expiryDate: string;
  queuePosition: number;
  status: 'waiting' | 'available_for_pickup' | 'picked_up' | 'cancelled' | 'expired';
  pickupShelfLocation?: string;
  notificationSent: boolean;
  pickupDeadline?: string;
}

export interface LibrarianFine {
  id: string;
  receiptNumber: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  bookId?: string;
  bookTitle?: string;
  bookBarcode?: string;
  reason: 'Overdue' | 'Damaged Book' | 'Lost Book' | 'Late Return Penalty' | 'Card Replacement';
  amount: number;
  daysOverdue?: number;
  status: 'unpaid' | 'paid' | 'partially_paid' | 'waived';
  paidAmount: number;
  paymentMethod?: 'Cash' | 'Card' | 'Online/UPI' | 'Library Wallet';
  paymentDate?: string;
  waivedReason?: string;
  waivedBy?: string;
  collectedBy?: string;
  createdAt: string;
}

export interface LibrarianStudyRoomBooking {
  id: string;
  roomOrDeskNumber: string;
  zone: 'Quiet Study Zone (Floor 2)' | 'Collaborative Hub (Floor 1)' | 'Research Carrel (Floor 3)' | 'Digital Media Lab (Floor 2)';
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: 'active' | 'upcoming' | 'completed' | 'cancelled';
  purpose: string;
  capacity: number;
  hasPowerOutlet: boolean;
  hasMonitor: boolean;
  checkedInAt?: string;
}

export interface LibrarianShelfLocation {
  id: string;
  floor: string;
  section: string;
  rackAisle: string;
  shelfNumber: string;
  callNumberRange: string;
  category: string;
  totalCapacity: number;
  currentOccupancy: number;
  status: 'Normal' | 'Near Full' | 'Under Maintenance';
}

export interface LibrarianOperationalAlert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  category: 'overdue' | 'stock' | 'verification' | 'damaged' | 'hold_expiring';
  actionLabel: string;
  timestamp: string;
  resolved: boolean;
}

export interface LibrarianActivityItem {
  id: string;
  type: 'issue' | 'return' | 'new_member' | 'reservation' | 'fine_collected' | 'digital_access';
  title: string;
  description: string;
  time: string;
  user: string;
  badge: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info';
  ipAddress: string;
}

export interface Subcategory {
  id: string;
  name: string;
  description?: string;
  bookCount?: number;
  slug?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  coverImage: string;
  shortDescription: string;
  description: string;
  bookCount: number;
  status?: 'active' | 'inactive';
  isActive?: boolean;
  displayOrder?: number;
  subcategories?: Subcategory[];
  featuredAuthors: string[];
  topics: string[];
  relatedCategories: string[];
  activeLearners?: number;
  avgRating?: number;
  newThisMonth?: number;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  nationality?: string;
  country?: string;
  affiliation?: string;
  genres: string[];
  categories: string[];
  notableWorks: string[];
  awards?: string[];
  rating: number;
  totalRatingsCount: number;
  followersCount: number;
  quote?: string;
  website?: string;
  born?: string;
  isActive?: boolean;
  totalBooks?: number;
  totalReads?: number;
  popularityScore?: number;
  mostPopularBook?: string;
  email?: string;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    scholar?: string;
  };
}

export type DigitalResourceType =
  | 'E-books'
  | 'PDFs'
  | 'Research papers'
  | 'Journals'
  | 'Articles'
  | 'Study materials'
  | 'Documents'
  | 'E-Books'
  | 'Research Papers'
  | 'Study Materials'
  | 'Educational Resources';

export type DigitalResourceAccessControl = 'Public' | 'Registered users' | 'Specific roles' | 'Restricted';

export type DigitalResourceStatus = 'published' | 'unpublished' | 'archived';

export interface DigitalResourceVersionEntry {
  version: string;
  uploadDate: string;
  changedBy: string;
  changeNote: string;
  fileName: string;
  fileSize: string;
  fileFormat: string;
}

export interface DigitalResource {
  id: string;
  title: string;
  author: string;
  authorAffiliation?: string;
  resourceType: DigitalResourceType;
  subject: string;
  category?: string;
  publishedDate: string;
  publishedYear: number;
  language: string;
  thumbnail: string;
  abstract: string;
  keyTakeaways?: string[];
  doi?: string;
  format: 'PDF' | 'EPUB' | 'HTML' | 'Interactive' | 'Dataset' | 'DOCX' | 'PPTX' | 'TXT' | 'MD' | 'ZIP' | string;
  pages?: number;
  readTimeMinutes?: number;
  downloadsCount: number;
  downloadCount?: number;
  viewCount?: number;
  citationsCount?: number;
  rating: number;
  isPeerReviewed?: boolean;
  bookIdLink?: string;
  
  // File Information
  fileSize?: string;
  fileSizeBytes?: number;
  fileFormat?: string;
  uploadDate?: string;
  version?: string;
  fileName?: string;
  fileUrl?: string;
  versionHistory?: DigitalResourceVersionEntry[];
  
  // Access Control & Status
  accessControl?: DigitalResourceAccessControl;
  allowedRoles?: UserRole[];
  restrictedPasscode?: string;
  restrictedNotes?: string;
  status?: DigitalResourceStatus;
  
  // Additional Tags & Department
  tags?: string[];
  department?: string;
  publisher?: string;
  rights?: string;
}

