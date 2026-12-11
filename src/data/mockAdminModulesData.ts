import { UserRole } from '../types';

export interface AdminReadingSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar: string;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  bookAuthor: string;
  format: 'ebook' | 'pdf' | 'physical';
  startDate: string;
  lastAccessed: string;
  completionPercentage: number;
  currentPage: number;
  totalPages: number;
  readingTimeMinutes: number;
  readingSpeedWpm: number;
  status: 'reading' | 'completed' | 'overdue' | 'on_hold' | 'access_revoked';
  completionDate?: string;
  dueDate: string;
  activeSession: boolean;
  notesCount: number;
  highlightsCount: number;
  bookmarksCount: number;
}

export interface AdminAiRecommendationBook {
  id: string;
  title: string;
  author: string;
  category: string;
  coverUrl: string;
  recommendedCount: number;
  clicksCount: number;
  acceptCount: number;
  rejectCount: number;
  conversionToReadCount: number;
  ctr: number;
  acceptanceRate: number;
  status: 'featured' | 'active' | 'promoted' | 'excluded';
  algorithmScore: number;
}

export interface AdminSystemChallenge {
  id: string;
  title: string;
  description: string;
  targetCategory: string;
  metric: 'pages' | 'books' | 'minutes';
  targetValue: number;
  rewardPoints: number;
  badgeName: string;
  startDate: string;
  endDate: string;
  participantsCount: number;
  completedCount: number;
  status: 'active' | 'scheduled' | 'ended';
  isRecommended: boolean;
}

export interface AdminNotificationLog {
  id: string;
  title: string;
  message: string;
  type: 'system' | 'new_book' | 'reading_reminder' | 'goal_reminder' | 'maintenance' | 'recommendation';
  targetAudience: 'all' | 'students' | 'faculty' | 'librarians' | 'selected';
  recipientsCount: number;
  deliveryChannels: ('in-app' | 'email' | 'push')[];
  scheduleType: 'now' | 'scheduled' | 'recurring';
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'scheduled';
  sentAt: string;
  readRate: number;
  deliveredCount: number;
  failedCount: number;
}

export interface AdminAuditRecord {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: 'login' | 'logout' | 'user_create' | 'user_delete' | 'book_create' | 'book_edit' | 'book_delete' | 'resource_upload' | 'role_change' | 'settings_change' | 'permission_change';
  module: 'Users' | 'Catalog' | 'Resources' | 'Circulation' | 'AI' | 'Settings' | 'Auth' | 'Roles' | 'Notifications';
  targetRecord: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  browser: string;
  status: 'success' | 'warning' | 'error';
  details: string;
  integrityHash: string;
}

export interface RolePermissionMatrix {
  roleId: string;
  roleName: string;
  description: string;
  userCount: number;
  isSystem: boolean;
  permissions: {
    [module: string]: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
      approve: boolean;
      export: boolean;
      manage: boolean;
    };
  };
}

export const MOCK_ADMIN_READING_SESSIONS: AdminReadingSession[] = [
  {
    id: 'RS-101',
    userId: 'user-1',
    userName: 'Elena Rostova',
    userEmail: 'elena.rostova@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Martin Kleppmann',
    format: 'ebook',
    startDate: '2026-07-10',
    lastAccessed: '2026-08-16 19:45',
    completionPercentage: 68,
    currentPage: 418,
    totalPages: 616,
    readingTimeMinutes: 540,
    readingSpeedWpm: 260,
    status: 'reading',
    dueDate: '2026-08-30',
    activeSession: true,
    notesCount: 14,
    highlightsCount: 28,
    bookmarksCount: 6
  },
  {
    id: 'RS-102',
    userId: 'user-2',
    userName: 'Marcus Thorne',
    userEmail: 'marcus.thorne@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-2',
    bookTitle: 'Structure and Interpretation of Computer Programs',
    bookCover: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Harold Abelson & Gerald Jay Sussman',
    format: 'pdf',
    startDate: '2026-06-01',
    lastAccessed: '2026-08-05 14:10',
    completionPercentage: 100,
    currentPage: 657,
    totalPages: 657,
    readingTimeMinutes: 920,
    readingSpeedWpm: 235,
    status: 'completed',
    completionDate: '2026-08-05',
    dueDate: '2026-08-01',
    activeSession: false,
    notesCount: 22,
    highlightsCount: 45,
    bookmarksCount: 12
  },
  {
    id: 'RS-103',
    userId: 'user-3',
    userName: 'Aria Chen',
    userEmail: 'aria.chen@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-3',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    bookCover: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Stuart Russell & Peter Norvig',
    format: 'ebook',
    startDate: '2026-07-01',
    lastAccessed: '2026-07-28 11:20',
    completionPercentage: 35,
    currentPage: 400,
    totalPages: 1152,
    readingTimeMinutes: 380,
    readingSpeedWpm: 280,
    status: 'overdue',
    dueDate: '2026-08-10',
    activeSession: false,
    notesCount: 5,
    highlightsCount: 12,
    bookmarksCount: 2
  },
  {
    id: 'RS-104',
    userId: 'user-4',
    userName: 'David Okafor',
    userEmail: 'david.okafor@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-4',
    bookTitle: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    bookCover: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Robert C. Martin',
    format: 'ebook',
    startDate: '2026-08-01',
    lastAccessed: '2026-08-17 08:30',
    completionPercentage: 82,
    currentPage: 380,
    totalPages: 464,
    readingTimeMinutes: 410,
    readingSpeedWpm: 310,
    status: 'reading',
    dueDate: '2026-08-28',
    activeSession: true,
    notesCount: 18,
    highlightsCount: 34,
    bookmarksCount: 8
  },
  {
    id: 'RS-105',
    userId: 'user-5',
    userName: 'Sophia Laurent',
    userEmail: 'sophia.laurent@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-5',
    bookTitle: 'Deep Learning',
    bookCover: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Ian Goodfellow, Yoshua Bengio & Aaron Courville',
    format: 'pdf',
    startDate: '2026-07-20',
    lastAccessed: '2026-08-15 16:00',
    completionPercentage: 45,
    currentPage: 360,
    totalPages: 800,
    readingTimeMinutes: 490,
    readingSpeedWpm: 215,
    status: 'reading',
    dueDate: '2026-08-25',
    activeSession: true,
    notesCount: 31,
    highlightsCount: 60,
    bookmarksCount: 9
  },
  {
    id: 'RS-106',
    userId: 'user-6',
    userName: 'Kaito Tanaka',
    userEmail: 'kaito.tanaka@university.edu',
    userAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
    bookId: 'book-6',
    bookTitle: 'Introduction to Algorithms',
    bookCover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
    bookAuthor: 'Cormen, Leiserson, Rivest, Stein',
    format: 'physical',
    startDate: '2026-05-15',
    lastAccessed: '2026-06-30 18:00',
    completionPercentage: 100,
    currentPage: 1312,
    totalPages: 1312,
    readingTimeMinutes: 1850,
    readingSpeedWpm: 240,
    status: 'completed',
    completionDate: '2026-06-30',
    dueDate: '2026-07-01',
    activeSession: false,
    notesCount: 52,
    highlightsCount: 90,
    bookmarksCount: 24
  }
];

export const MOCK_AI_RECOMMENDED_BOOKS: AdminAiRecommendationBook[] = [
  {
    id: 'ai-1',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Computer Science',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    recommendedCount: 4210,
    clicksCount: 1684,
    acceptCount: 1347,
    rejectCount: 337,
    conversionToReadCount: 940,
    ctr: 40.0,
    acceptanceRate: 80.0,
    status: 'featured',
    algorithmScore: 98.4
  },
  {
    id: 'ai-2',
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell & Peter Norvig',
    category: 'Artificial Intelligence',
    coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=400&q=80',
    recommendedCount: 3890,
    clicksCount: 1478,
    acceptCount: 1120,
    rejectCount: 358,
    conversionToReadCount: 780,
    ctr: 38.0,
    acceptanceRate: 75.8,
    status: 'promoted',
    algorithmScore: 95.2
  },
  {
    id: 'ai-3',
    title: 'Deep Learning',
    author: 'Ian Goodfellow & Yoshua Bengio',
    category: 'Data Science',
    coverUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80',
    recommendedCount: 3120,
    clicksCount: 1060,
    acceptCount: 795,
    rejectCount: 265,
    conversionToReadCount: 520,
    ctr: 34.0,
    acceptanceRate: 75.0,
    status: 'active',
    algorithmScore: 91.8
  },
  {
    id: 'ai-4',
    title: 'Quantum Computation and Quantum Information',
    author: 'Michael A. Nielsen & Isaac L. Chuang',
    category: 'Physics',
    coverUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=400&q=80',
    recommendedCount: 2450,
    clicksCount: 710,
    acceptCount: 461,
    rejectCount: 249,
    conversionToReadCount: 310,
    ctr: 29.0,
    acceptanceRate: 64.9,
    status: 'active',
    algorithmScore: 88.5
  },
  {
    id: 'ai-5',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=400&q=80',
    recommendedCount: 4900,
    clicksCount: 2156,
    acceptCount: 1724,
    rejectCount: 432,
    conversionToReadCount: 1380,
    ctr: 44.0,
    acceptanceRate: 80.0,
    status: 'featured',
    algorithmScore: 99.1
  }
];

export const MOCK_SYSTEM_CHALLENGES: AdminSystemChallenge[] = [
  {
    id: 'chal-1',
    title: 'Spring Academic STEM Marathon',
    description: 'Read at least 1,500 pages in Computer Science or Mathematics to earn the Master Scholar badge.',
    targetCategory: 'Computer Science',
    metric: 'pages',
    targetValue: 1500,
    rewardPoints: 500,
    badgeName: 'STEM Grandmaster',
    startDate: '2026-08-01',
    endDate: '2026-09-30',
    participantsCount: 342,
    completedCount: 88,
    status: 'active',
    isRecommended: true
  },
  {
    id: 'chal-2',
    title: 'Quantum & AI Deep Research Sprint',
    description: 'Complete 3 peer-reviewed research papers or monographs in cutting-edge neural computing.',
    targetCategory: 'Artificial Intelligence',
    metric: 'books',
    targetValue: 3,
    rewardPoints: 400,
    badgeName: 'Neural Trailblazer',
    startDate: '2026-08-10',
    endDate: '2026-09-15',
    participantsCount: 215,
    completedCount: 46,
    status: 'active',
    isRecommended: true
  },
  {
    id: 'chal-3',
    title: 'Faculty 100-Hour Focus Challenge',
    description: 'Log 6,000 minutes of active e-reader or physical study time across the academic term.',
    targetCategory: 'All Categories',
    metric: 'minutes',
    targetValue: 6000,
    rewardPoints: 750,
    badgeName: 'Centurion Reader',
    startDate: '2026-07-01',
    endDate: '2026-08-31',
    participantsCount: 520,
    completedCount: 210,
    status: 'active',
    isRecommended: false
  }
];

export const MOCK_NOTIFICATION_LOGS: AdminNotificationLog[] = [
  {
    id: 'NOTIF-LOG-01',
    title: 'Fall Semester Digital Library Orientation',
    message: 'Welcome all scholars! New AI-powered search and 5,000+ new digital monographs are now live.',
    type: 'system',
    targetAudience: 'all',
    recipientsCount: 1420,
    deliveryChannels: ['in-app', 'email', 'push'],
    scheduleType: 'now',
    status: 'delivered',
    sentAt: '2026-08-16 09:00',
    readRate: 84.5,
    deliveredCount: 1412,
    failedCount: 8
  },
  {
    id: 'NOTIF-LOG-02',
    title: 'New Arrival: Introduction to Modern Robotics (2026 Edition)',
    message: 'Prof. Kevin Lynch’s revised monograph is now available for digital borrowing and instant reading.',
    type: 'new_book',
    targetAudience: 'students',
    recipientsCount: 680,
    deliveryChannels: ['in-app', 'email'],
    scheduleType: 'now',
    status: 'delivered',
    sentAt: '2026-08-15 14:30',
    readRate: 72.1,
    deliveredCount: 678,
    failedCount: 2
  },
  {
    id: 'NOTIF-LOG-03',
    title: 'Reading Habit Reminder: 3 Days Remaining in STEM Sprint',
    message: 'You are only 120 pages away from earning the STEM Grandmaster badge. Keep your reading streak alive!',
    type: 'reading_reminder',
    targetAudience: 'selected',
    recipientsCount: 154,
    deliveryChannels: ['in-app', 'push'],
    scheduleType: 'now',
    status: 'read',
    sentAt: '2026-08-14 18:00',
    readRate: 91.2,
    deliveredCount: 154,
    failedCount: 0
  },
  {
    id: 'NOTIF-LOG-04',
    title: 'Scheduled System Maintenance Notice (2:00 AM UTC)',
    message: 'Catalog database re-indexing will take place on Sunday. E-readers will remain active offline.',
    type: 'maintenance',
    targetAudience: 'all',
    recipientsCount: 1500,
    deliveryChannels: ['in-app'],
    scheduleType: 'scheduled',
    status: 'scheduled',
    sentAt: '2026-08-18 02:00',
    readRate: 0,
    deliveredCount: 0,
    failedCount: 0
  }
];

export const MOCK_AUDIT_TRAIL: AdminAuditRecord[] = [
  {
    id: 'AUD-9021',
    actorId: 'usr-adm-01',
    actorName: 'Dr. Sarah Jenkins',
    actorEmail: 'admin@university.edu',
    actorRole: 'admin',
    action: 'book_create',
    module: 'Catalog',
    targetRecord: 'Designing Data-Intensive Applications',
    timestamp: '2026-08-17 08:14:22',
    ipAddress: '192.168.1.104',
    device: 'Apple MacBook Pro M3',
    browser: 'Chrome 128.0 (macOS)',
    status: 'success',
    details: 'Created catalog entry with ISBN 978-1491903071, 6 physical copies assigned to East Wing.',
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  },
  {
    id: 'AUD-9020',
    actorId: 'usr-lib-02',
    actorName: 'Marcus Vance',
    actorEmail: 'marcus.vance@university.edu',
    actorRole: 'librarian',
    action: 'resource_upload',
    module: 'Resources',
    targetRecord: 'Quantum Computing Foundations v2.1.pdf',
    timestamp: '2026-08-17 07:45:10',
    ipAddress: '192.168.1.120',
    device: 'Dell XPS 15',
    browser: 'Firefox 129.0 (Windows 11)',
    status: 'success',
    details: 'Ingested peer-reviewed research PDF (14.2 MB) into open academic repository with DOI 10.1016/j.qc.2026.04.',
    integrityHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4'
  },
  {
    id: 'AUD-9019',
    actorId: 'usr-adm-01',
    actorName: 'Dr. Sarah Jenkins',
    actorEmail: 'admin@university.edu',
    actorRole: 'admin',
    action: 'role_change',
    module: 'Roles',
    targetRecord: 'Elena Rostova (ID: user-1)',
    timestamp: '2026-08-16 21:10:04',
    ipAddress: '192.168.1.104',
    device: 'Apple MacBook Pro M3',
    browser: 'Chrome 128.0 (macOS)',
    status: 'success',
    details: 'Elevated role privileges from Student to Librarian Content Manager.',
    integrityHash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'
  },
  {
    id: 'AUD-9018',
    actorId: 'usr-sec-01',
    actorName: 'Automated Security Daemon',
    actorEmail: 'security-daemon@university.edu',
    actorRole: 'admin',
    action: 'settings_change',
    module: 'Settings',
    targetRecord: 'Firewall Policy & 2FA Enforcement',
    timestamp: '2026-08-16 18:00:00',
    ipAddress: '127.0.0.1',
    device: 'Linux Enterprise Server',
    browser: 'CLI Agent Daemon v4.2',
    status: 'success',
    details: 'Enforced institutional 2FA requirement for all Librarian and Admin accounts.',
    integrityHash: '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d'
  },
  {
    id: 'AUD-9017',
    actorId: 'usr-stu-99',
    actorName: 'Unauthorized IP Attempt',
    actorEmail: 'unknown@external-subnet.net',
    actorRole: 'guest',
    action: 'login',
    module: 'Auth',
    targetRecord: 'Admin Portal Login',
    timestamp: '2026-08-16 12:34:11',
    ipAddress: '45.132.89.21',
    device: 'Unknown Client',
    browser: 'Python Requests v2.31',
    status: 'warning',
    details: 'Brute-force login anomaly intercepted by rate-limiter. IP temporarily blacklisted for 60 minutes.',
    integrityHash: '2c624232cdd221771294dfbb310aca000a0df6ac9b66b0d199bf41e4189adac3'
  }
];

export const MOCK_ROLE_PERMISSIONS: RolePermissionMatrix[] = [
  {
    roleId: 'role-super-admin',
    roleName: 'Super Admin',
    description: 'Unrestricted master governance across all library subsystems, database backups, and security policies.',
    userCount: 2,
    isSystem: true,
    permissions: {
      Users: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Books: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Authors: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Categories: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Digital Resources': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Reading Management': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'AI Recommendations': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Tasks & Goals': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Reports: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Analytics: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Notifications: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Settings: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true }
    }
  },
  {
    roleId: 'role-admin',
    roleName: 'Administrator',
    description: 'Institutional library administrator with user management, catalog supervision, and reporting access.',
    userCount: 5,
    isSystem: true,
    permissions: {
      Users: { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      Books: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Authors: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Categories: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Digital Resources': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Reading Management': { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      'AI Recommendations': { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      'Tasks & Goals': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Reports: { view: true, create: true, edit: true, delete: false, approve: false, export: true, manage: true },
      Analytics: { view: true, create: false, edit: false, delete: false, approve: false, export: true, manage: false },
      Notifications: { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      Settings: { view: true, create: false, edit: true, delete: false, approve: false, export: true, manage: false }
    }
  },
  {
    roleId: 'role-librarian',
    roleName: 'Librarian',
    description: 'Circulation desk and cataloging authority. Can approve loans, manage inventory, and guide scholars.',
    userCount: 12,
    isSystem: true,
    permissions: {
      Users: { view: true, create: true, edit: false, delete: false, approve: true, export: true, manage: false },
      Books: { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      Authors: { view: true, create: true, edit: true, delete: false, approve: false, export: true, manage: false },
      Categories: { view: true, create: true, edit: true, delete: false, approve: false, export: false, manage: false },
      'Digital Resources': { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      'Reading Management': { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      'AI Recommendations': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'Tasks & Goals': { view: true, create: true, edit: true, delete: false, approve: false, export: false, manage: false },
      Reports: { view: true, create: true, edit: false, delete: false, approve: false, export: true, manage: false },
      Analytics: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Notifications: { view: true, create: true, edit: false, delete: false, approve: false, export: false, manage: false },
      Settings: { view: false, create: false, edit: false, delete: false, approve: false, export: false, manage: false }
    }
  },
  {
    roleId: 'role-content-manager',
    roleName: 'Content Manager',
    description: 'Curator focused on digital repository assets, author monographs, syllabus reading lists, and taxonomy.',
    userCount: 8,
    isSystem: false,
    permissions: {
      Users: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Books: { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      Authors: { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      Categories: { view: true, create: true, edit: true, delete: false, approve: true, export: true, manage: true },
      'Digital Resources': { view: true, create: true, edit: true, delete: true, approve: true, export: true, manage: true },
      'Reading Management': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'AI Recommendations': { view: true, create: false, edit: true, delete: false, approve: true, export: false, manage: true },
      'Tasks & Goals': { view: true, create: true, edit: true, delete: false, approve: false, export: false, manage: false },
      Reports: { view: true, create: true, edit: false, delete: false, approve: false, export: true, manage: false },
      Analytics: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Notifications: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Settings: { view: false, create: false, edit: false, delete: false, approve: false, export: false, manage: false }
    }
  },
  {
    roleId: 'role-moderator',
    roleName: 'Moderator',
    description: 'Reviews scholar annotations, comments, community discussions, and flags inappropriate content.',
    userCount: 6,
    isSystem: false,
    permissions: {
      Users: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Books: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Authors: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Categories: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'Digital Resources': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'Reading Management': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'AI Recommendations': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      'Tasks & Goals': { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Reports: { view: false, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Analytics: { view: false, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Notifications: { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false },
      Settings: { view: false, create: false, edit: false, delete: false, approve: false, export: false, manage: false }
    }
  }
];

export const MOCK_SYSTEM_SETTINGS = {
  general: {
    libraryName: 'Smart Campus & Research Library',
    logoUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=200&q=80',
    faviconUrl: '/favicon.ico',
    contactEmail: 'library-helpdesk@university.edu',
    contactPhone: '+1 (555) 839-2000',
    physicalAddress: 'University Hall 400, Central Quadrangle, Cambridge, MA 02138',
    timeZone: 'America/New_York (UTC-05:00)',
    currency: 'USD ($)'
  },
  appearance: {
    primaryTheme: 'Editorial Monochrome Light',
    colorPalette: 'High-Contrast Slate / Academic Black',
    darkModeEnabled: false,
    fontFamily: 'Inter / Playfair Display Pairing',
    homepageLayout: 'Adaptive Bento with Featured Monograph Carousel',
    compactView: false
  },
  libraryRules: {
    maxConcurrentBooks: 5,
    maxLoanDurationDays: 14,
    maxRenewalsAllowed: 3,
    dailyOverdueFine: 0.50,
    allowGuestBrowsing: true,
    requireApprovalForRareManuscripts: true,
    digitalResourceOpenAccess: true
  },
  aiSettings: {
    enableRecommendations: true,
    recommendationFrequency: 'Real-time On Navigation',
    semanticSimilarityWeight: 75,
    scholarRatingBias: 25,
    enableDiscoveryExploration: true,
    collectExplicitFeedback: true,
    modelEngine: 'Gemini 2.5 Pro Neural Semantic Index'
  },
  notifications: {
    emailDelivery: true,
    pushNotifications: true,
    inAppBadges: true,
    overdueAutomaticAlerts: true,
    campaignAnnouncements: true,
    dailyDigestHour: '08:00 AM'
  },
  security: {
    minPasswordLength: 10,
    requireSpecialCharacter: true,
    requireNumber: true,
    sessionTimeoutMinutes: 60,
    enforce2FA: true,
    maxFailedLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    ipWhitelist: ['192.168.1.0/24', '10.0.0.0/16']
  },
  backup: {
    lastBackupDate: '2026-08-16 23:00:00',
    backupFrequency: 'Daily Automated Snapshot (02:00 AM)',
    backupStorage: 'Encrypted Cloud Storage Tier (Geo-Redundant)',
    totalSnapshots: 48,
    backupSizeMb: 1240
  }
};
