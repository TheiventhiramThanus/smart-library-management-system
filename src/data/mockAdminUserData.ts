export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: 'student' | 'librarian' | 'admin' | 'faculty';
  membershipId: string;
  department: string;
  joinedDate: string;
  lastLogin: string;
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  activityLevel: 'high' | 'moderate' | 'low' | 'inactive';
  
  // Reading statistics
  booksRead: number;
  booksCurrentlyReading: number;
  pagesRead: number;
  readingHours: number;
  readingStreak: number; // days
  completionRate: number; // %
  readingSpeedWpm: number;
  dailyGoalMinutes: number;
  favoriteGenres: string[];
  
  // User Activity
  loginHistory: {
    id: string;
    timestamp: string;
    ipAddress: string;
    device: string;
    browser: string;
    location: string;
    status: 'success' | 'failed';
  }[];
  searchHistory: {
    id: string;
    query: string;
    timestamp: string;
    resultsCount: number;
  }[];
  readingHistory: {
    id: string;
    bookId: string;
    title: string;
    author: string;
    coverUrl: string;
    category: string;
    pages: number;
    progress: number; // %
    timeSpent: string;
    lastRead: string;
    status: 'reading' | 'completed' | 'want_to_read' | 'on_hold';
    rating?: number;
  }[];
  reviews: {
    id: string;
    bookId: string;
    bookTitle: string;
    rating: number;
    reviewText: string;
    date: string;
    likes: number;
  }[];
  favorites: {
    id: string;
    title: string;
    author: string;
    category: string;
    coverUrl: string;
    addedDate: string;
  }[];
  wishlist: {
    id: string;
    title: string;
    author: string;
    category: string;
    coverUrl: string;
    priority: 'high' | 'medium' | 'low';
    targetDate: string;
  }[];
  
  // Goals & Tasks
  goals: {
    id: string;
    title: string;
    category: string;
    target: number;
    current: number;
    unit: string;
    progress: number;
    deadline: string;
    status: 'active' | 'completed' | 'behind';
  }[];
  tasks: {
    id: string;
    title: string;
    bookTitle: string;
    dueDate: string;
    priority: 'high' | 'medium' | 'low';
    status: 'pending' | 'completed' | 'overdue';
  }[];
  adminNotes?: {
    id: string;
    date: string;
    author: string;
    note: string;
  }[];
}

export const MOCK_ADMIN_USERS: AdminUserRecord[] = [
  {
    id: 'user-student',
    name: 'Alex Morgan',
    email: 'alex.morgan@university.edu',
    phone: '+1 (555) 234-8901',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-STU-2024-8841',
    department: 'School of Computer Science',
    joinedDate: '2023-09-15',
    lastLogin: '2026-08-16 19:42',
    status: 'active',
    activityLevel: 'high',
    booksRead: 18,
    booksCurrentlyReading: 3,
    pagesRead: 6420,
    readingHours: 114,
    readingStreak: 21,
    completionRate: 88,
    readingSpeedWpm: 260,
    dailyGoalMinutes: 30,
    favoriteGenres: ['Computer Science & AI', 'Cyber Security', 'Design & UX'],
    loginHistory: [
      { id: 'lh-1', timestamp: '2026-08-16 19:42:10', ipAddress: '192.168.1.104', device: 'MacBook Pro (M3)', browser: 'Chrome 128.0', location: 'University Campus WiFi', status: 'success' },
      { id: 'lh-2', timestamp: '2026-08-15 14:15:33', ipAddress: '192.168.1.104', device: 'MacBook Pro (M3)', browser: 'Chrome 128.0', location: 'University Campus WiFi', status: 'success' },
      { id: 'lh-3', timestamp: '2026-08-14 09:12:08', ipAddress: '73.189.44.12', device: 'iPhone 15 Pro', browser: 'Mobile Safari 17.5', location: 'Residential DSL (San Jose, CA)', status: 'success' },
      { id: 'lh-4', timestamp: '2026-08-12 21:05:40', ipAddress: '73.189.44.12', device: 'iPhone 15 Pro', browser: 'Mobile Safari 17.5', location: 'Residential DSL (San Jose, CA)', status: 'success' },
      { id: 'lh-5', timestamp: '2026-08-10 11:30:19', ipAddress: '192.168.1.104', device: 'MacBook Pro (M3)', browser: 'Chrome 128.0', location: 'University Campus WiFi', status: 'success' }
    ],
    searchHistory: [
      { id: 'sh-1', query: 'Distributed systems consensus algorithms', timestamp: '2026-08-16 20:05', resultsCount: 14 },
      { id: 'sh-2', query: 'Martin Fowler clean architecture', timestamp: '2026-08-15 15:20', resultsCount: 6 },
      { id: 'sh-3', query: 'Transformer self-attention mechanisms', timestamp: '2026-08-13 18:40', resultsCount: 22 },
      { id: 'sh-4', query: 'Kubernetes operational patterns', timestamp: '2026-08-11 10:15', resultsCount: 9 }
    ],
    readingHistory: [
      {
        id: 'rh-1',
        bookId: 'book-1',
        title: 'Designing Data-Intensive Applications',
        author: 'Martin Kleppmann',
        coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
        category: 'Computer Science',
        pages: 616,
        progress: 68,
        timeSpent: '24h 15m',
        lastRead: 'Yesterday',
        status: 'reading',
        rating: 5
      },
      {
        id: 'rh-2',
        bookId: 'book-2',
        title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin',
        coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd8?auto=format&fit=crop&w=400&q=80',
        category: 'Computer Science',
        pages: 464,
        progress: 100,
        timeSpent: '18h 40m',
        lastRead: '2026-08-04',
        status: 'completed',
        rating: 5
      },
      {
        id: 'rh-3',
        bookId: 'book-3',
        title: 'Artificial Intelligence: A Modern Approach',
        author: 'Stuart Russell, Peter Norvig',
        coverUrl: 'https://images.unsplash.com/photo-1507842229452-964082855734?auto=format&fit=crop&w=400&q=80',
        category: 'Computer Science',
        pages: 1152,
        progress: 42,
        timeSpent: '31h 10m',
        lastRead: '2026-08-12',
        status: 'reading'
      },
      {
        id: 'rh-4',
        bookId: 'book-4',
        title: 'Structure and Interpretation of Computer Programs',
        author: 'Harold Abelson, Gerald Jay Sussman',
        coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
        category: 'Computer Science',
        pages: 657,
        progress: 100,
        timeSpent: '26h 00m',
        lastRead: '2026-07-28',
        status: 'completed',
        rating: 5
      }
    ],
    reviews: [
      {
        id: 'rev-1',
        bookId: 'book-2',
        bookTitle: 'Clean Code',
        rating: 5,
        reviewText: 'Essential foundation for any serious software engineer. The chapters on naming conventions and function atomicity fundamentally changed how I structure code.',
        date: '2026-08-05',
        likes: 19
      },
      {
        id: 'rev-2',
        bookId: 'book-4',
        bookTitle: 'Structure and Interpretation of Computer Programs',
        rating: 5,
        reviewText: 'A mind-bending masterclass on functional abstraction and computational thinking. Scheme examples are timeless.',
        date: '2026-07-29',
        likes: 14
      }
    ],
    favorites: [
      { id: 'fav-1', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', category: 'Computer Science', coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', addedDate: '2024-03-01' },
      { id: 'fav-2', title: 'Clean Code', author: 'Robert C. Martin', category: 'Computer Science', coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd8?auto=format&fit=crop&w=400&q=80', addedDate: '2024-02-15' },
      { id: 'fav-3', title: 'Deep Learning with Python', author: 'François Chollet', category: 'Data Science', coverUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80', addedDate: '2024-04-10' }
    ],
    wishlist: [
      { id: 'wsh-1', title: 'Database Internals: A Deep Dive', author: 'Alex Petrov', category: 'Computer Science', coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80', priority: 'high', targetDate: '2026-09-01' },
      { id: 'wsh-2', title: 'Patterns of Enterprise Application Architecture', author: 'Martin Fowler', category: 'Software Architecture', coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80', priority: 'medium', targetDate: '2026-10-15' }
    ],
    goals: [
      { id: 'g-1', title: 'Complete Distributed Systems Specialization', category: 'Computer Science', target: 5, current: 4, unit: 'Books', progress: 80, deadline: '2026-09-30', status: 'active' },
      { id: 'g-2', title: 'Daily Technical Reading Streak', category: 'Habit', target: 30, current: 21, unit: 'Days', progress: 70, deadline: '2026-08-31', status: 'active' },
      { id: 'g-3', title: 'Read 2,000 Pages of Machine Learning', category: 'AI & Data', target: 2000, current: 2000, unit: 'Pages', progress: 100, deadline: '2026-07-31', status: 'completed' }
    ],
    tasks: [
      { id: 't-1', title: 'Read Chapter 7: Transactions & Distributed Locks', bookTitle: 'Designing Data-Intensive Applications', dueDate: '2026-08-20', priority: 'high', status: 'pending' },
      { id: 't-2', title: 'Summarize Neural Attention Mechanisms notes', bookTitle: 'Artificial Intelligence: A Modern Approach', dueDate: '2026-08-22', priority: 'medium', status: 'pending' },
      { id: 't-3', title: 'Complete Chapter 9 Exercises', bookTitle: 'Clean Code', dueDate: '2026-08-02', priority: 'low', status: 'completed' }
    ],
    adminNotes: [
      { id: 'an-1', date: '2024-01-10', author: 'Dr. Marcus Vance (Admin)', note: 'Awarded Honor Scholar badge for active library contributions and top-tier book reviews.' }
    ]
  },
  {
    id: 'user-librarian',
    name: 'Elena Vance',
    email: 'elena.vance@library.edu',
    phone: '+1 (555) 345-6789',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    role: 'librarian',
    membershipId: 'LIB-STAFF-1042',
    department: 'Circulation & Cataloging Services',
    joinedDate: '2021-02-10',
    lastLogin: '2026-08-17 07:15',
    status: 'active',
    activityLevel: 'high',
    booksRead: 54,
    booksCurrentlyReading: 2,
    pagesRead: 19850,
    readingHours: 320,
    readingStreak: 45,
    completionRate: 94,
    readingSpeedWpm: 310,
    dailyGoalMinutes: 45,
    favoriteGenres: ['Literature & Fiction', 'History & Philosophy', 'Science & Physics'],
    loginHistory: [
      { id: 'lh-201', timestamp: '2026-08-17 07:15:22', ipAddress: '10.0.4.15', device: 'Staff Workstation #3', browser: 'Firefox ESR 115', location: 'Circulation Desk Terminal', status: 'success' },
      { id: 'lh-202', timestamp: '2026-08-16 08:00:11', ipAddress: '10.0.4.15', device: 'Staff Workstation #3', browser: 'Firefox ESR 115', location: 'Circulation Desk Terminal', status: 'success' },
      { id: 'lh-203', timestamp: '2026-08-15 08:02:45', ipAddress: '10.0.4.15', device: 'Staff Workstation #3', browser: 'Firefox ESR 115', location: 'Circulation Desk Terminal', status: 'success' }
    ],
    searchHistory: [
      { id: 'sh-201', query: 'ISBN 978-0262033848 catalog check', timestamp: '2026-08-17 07:30', resultsCount: 1 },
      { id: 'sh-202', query: 'Ancient Roman historiography', timestamp: '2026-08-16 11:20', resultsCount: 8 }
    ],
    readingHistory: [
      { id: 'rh-201', bookId: 'book-7', title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80', category: 'History', pages: 464, progress: 100, timeSpent: '16h 20m', lastRead: '2026-08-10', status: 'completed', rating: 5 },
      { id: 'rh-202', bookId: 'book-8', title: 'Guns, Germs, and Steel', author: 'Jared Diamond', coverUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=400&q=80', category: 'History', pages: 528, progress: 85, timeSpent: '21h 10m', lastRead: 'Yesterday', status: 'reading' }
    ],
    reviews: [
      { id: 'rev-201', bookId: 'book-7', bookTitle: 'Sapiens', rating: 5, reviewText: 'Tremendously engaging panoramic view of human development and cognitive evolution.', date: '2026-08-11', likes: 27 }
    ],
    favorites: [
      { id: 'fav-201', title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', category: 'History', coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=400&q=80', addedDate: '2023-05-12' }
    ],
    wishlist: [
      { id: 'wsh-201', title: 'The Silk Roads: A New History of the World', author: 'Peter Frankopan', category: 'History', coverUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=400&q=80', priority: 'high', targetDate: '2026-09-15' }
    ],
    goals: [
      { id: 'g-201', title: 'Curate 20 Historical Manuscripts', category: 'Staff Curation', target: 20, current: 18, unit: 'Volumes', progress: 90, deadline: '2026-10-01', status: 'active' }
    ],
    tasks: [
      { id: 't-201', title: 'Complete annual archival index audit', bookTitle: 'Cataloging Division', dueDate: '2026-08-25', priority: 'high', status: 'pending' }
    ],
    adminNotes: [
      { id: 'an-201', date: '2022-06-01', author: 'System Administrator', note: 'Assigned Senior Cataloging Administrator permissions.' }
    ]
  },
  {
    id: 'user-admin',
    name: 'Dr. Marcus Vance',
    email: 'admin.marcus@smartlibrary.org',
    phone: '+1 (555) 901-2345',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    role: 'admin',
    membershipId: 'LIB-ADM-0001',
    department: 'Central Digital Library Operations',
    joinedDate: '2019-01-01',
    lastLogin: '2026-08-17 06:45',
    status: 'active',
    activityLevel: 'high',
    booksRead: 112,
    booksCurrentlyReading: 1,
    pagesRead: 42100,
    readingHours: 640,
    readingStreak: 120,
    completionRate: 98,
    readingSpeedWpm: 340,
    dailyGoalMinutes: 60,
    favoriteGenres: ['Computer Science & AI', 'Business & Startups', 'Data Science & Analytics'],
    loginHistory: [
      { id: 'lh-301', timestamp: '2026-08-17 06:45:00', ipAddress: '10.0.1.1', device: 'Admin Terminal Root', browser: 'Safari 18.0', location: 'System Operations Center', status: 'success' }
    ],
    searchHistory: [
      { id: 'sh-301', query: 'System audit log export', timestamp: '2026-08-17 06:50', resultsCount: 45 }
    ],
    readingHistory: [
      { id: 'rh-301', bookId: 'book-10', title: 'High Output Management', author: 'Andrew S. Grove', coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', category: 'Management', pages: 272, progress: 100, timeSpent: '8h 15m', lastRead: '2026-08-01', status: 'completed', rating: 5 }
    ],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [
      { id: 'g-301', title: 'Read 25 Institutional Leadership Books', category: 'Leadership', target: 25, current: 20, unit: 'Books', progress: 80, deadline: '2026-12-31', status: 'active' }
    ],
    tasks: [],
    adminNotes: [
      { id: 'an-301', date: '2019-01-01', author: 'Superuser', note: 'Primary root administrator initialization.' }
    ]
  },
  {
    id: 'user-faculty-1',
    name: 'Prof. Maya Lin',
    email: 'maya.lin@architecture.edu',
    phone: '+1 (555) 456-7890',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    role: 'faculty',
    membershipId: 'LIB-FAC-4091',
    department: 'Department of Architecture & Spatial Design',
    joinedDate: '2022-08-20',
    lastLogin: '2026-08-16 16:30',
    status: 'active',
    activityLevel: 'moderate',
    booksRead: 32,
    booksCurrentlyReading: 2,
    pagesRead: 11400,
    readingHours: 190,
    readingStreak: 14,
    completionRate: 85,
    readingSpeedWpm: 280,
    dailyGoalMinutes: 40,
    favoriteGenres: ['Architecture', 'Urban Planning', 'Design & UX'],
    loginHistory: [
      { id: 'lh-401', timestamp: '2026-08-16 16:30:10', ipAddress: '192.168.4.88', device: 'iPad Pro 12.9', browser: 'Safari Mobile', location: 'Design Studio Lab', status: 'success' }
    ],
    searchHistory: [
      { id: 'sh-401', query: 'Biophilic architecture parametric design', timestamp: '2026-08-16 16:35', resultsCount: 18 }
    ],
    readingHistory: [
      { id: 'rh-401', bookId: 'book-11', title: 'The Architecture of the City', author: 'Aldo Rossi', coverUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80', category: 'Architecture', pages: 202, progress: 100, timeSpent: '10h 30m', lastRead: '2026-08-14', status: 'completed', rating: 5 }
    ],
    reviews: [
      { id: 'rev-401', bookId: 'book-11', bookTitle: 'The Architecture of the City', rating: 5, reviewText: 'Foundational critique of naive functionalism. Crucial reading for all third-year urban design scholars.', date: '2026-08-14', likes: 11 }
    ],
    favorites: [],
    wishlist: [],
    goals: [
      { id: 'g-401', title: 'Review 10 Sustainable Material Handbooks', category: 'Sustainability', target: 10, current: 7, unit: 'Handbooks', progress: 70, deadline: '2026-11-15', status: 'active' }
    ],
    tasks: [
      { id: 't-401', title: 'Submit reading list for Fall 2026 Studio', bookTitle: 'Curriculum Planning', dueDate: '2026-08-30', priority: 'high', status: 'pending' }
    ]
  },
  {
    id: 'user-student-2',
    name: 'Sofia Chen',
    email: 'sofia.chen@med.university.edu',
    phone: '+1 (555) 567-8901',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-STU-2025-1029',
    department: 'School of Medicine & Bioengineering',
    joinedDate: '2024-01-15',
    lastLogin: '2026-08-17 01:10',
    status: 'active',
    activityLevel: 'high',
    booksRead: 24,
    booksCurrentlyReading: 4,
    pagesRead: 9800,
    readingHours: 165,
    readingStreak: 29,
    completionRate: 91,
    readingSpeedWpm: 295,
    dailyGoalMinutes: 45,
    favoriteGenres: ['Biology & Medicine', 'Neuroscience', 'Biochemistry'],
    loginHistory: [
      { id: 'lh-501', timestamp: '2026-08-17 01:10:04', ipAddress: '172.56.21.90', device: 'ThinkPad X1 Carbon', browser: 'Chrome 127.0', location: 'Medical Library Carrel #14', status: 'success' }
    ],
    searchHistory: [
      { id: 'sh-501', query: 'CRISPR Cas9 gene editing clinical trials', timestamp: '2026-08-17 01:25', resultsCount: 31 }
    ],
    readingHistory: [
      { id: 'rh-501', bookId: 'book-12', title: 'Principles of Neural Science', author: 'Eric R. Kandel', coverUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80', category: 'Medicine', pages: 1760, progress: 55, timeSpent: '48h 00m', lastRead: 'Today', status: 'reading' }
    ],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [
      { id: 'g-501', title: 'Complete USMLE Step 1 Core Readings', category: 'Medicine', target: 8, current: 6, unit: 'Volumes', progress: 75, deadline: '2026-10-31', status: 'active' }
    ],
    tasks: [
      { id: 't-501', title: 'Review Synaptic Plasticity section', bookTitle: 'Principles of Neural Science', dueDate: '2026-08-19', priority: 'high', status: 'pending' }
    ]
  },
  {
    id: 'user-student-3',
    name: 'David Kim',
    email: 'david.kim@econ.edu',
    phone: '+1 (555) 678-9012',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-STU-2023-7712',
    department: 'Department of Economics & Quantitative Finance',
    joinedDate: '2023-08-25',
    lastLogin: '2026-08-14 11:20',
    status: 'active',
    activityLevel: 'moderate',
    booksRead: 14,
    booksCurrentlyReading: 1,
    pagesRead: 4900,
    readingHours: 85,
    readingStreak: 5,
    completionRate: 82,
    readingSpeedWpm: 245,
    dailyGoalMinutes: 25,
    favoriteGenres: ['Economics', 'Finance & Markets', 'Data Science'],
    loginHistory: [
      { id: 'lh-601', timestamp: '2026-08-14 11:20:00', ipAddress: '192.168.1.150', device: 'Dell XPS 15', browser: 'Edge 126.0', location: 'Economics Reading Room', status: 'success' }
    ],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: []
  },
  {
    id: 'user-student-4',
    name: 'Aisha Al-Mansoor',
    email: 'aisha.m@law.edu',
    phone: '+1 (555) 789-0123',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-STU-2024-9104',
    department: 'Faculty of Law & Constitutional Studies',
    joinedDate: '2024-02-01',
    lastLogin: '2026-08-16 22:15',
    status: 'active',
    activityLevel: 'high',
    booksRead: 21,
    booksCurrentlyReading: 3,
    pagesRead: 8300,
    readingHours: 140,
    readingStreak: 18,
    completionRate: 89,
    readingSpeedWpm: 275,
    dailyGoalMinutes: 35,
    favoriteGenres: ['Law & Jurisprudence', 'Political Philosophy', 'Human Rights'],
    loginHistory: [
      { id: 'lh-701', timestamp: '2026-08-16 22:15:30', ipAddress: '10.0.8.44', device: 'MacBook Air M2', browser: 'Chrome 128.0', location: 'Law Library Wing B', status: 'success' }
    ],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: []
  },
  {
    id: 'user-suspended-1',
    name: 'Jordan Taylor',
    email: 'jordan.t@university.edu',
    phone: '+1 (555) 890-1234',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-STU-2023-3390',
    department: 'Faculty of Humanities & History',
    joinedDate: '2023-01-10',
    lastLogin: '2026-07-15 09:40',
    status: 'suspended',
    activityLevel: 'inactive',
    booksRead: 4,
    booksCurrentlyReading: 0,
    pagesRead: 1200,
    readingHours: 22,
    readingStreak: 0,
    completionRate: 50,
    readingSpeedWpm: 220,
    dailyGoalMinutes: 15,
    favoriteGenres: ['History', 'Philosophy'],
    loginHistory: [
      { id: 'lh-801', timestamp: '2026-07-15 09:40:00', ipAddress: '98.112.55.19', device: 'Windows PC', browser: 'Firefox 125.0', location: 'Off-Campus', status: 'failed' }
    ],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: [],
    adminNotes: [
      { id: 'an-801', date: '2026-07-20', author: 'Elena Vance (Librarian)', note: 'Account suspended due to 3 consecutive non-returned rare archive materials and unpaid overdue fines.' }
    ]
  },
  {
    id: 'user-pending-1',
    name: 'Priya Sharma',
    email: 'priya.sharma@incoming.edu',
    phone: '+1 (555) 901-3456',
    avatar: 'https://images.unsplash.com/photo-1534751516642-a171edd25218?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-PEND-9042',
    department: 'Graduate School of Data Analytics',
    joinedDate: '2026-08-15',
    lastLogin: 'Never',
    status: 'pending',
    activityLevel: 'inactive',
    booksRead: 0,
    booksCurrentlyReading: 0,
    pagesRead: 0,
    readingHours: 0,
    readingStreak: 0,
    completionRate: 0,
    readingSpeedWpm: 250,
    dailyGoalMinutes: 30,
    favoriteGenres: ['Data Science', 'Statistics', 'AI'],
    loginHistory: [],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: [],
    adminNotes: [
      { id: 'an-901', date: '2026-08-15', author: 'Registrar API', note: 'Awaiting institutional email verification token confirmation.' }
    ]
  },
  {
    id: 'user-inactive-1',
    name: 'Carlos Rodriguez',
    email: 'carlos.r@alumni.edu',
    phone: '+1 (555) 012-4567',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80',
    role: 'student',
    membershipId: 'LIB-ALUM-5510',
    department: 'Department of Electrical Engineering',
    joinedDate: '2022-09-01',
    lastLogin: '2026-05-10 14:00',
    status: 'inactive',
    activityLevel: 'inactive',
    booksRead: 8,
    booksCurrentlyReading: 0,
    pagesRead: 2800,
    readingHours: 48,
    readingStreak: 0,
    completionRate: 75,
    readingSpeedWpm: 230,
    dailyGoalMinutes: 20,
    favoriteGenres: ['Electrical Engineering', 'Robotics'],
    loginHistory: [],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: []
  },
  {
    id: 'user-librarian-2',
    name: 'Samuel Thorne',
    email: 'samuel.thorne@library.edu',
    phone: '+1 (555) 123-7890',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    role: 'librarian',
    membershipId: 'LIB-STAFF-1055',
    department: 'Digital Archives & Rare Manuscripts',
    joinedDate: '2022-03-15',
    lastLogin: '2026-08-16 18:20',
    status: 'active',
    activityLevel: 'high',
    booksRead: 41,
    booksCurrentlyReading: 3,
    pagesRead: 16200,
    readingHours: 260,
    readingStreak: 30,
    completionRate: 92,
    readingSpeedWpm: 320,
    dailyGoalMinutes: 45,
    favoriteGenres: ['History & Philosophy', 'Literature & Fiction'],
    loginHistory: [],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: []
  },
  {
    id: 'user-faculty-2',
    name: 'Dr. Evelyn Reed',
    email: 'evelyn.reed@physics.edu',
    phone: '+1 (555) 234-5671',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    role: 'faculty',
    membershipId: 'LIB-FAC-3019',
    department: 'Department of Quantum Physics',
    joinedDate: '2021-09-01',
    lastLogin: '2026-08-17 06:10',
    status: 'active',
    activityLevel: 'high',
    booksRead: 48,
    booksCurrentlyReading: 2,
    pagesRead: 18900,
    readingHours: 290,
    readingStreak: 50,
    completionRate: 96,
    readingSpeedWpm: 330,
    dailyGoalMinutes: 50,
    favoriteGenres: ['Science & Physics', 'Mathematics', 'Philosophy of Science'],
    loginHistory: [],
    searchHistory: [],
    readingHistory: [],
    reviews: [],
    favorites: [],
    wishlist: [],
    goals: [],
    tasks: []
  }
];
