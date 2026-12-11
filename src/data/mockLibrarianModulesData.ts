import { Book, DigitalResource } from '../types';

export interface LibrarianMember {
  id: string;
  membershipId: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  memberType: 'Student' | 'Faculty' | 'Staff' | 'Researcher' | 'Visitor';
  department: string;
  status: 'active' | 'suspended' | 'expired' | 'blocked';
  joinedDate: string;
  expiryDate: string;
  maxLoanLimit: number;
  activeLoansCount: number;
  overdueCount: number;
  unpaidFines: number;
  idCardNumber: string;
  barcode: string;
  rfidTag: string;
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

// -------------------------------------------------------------
// MOCK DATASETS
// -------------------------------------------------------------

export const MOCK_LIBRARIAN_MEMBERS: LibrarianMember[] = [
  {
    id: 'mem-1',
    membershipId: 'LIB-STU-2025-001',
    name: 'Alex Morgan',
    email: 'alex.morgan@university.edu',
    phone: '+1 (555) 234-8901',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    memberType: 'Student',
    department: 'Computer Science (Year 3)',
    status: 'active',
    joinedDate: '2024-09-01',
    expiryDate: '2026-08-31',
    maxLoanLimit: 5,
    activeLoansCount: 3,
    overdueCount: 0,
    unpaidFines: 0.00,
    idCardNumber: 'CARD-CS-88392',
    barcode: 'BC-MEM-1001',
    rfidTag: 'RFID-983210-A',
    notes: 'Honor roll student. Frequent borrower of AI and algorithms texts.'
  },
  {
    id: 'mem-2',
    membershipId: 'LIB-FAC-2024-042',
    name: 'Dr. Evelyn Reed',
    email: 'evelyn.reed@university.edu',
    phone: '+1 (555) 412-9903',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    memberType: 'Faculty',
    department: 'Department of Physics & Astronomy',
    status: 'active',
    joinedDate: '2023-01-15',
    expiryDate: '2028-12-31',
    maxLoanLimit: 15,
    activeLoansCount: 4,
    overdueCount: 1,
    unpaidFines: 3.50,
    idCardNumber: 'CARD-FAC-0042',
    barcode: 'BC-MEM-1002',
    rfidTag: 'RFID-112093-F',
    notes: 'Department Chair. Research grant on quantum optical systems.'
  },
  {
    id: 'mem-3',
    membershipId: 'LIB-STU-2025-089',
    name: 'Marcus Chen',
    email: 'marcus.chen@university.edu',
    phone: '+1 (555) 872-1144',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    memberType: 'Student',
    department: 'Electrical Engineering (Year 2)',
    status: 'active',
    joinedDate: '2024-10-10',
    expiryDate: '2026-10-10',
    maxLoanLimit: 5,
    activeLoansCount: 2,
    overdueCount: 0,
    unpaidFines: 0.00,
    idCardNumber: 'CARD-EE-4921',
    barcode: 'BC-MEM-1003',
    rfidTag: 'RFID-448291-C',
    notes: 'Member of Robotics Club.'
  },
  {
    id: 'mem-4',
    membershipId: 'LIB-RES-2025-112',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@biolab.org',
    phone: '+1 (555) 901-3321',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    memberType: 'Researcher',
    department: 'Molecular Biology Lab',
    status: 'active',
    joinedDate: '2024-11-05',
    expiryDate: '2025-11-05',
    maxLoanLimit: 10,
    activeLoansCount: 5,
    overdueCount: 2,
    unpaidFines: 12.00,
    idCardNumber: 'CARD-RES-7712',
    barcode: 'BC-MEM-1004',
    rfidTag: 'RFID-771209-B',
    notes: 'Postdoc Fellow. Two overdue references pending return notice.'
  },
  {
    id: 'mem-5',
    membershipId: 'LIB-STU-2025-204',
    name: 'David Kim',
    email: 'david.kim@university.edu',
    phone: '+1 (555) 662-8172',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    memberType: 'Student',
    department: 'Business Administration (Year 4)',
    status: 'suspended',
    joinedDate: '2023-09-01',
    expiryDate: '2025-06-30',
    maxLoanLimit: 5,
    activeLoansCount: 1,
    overdueCount: 1,
    unpaidFines: 24.50,
    idCardNumber: 'CARD-BUS-1928',
    barcode: 'BC-MEM-1005',
    rfidTag: 'RFID-192837-D',
    notes: 'Account temporarily suspended due to 35-day overdue textbook and unpaid fee.'
  },
  {
    id: 'mem-6',
    membershipId: 'LIB-VIS-2026-009',
    name: 'Claire Beauchamp',
    email: 'c.beauchamp@gmail.com',
    phone: '+1 (555) 334-9022',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    memberType: 'Visitor',
    department: 'Public Scholar / Guest',
    status: 'active',
    joinedDate: '2026-01-10',
    expiryDate: '2026-07-10',
    maxLoanLimit: 2,
    activeLoansCount: 1,
    overdueCount: 0,
    unpaidFines: 0.00,
    idCardNumber: 'CARD-VIS-0901',
    barcode: 'BC-MEM-1006',
    rfidTag: 'RFID-901928-V',
    notes: 'Visiting historical fiction novelist doing research.'
  }
];

export const MOCK_LIBRARIAN_CIRCULATION: LibrarianCirculationRecord[] = [
  {
    id: 'CIRC-2026-801',
    transactionType: 'issue',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookAuthor: 'Martin Kleppmann',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9781449373320',
    bookCallNumber: 'QA 76.9 .D3 K54 2017',
    memberId: 'mem-1',
    memberName: 'Alex Morgan',
    memberEmail: 'alex.morgan@university.edu',
    memberType: 'Student',
    issueDate: '2026-02-10',
    dueDate: '2026-02-24',
    status: 'active',
    renewalsCount: 0,
    maxRenewals: 2,
    calculatedFine: 0,
    processedBy: 'Eleanor Vance (Librarian)',
    shelfLocation: 'Floor 2 • Aisle 4 • Shelf B3'
  },
  {
    id: 'CIRC-2026-802',
    transactionType: 'issue',
    bookId: 'book-2',
    bookTitle: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    bookAuthor: 'Robert C. Martin',
    bookCover: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd3?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780132350884',
    bookCallNumber: 'QA 76.76 .D47 M37 2008',
    memberId: 'mem-3',
    memberName: 'Marcus Chen',
    memberEmail: 'marcus.chen@university.edu',
    memberType: 'Student',
    issueDate: '2026-02-05',
    dueDate: '2026-02-19',
    status: 'active',
    renewalsCount: 1,
    maxRenewals: 2,
    calculatedFine: 0,
    processedBy: 'Eleanor Vance (Librarian)',
    shelfLocation: 'Floor 2 • Aisle 4 • Shelf B1'
  },
  {
    id: 'CIRC-2026-803',
    transactionType: 'issue',
    bookId: 'book-3',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    bookAuthor: 'Stuart Russell & Peter Norvig',
    bookCover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780134610993',
    bookCallNumber: 'Q 335 .R86 2020',
    memberId: 'mem-4',
    memberName: 'Sarah Jenkins',
    memberEmail: 'sarah.jenkins@biolab.org',
    memberType: 'Researcher',
    issueDate: '2026-01-20',
    dueDate: '2026-02-03',
    status: 'overdue',
    renewalsCount: 0,
    maxRenewals: 3,
    calculatedFine: 7.00,
    fineStatus: 'unpaid',
    processedBy: 'James Sterling (Librarian)',
    shelfLocation: 'Floor 2 • Aisle 5 • Shelf A2'
  },
  {
    id: 'CIRC-2026-804',
    transactionType: 'return',
    bookId: 'book-4',
    bookTitle: 'Deep Learning',
    bookAuthor: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    bookCover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780262035613',
    bookCallNumber: 'QA 76.87 .G66 2016',
    memberId: 'mem-1',
    memberName: 'Alex Morgan',
    memberEmail: 'alex.morgan@university.edu',
    memberType: 'Student',
    issueDate: '2026-01-25',
    dueDate: '2026-02-08',
    returnDate: '2026-02-17',
    status: 'returned',
    renewalsCount: 0,
    maxRenewals: 2,
    conditionOnReturn: 'Good',
    calculatedFine: 0,
    processedBy: 'Eleanor Vance (Librarian)',
    shelfLocation: 'Floor 2 • Aisle 5 • Shelf A4',
    isReservedByNextMember: true,
    nextReservedMemberName: 'Marcus Chen'
  },
  {
    id: 'CIRC-2026-805',
    transactionType: 'issue',
    bookId: 'book-5',
    bookTitle: 'Principles of Quantum Mechanics',
    bookAuthor: 'R. Shankar',
    bookCover: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780306447907',
    bookCallNumber: 'QC 174.12 .S52 1994',
    memberId: 'mem-2',
    memberName: 'Dr. Evelyn Reed',
    memberEmail: 'evelyn.reed@university.edu',
    memberType: 'Faculty',
    issueDate: '2026-01-15',
    dueDate: '2026-02-12',
    status: 'overdue',
    renewalsCount: 1,
    maxRenewals: 3,
    calculatedFine: 3.50,
    fineStatus: 'unpaid',
    processedBy: 'Eleanor Vance (Librarian)',
    shelfLocation: 'Floor 3 • Aisle 1 • Shelf D2'
  },
  {
    id: 'CIRC-2026-806',
    transactionType: 'lost',
    bookId: 'book-8',
    bookTitle: 'Introduction to Algorithms (4th Edition)',
    bookAuthor: 'Thomas H. Cormen et al.',
    bookCover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780262046305',
    bookCallNumber: 'QA 76.6 .C662 2022',
    memberId: 'mem-5',
    memberName: 'David Kim',
    memberEmail: 'david.kim@university.edu',
    memberType: 'Student',
    issueDate: '2025-12-10',
    dueDate: '2026-01-10',
    status: 'lost',
    renewalsCount: 0,
    maxRenewals: 2,
    calculatedFine: 85.00,
    fineStatus: 'unpaid',
    processedBy: 'Eleanor Vance (Librarian)',
    shelfLocation: 'Floor 2 • Aisle 4 • Shelf A1'
  }
];

export const MOCK_LIBRARIAN_RESERVATIONS: LibrarianReservation[] = [
  {
    id: 'RES-901',
    bookId: 'book-4',
    bookTitle: 'Deep Learning',
    bookAuthor: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    bookCover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780262035613',
    memberId: 'mem-3',
    memberName: 'Marcus Chen',
    memberEmail: 'marcus.chen@university.edu',
    memberPhone: '+1 (555) 872-1144',
    memberType: 'Student',
    reservationDate: '2026-02-12',
    expiryDate: '2026-02-21',
    queuePosition: 1,
    status: 'available_for_pickup',
    pickupShelfLocation: 'Hold Shelf Hold-04 (Main Circulation Desk)',
    notificationSent: true,
    pickupDeadline: '2026-02-20'
  },
  {
    id: 'RES-902',
    bookId: 'book-1',
    bookTitle: 'Designing Data-Intensive Applications',
    bookAuthor: 'Martin Kleppmann',
    bookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9781449373320',
    memberId: 'mem-6',
    memberName: 'Claire Beauchamp',
    memberEmail: 'c.beauchamp@gmail.com',
    memberPhone: '+1 (555) 334-9022',
    memberType: 'Visitor',
    reservationDate: '2026-02-15',
    expiryDate: '2026-03-01',
    queuePosition: 1,
    status: 'waiting',
    notificationSent: false
  },
  {
    id: 'RES-903',
    bookId: 'book-3',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    bookAuthor: 'Stuart Russell & Peter Norvig',
    bookCover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780134610993',
    memberId: 'mem-1',
    memberName: 'Alex Morgan',
    memberEmail: 'alex.morgan@university.edu',
    memberPhone: '+1 (555) 234-8901',
    memberType: 'Student',
    reservationDate: '2026-02-16',
    expiryDate: '2026-03-02',
    queuePosition: 2,
    status: 'waiting',
    notificationSent: false
  },
  {
    id: 'RES-904',
    bookId: 'book-5',
    bookTitle: 'Principles of Quantum Mechanics',
    bookAuthor: 'R. Shankar',
    bookCover: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=300&q=80',
    bookBarcode: 'BC-9780306447907',
    memberId: 'mem-4',
    memberName: 'Sarah Jenkins',
    memberEmail: 'sarah.jenkins@biolab.org',
    memberPhone: '+1 (555) 901-3321',
    memberType: 'Researcher',
    reservationDate: '2026-02-01',
    expiryDate: '2026-02-15',
    queuePosition: 1,
    status: 'expired',
    notificationSent: true
  }
];

export const MOCK_LIBRARIAN_FINES: LibrarianFine[] = [
  {
    id: 'FINE-2026-01',
    receiptNumber: 'RCP-8901',
    memberId: 'mem-4',
    memberName: 'Sarah Jenkins',
    memberEmail: 'sarah.jenkins@biolab.org',
    memberPhone: '+1 (555) 901-3321',
    bookId: 'book-3',
    bookTitle: 'Artificial Intelligence: A Modern Approach',
    bookBarcode: 'BC-9780134610993',
    reason: 'Overdue',
    amount: 7.00,
    daysOverdue: 14,
    status: 'unpaid',
    paidAmount: 0,
    createdAt: '2026-02-17'
  },
  {
    id: 'FINE-2026-02',
    receiptNumber: 'RCP-8902',
    memberId: 'mem-2',
    memberName: 'Dr. Evelyn Reed',
    memberEmail: 'evelyn.reed@university.edu',
    memberPhone: '+1 (555) 412-9903',
    bookId: 'book-5',
    bookTitle: 'Principles of Quantum Mechanics',
    bookBarcode: 'BC-9780306447907',
    reason: 'Overdue',
    amount: 3.50,
    daysOverdue: 7,
    status: 'unpaid',
    paidAmount: 0,
    createdAt: '2026-02-17'
  },
  {
    id: 'FINE-2026-03',
    receiptNumber: 'RCP-8899',
    memberId: 'mem-5',
    memberName: 'David Kim',
    memberEmail: 'david.kim@university.edu',
    memberPhone: '+1 (555) 662-8172',
    bookId: 'book-8',
    bookTitle: 'Introduction to Algorithms (4th Edition)',
    bookBarcode: 'BC-9780262046305',
    reason: 'Lost Book',
    amount: 85.00,
    daysOverdue: 38,
    status: 'unpaid',
    paidAmount: 0,
    createdAt: '2026-02-15'
  },
  {
    id: 'FINE-2026-04',
    receiptNumber: 'RCP-8840',
    memberId: 'mem-1',
    memberName: 'Alex Morgan',
    memberEmail: 'alex.morgan@university.edu',
    memberPhone: '+1 (555) 234-8901',
    bookId: 'book-4',
    bookTitle: 'Deep Learning',
    bookBarcode: 'BC-9780262035613',
    reason: 'Late Return Penalty',
    amount: 2.00,
    daysOverdue: 4,
    status: 'paid',
    paidAmount: 2.00,
    paymentMethod: 'Library Wallet',
    paymentDate: '2026-02-17',
    collectedBy: 'Eleanor Vance (Librarian)',
    createdAt: '2026-02-17'
  },
  {
    id: 'FINE-2026-05',
    receiptNumber: 'RCP-8832',
    memberId: 'mem-3',
    memberName: 'Marcus Chen',
    memberEmail: 'marcus.chen@university.edu',
    memberPhone: '+1 (555) 872-1144',
    reason: 'Card Replacement',
    amount: 5.00,
    status: 'paid',
    paidAmount: 5.00,
    paymentMethod: 'Online/UPI',
    paymentDate: '2026-02-16',
    collectedBy: 'James Sterling (Librarian)',
    createdAt: '2026-02-16'
  },
  {
    id: 'FINE-2026-06',
    receiptNumber: 'RCP-8810',
    memberId: 'mem-6',
    memberName: 'Claire Beauchamp',
    memberEmail: 'c.beauchamp@gmail.com',
    memberPhone: '+1 (555) 334-9022',
    bookTitle: 'Historical Archives Vol. 2',
    reason: 'Damaged Book',
    amount: 15.00,
    status: 'waived',
    paidAmount: 0,
    waivedReason: 'Pre-existing spine binding flaw confirmed by preservation desk',
    waivedBy: 'Eleanor Vance (Librarian)',
    createdAt: '2026-02-10'
  }
];

export const MOCK_LIBRARIAN_STUDY_ROOMS: LibrarianStudyRoomBooking[] = [
  {
    id: 'ROOM-101',
    roomOrDeskNumber: 'Carrel 204 (Quiet Study)',
    zone: 'Quiet Study Zone (Floor 2)',
    memberId: 'mem-1',
    memberName: 'Alex Morgan',
    memberEmail: 'alex.morgan@university.edu',
    memberType: 'Student',
    startTime: '09:00 AM',
    endTime: '12:00 PM',
    durationMinutes: 180,
    status: 'active',
    purpose: 'Senior Capstone Distributed Systems Paper',
    capacity: 1,
    hasPowerOutlet: true,
    hasMonitor: true,
    checkedInAt: '09:05 AM'
  },
  {
    id: 'ROOM-102',
    roomOrDeskNumber: 'Discussion Room B (Collab)',
    zone: 'Collaborative Hub (Floor 1)',
    memberId: 'mem-3',
    memberName: 'Marcus Chen',
    memberEmail: 'marcus.chen@university.edu',
    memberType: 'Student',
    startTime: '10:30 AM',
    endTime: '01:30 PM',
    durationMinutes: 180,
    status: 'active',
    purpose: 'Robotics Group Circuit Design Review',
    capacity: 6,
    hasPowerOutlet: true,
    hasMonitor: true,
    checkedInAt: '10:32 AM'
  },
  {
    id: 'ROOM-103',
    roomOrDeskNumber: 'Research Suite 302',
    zone: 'Research Carrel (Floor 3)',
    memberId: 'mem-2',
    memberName: 'Dr. Evelyn Reed',
    memberEmail: 'evelyn.reed@university.edu',
    memberType: 'Faculty',
    startTime: '02:00 PM',
    endTime: '05:00 PM',
    durationMinutes: 180,
    status: 'upcoming',
    purpose: 'Faculty Journal Peer Review Preparation',
    capacity: 2,
    hasPowerOutlet: true,
    hasMonitor: false
  },
  {
    id: 'ROOM-104',
    roomOrDeskNumber: 'Media Lab Station 08',
    zone: 'Digital Media Lab (Floor 2)',
    memberId: 'mem-4',
    memberName: 'Sarah Jenkins',
    memberEmail: 'sarah.jenkins@biolab.org',
    memberType: 'Researcher',
    startTime: '08:00 AM',
    endTime: '10:00 AM',
    durationMinutes: 120,
    status: 'completed',
    purpose: 'Bioinformatics 3D Structure Rendering',
    capacity: 1,
    hasPowerOutlet: true,
    hasMonitor: true,
    checkedInAt: '08:01 AM'
  }
];

export const MOCK_LIBRARIAN_SHELF_LOCATIONS: LibrarianShelfLocation[] = [
  {
    id: 'SHELF-01',
    floor: 'Floor 1',
    section: 'General & New Arrivals',
    rackAisle: 'Aisle 1',
    shelfNumber: 'Shelf A1-A4',
    callNumberRange: '000 - 099 (Generalities)',
    category: 'Computer Science & Generalities',
    totalCapacity: 120,
    currentOccupancy: 98,
    status: 'Normal'
  },
  {
    id: 'SHELF-02',
    floor: 'Floor 2',
    section: 'Engineering & Computing',
    rackAisle: 'Aisle 4',
    shelfNumber: 'Shelf B1-B6',
    callNumberRange: 'QA 76.5 - QA 76.99 (Software & Algorithms)',
    category: 'Technology & Programming',
    totalCapacity: 250,
    currentOccupancy: 235,
    status: 'Near Full'
  },
  {
    id: 'SHELF-03',
    floor: 'Floor 2',
    section: 'AI & Data Science',
    rackAisle: 'Aisle 5',
    shelfNumber: 'Shelf A1-A5',
    callNumberRange: 'Q 334 - Q 342 (Artificial Intelligence)',
    category: 'Artificial Intelligence',
    totalCapacity: 180,
    currentOccupancy: 154,
    status: 'Normal'
  },
  {
    id: 'SHELF-04',
    floor: 'Floor 3',
    section: 'Physical Sciences',
    rackAisle: 'Aisle 1',
    shelfNumber: 'Shelf C1-D4',
    callNumberRange: 'QC 1 - QC 999 (Physics & Quantum)',
    category: 'Science',
    totalCapacity: 300,
    currentOccupancy: 210,
    status: 'Normal'
  },
  {
    id: 'SHELF-05',
    floor: 'Floor 3',
    section: 'Special Collections & Rare Books',
    rackAisle: 'Aisle 6',
    shelfNumber: 'Shelf R1-R2',
    callNumberRange: 'Z 100 - Z 999 (Manuscripts & Rare)',
    category: 'Rare Manuscripts',
    totalCapacity: 80,
    currentOccupancy: 65,
    status: 'Under Maintenance'
  }
];

export const MOCK_LIBRARIAN_ALERTS: LibrarianOperationalAlert[] = [
  {
    id: 'ALT-01',
    title: '4 Books Severely Overdue (>14 Days)',
    description: 'Borrowers have not responded to 1st reminder. Final notice and account suspension pending.',
    severity: 'high',
    category: 'overdue',
    actionLabel: 'Send Final Notice',
    timestamp: '20 mins ago',
    resolved: false
  },
  {
    id: 'ALT-02',
    title: 'Reservation Pickup Expiring in 4 Hours',
    description: 'Book "Deep Learning" reserved for Marcus Chen will expire at 5:00 PM today.',
    severity: 'medium',
    category: 'hold_expiring',
    actionLabel: 'Call / SMS Member',
    timestamp: '1 hour ago',
    resolved: false
  },
  {
    id: 'ALT-03',
    title: 'Zero Physical Copies Available for Clean Code',
    description: 'All 8 copies are currently checked out. 3 students are on the hold queue.',
    severity: 'medium',
    category: 'stock',
    actionLabel: 'Request Additional Copies',
    timestamp: '2 hours ago',
    resolved: false
  },
  {
    id: 'ALT-04',
    title: '3 New Member Applications Pending Verification',
    description: 'Visiting scholars and graduate students submitted ID proofs for library card issuance.',
    severity: 'low',
    category: 'verification',
    actionLabel: 'Verify ID Proofs',
    timestamp: '3 hours ago',
    resolved: false
  }
];

export const MOCK_LIBRARIAN_TODAY_ACTIVITIES: LibrarianActivityItem[] = [
  {
    id: 'ACT-01',
    type: 'issue',
    title: 'Book Issued: Designing Data-Intensive Applications',
    description: 'Issued to Alex Morgan (LIB-STU-2025-001) • Due on Feb 24',
    time: '10:42 AM',
    user: 'Eleanor Vance',
    badge: 'Issue'
  },
  {
    id: 'ACT-02',
    type: 'return',
    title: 'Book Returned: Deep Learning',
    description: 'Returned in Good condition • Routed to Reservation Shelf Hold-04 for Marcus Chen',
    time: '10:15 AM',
    user: 'Eleanor Vance',
    badge: 'Return & Hold'
  },
  {
    id: 'ACT-03',
    type: 'fine_collected',
    title: 'Fine Collected: $2.00 via Library Wallet',
    description: 'Alex Morgan • Reason: Late Return Penalty (Receipt #RCP-8840)',
    time: '09:55 AM',
    user: 'Eleanor Vance',
    badge: 'Payment'
  },
  {
    id: 'ACT-04',
    type: 'new_member',
    title: 'New Member Registered: Claire Beauchamp',
    description: 'Membership ID: LIB-VIS-2026-009 (Visitor) • Barcode BC-MEM-1006',
    time: '09:30 AM',
    user: 'James Sterling',
    badge: 'Member'
  },
  {
    id: 'ACT-05',
    type: 'reservation',
    title: 'New Reservation Placed: Artificial Intelligence',
    description: 'Queued position #2 for Alex Morgan • Priority Normal',
    time: '09:12 AM',
    user: 'Self-Service Portal',
    badge: 'Reservation'
  },
  {
    id: 'ACT-06',
    type: 'digital_access',
    title: 'Digital Resource Downloaded: Quantum Computing Lab Paper',
    description: 'Dr. Evelyn Reed accessed PDF (34.2 MB) from Physics Faculty',
    time: '08:45 AM',
    user: 'System Log',
    badge: 'Digital'
  }
];
