import { ReadingTask, ReadingGoal, Achievement, Review, LibraryNotification, BorrowRecord, ActivityLog, UserLibraryItem } from '../types';

export const INITIAL_USER_LIBRARY: UserLibraryItem[] = [
  {
    bookId: 'book-1',
    shelf: 'reading',
    addedAt: '2024-03-01',
    isFavorite: true,
    isDownloaded: true,
    progress: {
      bookId: 'book-1',
      currentPage: 142,
      totalPages: 616,
      percentage: 23,
      timeSpentSeconds: 14200,
      lastReadAt: '2024-03-14T10:30:00Z',
      status: 'reading',
      speedWpm: 240,
      bookmarks: [
        {
          id: 'bm-1',
          bookId: 'book-1',
          page: 35,
          chapterTitle: 'Chapter 2: Data Models',
          createdAt: '2024-03-04',
          note: 'Key summary of document vs relational tradeoffs'
        },
        {
          id: 'bm-2',
          bookId: 'book-1',
          page: 72,
          chapterTitle: 'Chapter 3: Storage and Retrieval',
          createdAt: '2024-03-10',
          note: 'LSM Trees vs B-Trees comparison'
        }
      ],
      highlights: [
        {
          id: 'hl-1',
          bookId: 'book-1',
          page: 1,
          text: 'Reliability: The system should continue to work correctly even in the face of adversity.',
          color: 'yellow',
          createdAt: '2024-03-02',
          note: 'Core tenant for our distributed cluster'
        },
        {
          id: 'hl-2',
          bookId: 'book-1',
          page: 35,
          text: 'Data models are perhaps the most important part of developing software.',
          color: 'green',
          createdAt: '2024-03-06'
        }
      ]
    }
  },
  {
    bookId: 'book-7',
    shelf: 'reading',
    addedAt: '2024-02-20',
    isFavorite: true,
    isDownloaded: true,
    progress: {
      bookId: 'book-7',
      currentPage: 198,
      totalPages: 320,
      percentage: 62,
      timeSpentSeconds: 18500,
      lastReadAt: '2024-03-13T18:15:00Z',
      status: 'reading',
      speedWpm: 275,
      bookmarks: [
        {
          id: 'bm-3',
          bookId: 'book-7',
          page: 120,
          chapterTitle: 'The 4 Laws of Behavior Change',
          createdAt: '2024-03-01'
        }
      ],
      highlights: [
        {
          id: 'hl-3',
          bookId: 'book-7',
          page: 1,
          text: 'If you can get 1 percent better each day for one year, you will end up thirty-seven times better.',
          color: 'pink',
          createdAt: '2024-02-22'
        }
      ]
    }
  },
  {
    bookId: 'book-2',
    shelf: 'completed',
    addedAt: '2024-01-10',
    isFavorite: false,
    isDownloaded: false,
    progress: {
      bookId: 'book-2',
      currentPage: 464,
      totalPages: 464,
      percentage: 100,
      timeSpentSeconds: 32400,
      lastReadAt: '2024-02-15T14:00:00Z',
      status: 'completed',
      rating: 5,
      speedWpm: 260,
      bookmarks: [],
      highlights: []
    }
  },
  {
    bookId: 'book-11',
    shelf: 'want_to_read',
    addedAt: '2024-03-05',
    isFavorite: false,
    isDownloaded: false,
    progress: {
      bookId: 'book-11',
      currentPage: 0,
      totalPages: 368,
      percentage: 0,
      timeSpentSeconds: 0,
      lastReadAt: '',
      status: 'not_started',
      speedWpm: 0,
      bookmarks: [],
      highlights: []
    }
  }
];

export const INITIAL_TASKS: ReadingTask[] = [
  {
    id: 'task-1',
    title: 'Finish Storage Engines Chapter (Designing Data-Intensive)',
    description: 'Read pages 72 to 119 covering SSTables, LSM-trees, and B-Tree indexing algorithms.',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    startDate: '2024-03-10',
    dueDate: '2024-03-20',
    targetPages: 48,
    completedPages: 36,
    priority: 'high',
    status: 'in_progress',
    reminderEnabled: true,
    createdAt: '2024-03-10'
  },
  {
    id: 'task-2',
    title: 'Complete Identity-Based Habits Review',
    description: 'Summarize Chapter 2 notes and apply habit scorecard exercise.',
    bookId: 'book-7',
    bookTitle: 'Atomic Habits',
    bookCover: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=400&q=80',
    startDate: '2024-03-12',
    dueDate: '2024-03-16',
    targetPages: 30,
    completedPages: 30,
    priority: 'medium',
    status: 'completed',
    reminderEnabled: false,
    createdAt: '2024-03-12'
  },
  {
    id: 'task-3',
    title: 'Start Design of Everyday Things - Usability Heuristics',
    description: 'Read introduction on affordances, signifiers, mapping, and feedback.',
    bookId: 'book-11',
    bookTitle: 'The Design of Everyday Things',
    bookCover: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=400&q=80',
    startDate: '2024-03-18',
    dueDate: '2024-03-25',
    targetPages: 50,
    completedPages: 0,
    priority: 'low',
    status: 'not_started',
    reminderEnabled: true,
    createdAt: '2024-03-14'
  }
];

export const INITIAL_GOALS: ReadingGoal[] = [
  {
    id: 'goal-1',
    title: 'Daily Reading Commitment',
    period: 'daily',
    metric: 'minutes',
    targetValue: 30,
    currentValue: 35,
    deadline: 'Today',
    streakDays: 14,
    completed: true
  },
  {
    id: 'goal-2',
    title: 'Weekly Page Count Sprint',
    period: 'weekly',
    metric: 'pages',
    targetValue: 150,
    currentValue: 118,
    deadline: 'Sunday',
    streakDays: 4,
    completed: false
  },
  {
    id: 'goal-3',
    title: 'Monthly Book Mastery',
    period: 'monthly',
    metric: 'books',
    targetValue: 3,
    currentValue: 2,
    deadline: 'End of Month',
    streakDays: 2,
    completed: false
  },
  {
    id: 'goal-4',
    title: 'Yearly Knowledge Explorer (2024)',
    period: 'yearly',
    metric: 'books',
    targetValue: 24,
    currentValue: 8,
    deadline: 'Dec 31, 2024',
    streakDays: 74,
    completed: false
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-1',
    title: 'Ignition Streak',
    description: 'Maintain a continuous daily reading habit for 7 straight days',
    iconName: 'Flame',
    category: 'streak',
    unlockedAt: '2024-03-07',
    progress: 14,
    maxProgress: 7,
    points: 100
  },
  {
    id: 'ach-2',
    title: 'Page Centurion',
    description: 'Read over 1,000 pages within the digital library catalog',
    iconName: 'BookOpen',
    category: 'volume',
    unlockedAt: '2024-02-28',
    progress: 1420,
    maxProgress: 1000,
    points: 250
  },
  {
    id: 'ach-3',
    title: 'Polymath Reader',
    description: 'Read books across 5 distinct academic and literary disciplines',
    iconName: 'Compass',
    category: 'genre',
    unlockedAt: '2024-03-01',
    progress: 5,
    maxProgress: 5,
    points: 200
  },
  {
    id: 'ach-4',
    title: 'Speed Scholar',
    description: 'Achieve a sustained reading velocity of 250+ Words Per Minute',
    iconName: 'Zap',
    category: 'speed',
    unlockedAt: '2024-03-10',
    progress: 275,
    maxProgress: 250,
    points: 150
  },
  {
    id: 'ach-5',
    title: 'Knowledge Annotator',
    description: 'Create 25 smart highlights and contextual research notes',
    iconName: 'Highlighter',
    category: 'social',
    unlockedAt: undefined,
    progress: 18,
    maxProgress: 25,
    points: 180
  },
  {
    id: 'ach-6',
    title: 'Library Grandmaster',
    description: 'Complete 20 full digital book volumes with reviews',
    iconName: 'Award',
    category: 'volume',
    unlockedAt: undefined,
    progress: 8,
    maxProgress: 20,
    points: 500
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    bookId: 'book-1',
    userId: 'user-stu-2',
    userName: 'Samantha Lee',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    userRole: 'CS Graduate Researcher',
    rating: 5,
    title: 'The bible of backend and distributed systems',
    comment: 'Martin Kleppmann presents difficult distributed systems trade-offs with unmatched clarity. The breakdown of consensus algorithms, replication logs, and event streams is the best in computer science literature.',
    createdAt: '2024-03-01',
    helpfulCount: 42,
    isVerifiedBorrower: true,
    tags: ['Must Read', 'Architecture', 'In-Depth']
  },
  {
    id: 'rev-2',
    bookId: 'book-1',
    userId: 'user-stu-3',
    userName: 'Devin Thorne',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    userRole: 'Senior Software Engineer',
    rating: 5,
    title: 'Fundamental for high-scale microservices',
    comment: 'Essential reading before you choose between PostgreSQL, Kafka, Cassandra, or Elasticsearch. Helped me ace my system design interviews.',
    createdAt: '2024-02-18',
    helpfulCount: 29,
    isVerifiedBorrower: true,
    tags: ['Practical', 'Scalability']
  },
  {
    id: 'rev-3',
    bookId: 'book-7',
    userId: 'user-stu-4',
    userName: 'Chloe Rodriguez',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    userRole: 'Psychology Honors Student',
    rating: 5,
    title: 'Life-changing behavioral framework',
    comment: 'The concept of identity-based habits and environment design transformed how I study for exams and manage my semester schedule. The digital reader highlights here are pure gold.',
    createdAt: '2024-03-08',
    helpfulCount: 56,
    isVerifiedBorrower: true,
    tags: ['Life Changing', 'Productivity']
  }
];

export const INITIAL_NOTIFICATIONS: LibraryNotification[] = [
  {
    id: 'notif-1',
    type: 'recommendation',
    title: 'New AI Book Recommendation',
    message: 'Based on your interest in Distributed Systems and Clean Code, we recommend "The Pragmatic Programmer".',
    date: '10 minutes ago',
    read: false,
    link: '/book/book-3',
    actionLabel: 'View Book'
  },
  {
    id: 'notif-2',
    type: 'task_deadline',
    title: 'Reading Task Due Soon',
    message: 'Your task "Finish Storage Engines Chapter" is due in 4 days.',
    date: '2 hours ago',
    read: false,
    link: '/tasks-goals',
    actionLabel: 'Check Task'
  },
  {
    id: 'notif-3',
    type: 'goal_milestone',
    title: '14-Day Reading Streak Achieved!',
    message: 'You have read consistently every day for two straight weeks! Keep up the momentum.',
    date: '1 day ago',
    read: true,
    link: '/analytics',
    actionLabel: 'View Streak'
  },
  {
    id: 'notif-4',
    type: 'new_arrival',
    title: 'New Physical Copies Available',
    message: '3 new copies of "Astrophysics for People in a Hurry" have arrived at Central Science Library.',
    date: '2 days ago',
    read: true,
    link: '/book/book-16',
    actionLabel: 'Reserve Copy'
  }
];

export const INITIAL_BORROW_RECORDS: BorrowRecord[] = [
  {
    id: 'bor-101',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookAuthor: 'Martin Kleppmann',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=200&q=80',
    bookBarcode: 'BC-9781449373',
    bookCallNumber: 'QA76.9.D3 K54 2022',
    shelfLocation: 'CS-Tier-04B',
    userId: 'user-student',
    userName: 'Alex Morgan',
    userEmail: 'alex.morgan@university.edu',
    userPhone: '+1 (555) 234-8901',
    memberType: 'Student',
    membershipId: 'LIB-STU-2024-8841',
    transactionType: 'issue',
    borrowDate: '2024-03-01',
    issueDate: '2024-03-01',
    dueDate: '2024-03-29',
    status: 'active',
    fineAmount: 0,
    calculatedFine: 0,
    fineStatus: 'none',
    renewalCount: 1,
    renewalsCount: 1,
    maxRenewals: 3,
    conditionOnReturn: 'Good',
    processedBy: 'Elena Vance (Desk 04)'
  },
  {
    id: 'bor-102',
    bookId: 'book-5',
    bookTitle: 'Practical Malware Analysis',
    bookAuthor: 'Michael Sikorski & Andrew Honig',
    bookCover: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=200&q=80',
    bookBarcode: 'BC-9781593272',
    bookCallNumber: 'QA76.76.M3 S55 2022',
    shelfLocation: 'SEC-Vault-03',
    userId: 'user-stu-2',
    userName: 'Liam Zhao',
    userEmail: 'liam.zhao@student.edu',
    userPhone: '+1 (555) 345-6789',
    memberType: 'Student',
    membershipId: 'LIB-STU-2024-9102',
    transactionType: 'issue',
    borrowDate: '2024-02-10',
    issueDate: '2024-02-10',
    dueDate: '2024-03-10',
    status: 'overdue',
    fineAmount: 4.50,
    calculatedFine: 4.50,
    fineStatus: 'unpaid',
    renewalCount: 0,
    renewalsCount: 0,
    maxRenewals: 3,
    processedBy: 'Elena Vance (Desk 04)'
  },
  {
    id: 'bor-103',
    bookId: 'book-15',
    bookTitle: 'Dune (Deluxe Edition)',
    bookAuthor: 'Frank Herbert',
    bookCover: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80',
    bookBarcode: 'BC-9780441172',
    bookCallNumber: 'PS3558.E63 D8 2022',
    shelfLocation: 'SCI-FI-08A',
    userId: 'user-stu-3',
    userName: 'Emma Watson',
    userEmail: 'e.watson@student.edu',
    userPhone: '+1 (555) 567-8901',
    memberType: 'Student',
    membershipId: 'LIB-STU-2024-4412',
    transactionType: 'return',
    borrowDate: '2024-02-15',
    issueDate: '2024-02-15',
    dueDate: '2024-03-05',
    returnDate: '2024-03-04',
    status: 'returned',
    fineAmount: 0,
    calculatedFine: 0,
    fineStatus: 'none',
    renewalCount: 0,
    renewalsCount: 0,
    maxRenewals: 3,
    conditionOnReturn: 'Good',
    processedBy: 'Elena Vance (Desk 04)'
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'act-1',
    userId: 'user-admin',
    userName: 'Dr. Marcus Vance',
    userRole: 'admin',
    action: 'Book Catalog Updated',
    details: 'Added 4 digital editions to Computer Science & AI repository.',
    timestamp: '2024-03-14 09:42 AM',
    status: 'success',
    ipAddress: '192.168.1.42'
  },
  {
    id: 'act-2',
    userId: 'user-librarian',
    userName: 'Elena Vance',
    userRole: 'librarian',
    action: 'Overdue Notice Sent',
    details: 'Triggered automated SMS/Email reminders for 12 overdue loans.',
    timestamp: '2024-03-14 08:30 AM',
    status: 'info',
    ipAddress: '192.168.1.18'
  },
  {
    id: 'act-3',
    userId: 'user-student',
    userName: 'Alex Morgan',
    userRole: 'student',
    action: 'Digital Loan Checkout',
    details: 'Initiated digital reader session for "Designing Data-Intensive Applications".',
    timestamp: '2024-03-14 10:30 AM',
    status: 'success',
    ipAddress: '10.0.4.102'
  }
];

export const CATEGORY_ANALYTICS = [
  { category: 'Computer Science', pagesRead: 1420, color: '#6366f1' },
  { category: 'Artificial Intelligence', pagesRead: 980, color: '#8b5cf6' },
  { category: 'Data Science', pagesRead: 640, color: '#ec4899' },
  { category: 'Cybersecurity', pagesRead: 430, color: '#10b981' },
  { category: 'Mathematics', pagesRead: 320, color: '#f59e0b' },
  { category: 'Literature & Philosophy', pagesRead: 290, color: '#06b6d4' }
];

export const READING_LOGS = [
  { date: '2026-08-16', minutes: 80, pages: 70, bookTitle: 'Designing Data-Intensive Applications' },
  { date: '2026-08-15', minutes: 90, pages: 85, bookTitle: 'Clean Architecture' },
  { date: '2026-08-14', minutes: 50, pages: 40, bookTitle: 'Deep Learning' },
  { date: '2026-08-13', minutes: 75, pages: 64, bookTitle: 'Designing Data-Intensive Applications' },
  { date: '2026-08-12', minutes: 30, pages: 22, bookTitle: 'Clean Architecture' },
  { date: '2026-08-11', minutes: 60, pages: 48, bookTitle: 'Atomic Habits' },
  { date: '2026-08-10', minutes: 45, pages: 32, bookTitle: 'Atomic Habits' }
];

// 84 days (12 weeks) heatmap data
export const READING_HEATMAP = Array.from({ length: 84 }, (_, i) => {
  const date = new Date(Date.now() - (83 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const intensity = (i % 7 === 0 || i % 7 === 6) ? Math.floor(Math.random() * 3) + 2 : Math.floor(Math.random() * 4);
  const pages = intensity === 0 ? 0 : intensity * 15 + Math.floor(Math.random() * 15);
  const minutes = intensity === 0 ? 0 : intensity * 18 + Math.floor(Math.random() * 10);
  return { date, intensity, pages, minutes };
});

export const LEADERBOARD = [
  {
    id: 'user-stu-3',
    rank: 1,
    name: 'Emma Watson',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    department: 'Comparative Literature & Data',
    streakDays: 42,
    pagesRead: 5820,
    badgesCount: 14,
    points: 4950
  },
  {
    id: 'user-stu-2',
    rank: 2,
    name: 'Liam Zhao',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    department: 'Cybersecurity & Networks',
    streakDays: 28,
    pagesRead: 4410,
    badgesCount: 11,
    points: 3820
  },
  {
    id: 'user-stu-4',
    rank: 3,
    name: 'Sophia Patel',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    department: 'Artificial Intelligence & Robotics',
    streakDays: 21,
    pagesRead: 3950,
    badgesCount: 9,
    points: 3100
  },
  {
    id: 'user-student',
    rank: 4,
    name: 'Alex Morgan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    department: 'Computer Science & AI',
    streakDays: 14,
    pagesRead: 3420,
    badgesCount: 7,
    points: 2450
  },
  {
    id: 'user-stu-5',
    rank: 5,
    name: 'Lucas Thorne',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    department: 'Theoretical Physics',
    streakDays: 12,
    pagesRead: 2980,
    badgesCount: 6,
    points: 2100
  }
];


