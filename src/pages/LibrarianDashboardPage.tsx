import React, { useState, useMemo } from 'react';
import {
  Home,
  BookOpen,
  Users,
  ArrowRightLeft,
  Bookmark,
  DollarSign,
  DoorOpen,
  Laptop,
  Bell,
  FileText,
  Plus,
  RotateCcw,
  Sparkles,
  QrCode,
  Search,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Shield,
  Clock,
  Calendar,
  Layers,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  Sliders,
  Send,
  UserCheck,
  Building2,
  ScanLine,
  ArrowUpRight
} from 'lucide-react';
import { Book, User } from '../types';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { LibrarianHeader } from '../components/librarian/LibrarianHeader';
import { LibrarianOverview } from '../components/librarian/LibrarianOverview';
import { LibrarianBookCatalog } from '../components/librarian/LibrarianBookCatalog';
import { LibrarianMemberManagement } from '../components/librarian/LibrarianMemberManagement';
import { LibrarianCirculation } from '../components/librarian/LibrarianCirculation';
import { LibrarianReservations } from '../components/librarian/LibrarianReservations';
import { LibrarianFines } from '../components/librarian/LibrarianFines';
import { LibrarianStudyRooms } from '../components/librarian/LibrarianStudyRooms';
import { LibrarianDigitalResources } from '../components/librarian/LibrarianDigitalResources';
import { LibrarianNotifications } from '../components/librarian/LibrarianNotifications';
import { LibrarianReports } from '../components/librarian/LibrarianReports';
import {
  MOCK_LIBRARIAN_CIRCULATION,
  MOCK_LIBRARIAN_MEMBERS,
  MOCK_LIBRARIAN_RESERVATIONS,
  MOCK_LIBRARIAN_FINES,
  MOCK_LIBRARIAN_STUDY_ROOMS,
  MOCK_LIBRARIAN_ALERTS
} from '../data/mockLibrarianModulesData';
import {
  PencilStampBadge,
  PencilCornerFlourish,
  PencilDraftingTools
} from '../components/common/PencilArtDecorations';

interface LibrarianDashboardPageProps {
  books?: Book[];
  onAddBook?: (book: Partial<Book>) => void;
  onUpdateBook?: (book: Book) => void;
  onDeleteBook?: (bookId: string) => void;
  currentUser?: User | null;
  onSwitchRole?: (role: 'user' | 'admin' | 'librarian') => void;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  navigate?: (route: string, param?: string) => void;
}

export type LibrarianSection =
  | 'overview'
  | 'circulation'
  | 'books'
  | 'members'
  | 'reservations'
  | 'fines'
  | 'study_rooms'
  | 'digital'
  | 'notifications'
  | 'reports';

export interface NavGroup {
  groupName: string;
  items: {
    id: LibrarianSection;
    label: string;
    description: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
  }[];
}

export const LibrarianDashboardPage: React.FC<LibrarianDashboardPageProps> = ({
  books: propBooks,
  onAddBook: propOnAddBook,
  onUpdateBook: propOnUpdateBook,
  onDeleteBook: propOnDeleteBook,
  currentUser: propCurrentUser,
  onSwitchRole: propOnSwitchRole,
  onShowToast: propOnShowToast,
  navigate
}) => {
  const {
    books: contextBooks = [],
    digitalResources = [],
    addBook,
    updateBook,
    deleteBook
  } = useLibrary();

  const {
    currentUser: authUser,
    currentRole,
    logout,
    switchRole
  } = useAuth();

  const { showToast } = useNotification();

  const books = propBooks || contextBooks;
  const currentUser = propCurrentUser || authUser;
  const onAddBook = propOnAddBook || ((b) => addBook(b as any));
  const onUpdateBook = propOnUpdateBook || ((b) => updateBook(b.id, b));
  const onDeleteBook = propOnDeleteBook || ((id) => deleteBook(id));
  const onSwitchRole = propOnSwitchRole || ((role) => switchRole(role));
  const onShowToast = propOnShowToast || ((msg, type) => showToast('Circulation Notice', msg, type));

  const [activeSection, setActiveSection] = useState<LibrarianSection>('overview');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [showBarcodeScannerModal, setShowBarcodeScannerModal] = useState(false);
  const [scanQuery, setScanQuery] = useState('');
  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Quick Action Handler
  const handleQuickAction = (action: string, payload?: any) => {
    if (action === 'add_book') {
      setActiveSection('books');
      onShowToast('Navigated to Book Catalog & Stacks', 'info');
    } else if (action === 'issue_book') {
      setActiveSection('circulation');
      onShowToast('Navigated to Circulation Desk for Book Loan', 'info');
    } else if (action === 'return_book') {
      setActiveSection('circulation');
      onShowToast('Navigated to Circulation Desk for Check-In & Returns', 'info');
    } else if (action === 'collect_fine') {
      setActiveSection('fines');
      onShowToast('Navigated to Fines & Payment Collection Desk', 'info');
    } else if (action === 'register_member' || action === 'add_member') {
      setActiveSection('members');
      onShowToast('Navigated to Member Directory & Registration', 'info');
    } else if (action === 'book_study_room') {
      setActiveSection('study_rooms');
      onShowToast('Navigated to Study Room & Space Reservations', 'info');
    } else if (action === 'scan_barcode' || action === 'barcode_scan') {
      setShowBarcodeScannerModal(true);
      setScanQuery('');
      setScanResult(null);
    } else if (action === 'print_labels') {
      setActiveSection('books');
      onShowToast('Select a book in the catalog to print spine labels & barcodes', 'info');
    } else if (action === 'send_reminder') {
      setActiveSection('notifications');
      onShowToast('Navigated to Communications & Overdue Notice Center', 'info');
    }
  };

  // Barcode / RFID Fast Lookup Simulation
  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanQuery.trim()) return;

    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const query = scanQuery.trim().toLowerCase();

      // Check in books
      const foundBook = books.find(
        b => b.isbn.toLowerCase().includes(query) ||
             b.title.toLowerCase().includes(query) ||
             b.id.toLowerCase().includes(query)
      );

      // Check in members
      const foundMember = MOCK_LIBRARIAN_MEMBERS.find(
        m => m.barcode.toLowerCase().includes(query) ||
             m.membershipId.toLowerCase().includes(query) ||
             m.name.toLowerCase().includes(query) ||
             m.rfidTag.toLowerCase().includes(query)
      );

      if (foundBook) {
        setScanResult({
          type: 'book',
          data: foundBook,
          message: `Book Identified: "${foundBook.title}" by ${foundBook.author}`
        });
        onShowToast(`Scanned: ${foundBook.title}`, 'success');
      } else if (foundMember) {
        setScanResult({
          type: 'member',
          data: foundMember,
          message: `Scholar Identified: ${foundMember.name} (${foundMember.membershipId})`
        });
        onShowToast(`Scanned Member: ${foundMember.name}`, 'success');
      } else {
        setScanResult({
          type: 'unknown',
          query: scanQuery,
          message: `No record matching barcode or identifier "${scanQuery}" in physical stacks or patron registry.`
        });
        onShowToast(`No match for "${scanQuery}"`, 'warning');
      }
    }, 450);
  };

  // Dynamic Badge Calculations
  const activeLoansCount = useMemo(() => {
    return MOCK_LIBRARIAN_CIRCULATION.filter(c => c.status === 'active' || c.status === 'overdue').length;
  }, []);

  const pendingHoldsCount = useMemo(() => {
    return MOCK_LIBRARIAN_RESERVATIONS.filter(r => r.status === 'waiting' || r.status === 'available_for_pickup').length;
  }, []);

  const unpaidFinesCount = useMemo(() => {
    return MOCK_LIBRARIAN_FINES.filter(f => f.status === 'unpaid').length;
  }, []);

  const activeRoomsCount = useMemo(() => {
    return MOCK_LIBRARIAN_STUDY_ROOMS.filter(r => r.status === 'active').length;
  }, []);

  const unreadAlertsCount = useMemo(() => {
    return MOCK_LIBRARIAN_ALERTS.filter(a => !a.resolved).length;
  }, []);

  // Categorized Sidebar Navigation Items
  const navGroups: NavGroup[] = [
    {
      groupName: 'Front Desk & Circulation',
      items: [
        {
          id: 'overview',
          label: 'Desk Overview',
          description: 'Live metrics, alerts & terminal status',
          icon: Home,
          badge: 'LIVE',
          badgeColor: 'bg-emerald-500 text-white'
        },
        {
          id: 'circulation',
          label: 'Circulation Desk',
          description: 'Issue, return, renew & condition check',
          icon: ArrowRightLeft,
          badge: activeLoansCount,
          badgeColor: 'bg-black text-white'
        },
        {
          id: 'reservations',
          label: 'Hold Shelves',
          description: 'Queue reservations & hold pickups',
          icon: Bookmark,
          badge: pendingHoldsCount,
          badgeColor: 'bg-amber-400 text-black'
        }
      ]
    },
    {
      groupName: 'Collection & Inventory',
      items: [
        {
          id: 'books',
          label: 'Book Stacks & Catalog',
          description: 'Physical inventory, barcodes & spine labels',
          icon: BookOpen,
          badge: books.length,
          badgeColor: 'bg-neutral-200 text-black'
        },
        {
          id: 'digital',
          label: 'Digital Resources',
          description: 'E-books, journals & research repository',
          icon: Laptop,
          badge: digitalResources.length || 8,
          badgeColor: 'bg-neutral-200 text-black'
        }
      ]
    },
    {
      groupName: 'Patron Services',
      items: [
        {
          id: 'members',
          label: 'Member Directory',
          description: 'Scholar registration, ID cards & limits',
          icon: Users,
          badge: MOCK_LIBRARIAN_MEMBERS.length,
          badgeColor: 'bg-neutral-200 text-black'
        },
        {
          id: 'fines',
          label: 'Fines & Payments',
          description: 'Late penalties, damage fees & receipts',
          icon: DollarSign,
          badge: unpaidFinesCount > 0 ? `${unpaidFinesCount} Due` : undefined,
          badgeColor: 'bg-rose-500 text-white'
        },
        {
          id: 'study_rooms',
          label: 'Study Rooms & Spaces',
          description: 'Room reservations & quiet zone scheduling',
          icon: DoorOpen,
          badge: `${Math.max(1, 8 - activeRoomsCount)} Free`,
          badgeColor: 'bg-neutral-200 text-black'
        }
      ]
    },
    {
      groupName: 'Operations & Compliance',
      items: [
        {
          id: 'notifications',
          label: 'Communications',
          description: 'Overdue broadcasts & member alerts',
          icon: Bell,
          badge: unreadAlertsCount > 0 ? `${unreadAlertsCount} Alerts` : undefined,
          badgeColor: 'bg-black text-white'
        },
        {
          id: 'reports',
          label: 'Reports & Audits',
          description: 'Circulation telemetry & CSV/JSON export',
          icon: FileText,
          badge: 'EXPORT',
          badgeColor: 'bg-neutral-100 text-neutral-800'
        }
      ]
    }
  ];

  // Active section metadata helper
  const currentSectionMeta = useMemo(() => {
    for (const group of navGroups) {
      const match = group.items.find(i => i.id === activeSection);
      if (match) return match;
    }
    return navGroups[0].items[0];
  }, [activeSection, navGroups]);

  return (
    <div className="h-screen text-slate-900 flex flex-col font-sans overflow-hidden">
      
      {/* Top Header */}
      <LibrarianHeader
        activeSection={activeSection}
        onNavigateSection={(sec) => setActiveSection(sec as LibrarianSection)}
        onQuickAction={handleQuickAction}
        onSwitchRole={onSwitchRole}
        onShowToast={onShowToast}
        navigate={navigate}
        onToggleMobileNav={() => setIsMobileNavOpen(!isMobileNavOpen)}
      />

      {/* Main Body with Persistent Sidebar and Content Area */}
      <div className="flex flex-1 w-full relative overflow-hidden">
        
        {/* Mobile Navigation Drawer Overlay */}
        {isMobileNavOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex pt-16 animate-in fade-in">
            <div className="w-80 max-w-[85vw] bg-white h-full border-r-2 border-black shadow-2xl overflow-y-auto p-4 flex flex-col justify-between">
              <div className="space-y-6">
                
                {/* Mobile Drawer Header */}
                <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-black text-sm uppercase tracking-wider">Librarian Portal</span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-400 text-black border border-black">
                        DESK-04
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 font-medium mt-0.5">Circulation & Stacks Console</p>
                  </div>
                  <button
                    onClick={() => setIsMobileNavOpen(false)}
                    className="p-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Scanner Launcher Button */}
                <button
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    setShowBarcodeScannerModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-black text-white text-xs font-extrabold shadow-sm hover:bg-neutral-800 transition-all border border-black cursor-pointer"
                >
                  <ScanLine className="w-4 h-4 text-amber-400" />
                  <span>Launch Barcode / RFID Scanner</span>
                </button>

                {/* Mobile Categorized Navigation Links */}
                <nav className="space-y-5">
                  {navGroups.map((group) => (
                    <div key={group.groupName} className="space-y-1.5">
                      <p className="px-2 text-[10px] font-black uppercase tracking-wider text-neutral-500">
                        {group.groupName}
                      </p>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeSection === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveSection(item.id);
                                setIsMobileNavOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                                isActive
                                  ? 'bg-black text-white border-black shadow-xs'
                                  : 'text-neutral-800 bg-white border-transparent hover:bg-neutral-100 hover:border-neutral-300'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-neutral-600'}`} />
                                <span className="text-left font-bold">{item.label}</span>
                              </div>
                              {item.badge !== undefined && (
                                <span
                                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                                    isActive
                                      ? 'bg-white text-black border-white'
                                      : item.badgeColor || 'bg-neutral-100 text-black border-neutral-300'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </nav>
              </div>

              {/* Mobile Drawer Bottom Shift Card */}
              <div className="pt-4 border-t-2 border-black space-y-3 mt-4">
                <div className="p-3 rounded-xl border border-black bg-neutral-50 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-extrabold text-xs shrink-0">
                    <UserCheck className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-black truncate">
                      {currentUser?.name || 'Eleanor Vance'}
                    </p>
                    <p className="text-[10px] text-neutral-600 font-mono">Shift: 08:00 - 16:00 EST</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setIsMobileNavOpen(false);
                      onSwitchRole('admin');
                    }}
                    className="py-2 px-2 text-[11px] font-bold border border-black rounded-lg bg-white hover:bg-neutral-100 flex items-center justify-center gap-1"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin View</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileNavOpen(false);
                      logout();
                      navigate?.('login');
                    }}
                    className="py-2 px-2 text-[11px] font-bold border border-rose-300 text-rose-700 rounded-lg bg-rose-50 hover:bg-rose-100 flex items-center justify-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="flex-1" onClick={() => setIsMobileNavOpen(false)} />
          </div>
        )}

        {/* Desktop Persistent Sidebar - Fixed to screen, completely non-scrollable */}
        <aside className="hidden md:flex w-72 lg:w-80 shrink-0 bg-white/75 backdrop-blur-xl border-r border-black/10 flex-col justify-between p-3.5 h-full overflow-hidden select-none z-20">
          <div className="space-y-3">
            
            {/* Sidebar Title / Terminal Indicator */}
            <div className="px-2 pt-0.5 pb-2 border-b border-black/10">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
                  Circulation Desk
                </span>
                <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 border border-amber-500/30 shadow-xs">
                  DESK-04
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                Front-Desk Stacks & Operations
              </p>
            </div>

            {/* Barcode / RFID Fast Scanner Shortcut Button */}
            <button
              onClick={() => {
                setShowBarcodeScannerModal(true);
                setScanQuery('');
                setScanResult(null);
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition-all border border-slate-900 shadow-sm cursor-pointer group"
              id="librarian-sidebar-barcode-btn"
            >
              <div className="flex items-center gap-2">
                <ScanLine className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>Barcode / RFID Scanner</span>
              </div>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                F2
              </span>
            </button>

            {/* Categorized Navigation Link Groups */}
            <nav className="space-y-2.5" aria-label="Librarian Desk Navigation">
              {navGroups.map((group) => (
                <div key={group.groupName} className="space-y-0.5">
                  <div className="px-2">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                      {group.groupName}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveSection(item.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                            isActive
                              ? 'bg-slate-900 text-white border-slate-900 shadow-md backdrop-blur-md'
                              : 'text-slate-800 bg-white/50 border-white/60 hover:bg-white hover:border-black/15'
                          }`}
                          id={`librarian-sidebar-link-${item.id}`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-600'}`} />
                            <span className="truncate text-xs">{item.label}</span>
                          </div>

                          {item.badge !== undefined && (
                            <span
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${
                                isActive
                                  ? 'bg-white/20 text-white border-white/30'
                                  : item.badgeColor || 'bg-white/80 text-slate-900 border-black/10'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Bottom Shift Officer & Quick Role Switcher Card */}
          <div className="pt-2.5 border-t border-black/10 space-y-2">
            
            {/* Shift Officer Info */}
            <div className="p-2 rounded-2xl border border-white/80 bg-white/70 backdrop-blur-md flex items-center gap-2.5 shadow-xs">
              <div className="w-7 h-7 rounded-xl bg-amber-400 text-slate-900 border border-amber-500/30 flex items-center justify-center font-extrabold text-xs shrink-0">
                <UserCheck className="w-4 h-4 text-slate-900" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900 truncate">
                    {currentUser?.name || 'Eleanor Vance'}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Duty Active" />
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Duty: Desk Circulation Lead</p>
              </div>
            </div>

            {/* Quick Switch Role & Sign Out */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onSwitchRole('admin')}
                className="flex-1 py-1.5 px-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md hover:bg-white text-[10px] font-bold text-slate-900 flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                title="Switch to Administrator Portal"
              >
                <Shield className="w-3 h-3" />
                <span>Admin View</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate?.('login');
                }}
                className="py-1.5 px-2.5 rounded-xl border border-rose-200 bg-rose-50/70 backdrop-blur-md hover:bg-rose-100 text-[10px] font-bold text-rose-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                title="Sign out of Terminal"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport - Full Screen Width, Only this area scrolls! */}
        <main className="flex-1 h-full min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto overflow-x-hidden scroll-smooth">
          
          {/* Top Breadcrumbs & Page Action Header */}
          <div className="bg-white rounded-2xl border-2 border-black p-4 sm:p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative">
            <div className="absolute top-2 right-2 hidden sm:block opacity-40">
              <PencilCornerFlourish position="top-right" className="w-5 h-5 text-black" />
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 mb-1">
                <span className="hover:underline cursor-pointer font-mono" onClick={() => setActiveSection('overview')}>Librarian Console</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-black font-extrabold font-mono">{currentSectionMeta.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-black text-black tracking-tight font-serif-scholarly">
                  {currentSectionMeta.label}
                </h1>
                <PencilStampBadge text="AUTHENTICATED TERMINAL" />
              </div>
              <p className="text-xs text-neutral-700 font-medium mt-0.5">
                {currentSectionMeta.description}
              </p>
            </div>

            {/* Fast Quick Buttons on Header */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleQuickAction('issue_book')}
                className="px-3.5 py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border border-black cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
                <span>Issue Book</span>
              </button>
              <button
                onClick={() => handleQuickAction('return_book')}
                className="px-3.5 py-2 bg-white hover:bg-neutral-100 text-black rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
                <span>Return Book</span>
              </button>
              <button
                onClick={() => handleQuickAction('add_book')}
                className="px-3.5 py-2 bg-white hover:bg-neutral-100 text-black rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all border-2 border-black cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-purple-600" />
                <span>Add Title</span>
              </button>
            </div>
          </div>

          {/* Render Active Sub-Page Component */}
          <div className="w-full">
            {activeSection === 'overview' && (
              <LibrarianOverview
                books={books}
                digitalResources={digitalResources}
                onNavigateSection={(sec) => setActiveSection(sec as LibrarianSection)}
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'circulation' && (
              <LibrarianCirculation
                books={books}
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'books' && (
              <LibrarianBookCatalog
                books={books}
                onAddBook={onAddBook}
                onUpdateBook={onUpdateBook}
                onDeleteBook={onDeleteBook}
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'members' && (
              <LibrarianMemberManagement
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'reservations' && (
              <LibrarianReservations
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'fines' && (
              <LibrarianFines
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'study_rooms' && (
              <LibrarianStudyRooms
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'digital' && (
              <LibrarianDigitalResources
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'notifications' && (
              <LibrarianNotifications
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}

            {activeSection === 'reports' && (
              <LibrarianReports
                onQuickAction={handleQuickAction}
                onShowToast={onShowToast}
              />
            )}
          </div>
        </main>
      </div>

      {/* Barcode & RFID Fast Lookup Modal */}
      {showBarcodeScannerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border-2 border-black rounded-3xl shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black text-amber-400 flex items-center justify-center">
                  <ScanLine className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-black">Laser Barcode & RFID Scanner</h3>
                  <p className="text-xs text-neutral-500 font-medium">Scan book barcode, ISBN, member badge or enter ID</p>
                </div>
              </div>
              <button
                onClick={() => setShowBarcodeScannerModal(false)}
                className="p-1.5 rounded-xl border border-neutral-300 hover:bg-neutral-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Virtual Scan Simulation Viewfinder */}
            <div className="relative bg-neutral-950 rounded-2xl p-6 text-center text-neutral-400 overflow-hidden border-2 border-neutral-800 flex flex-col items-center justify-center min-h-[140px]">
              <div className="absolute inset-x-8 top-1/2 h-0.5 bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.9)] animate-pulse" />
              <QrCode className="w-16 h-16 text-neutral-600 mb-2 opacity-50" />
              <p className="text-xs font-mono text-neutral-400 z-10">
                Optical sensor active • Ready to scan barcode or RFID badge
              </p>
            </div>

            {/* Scan Query Input Form */}
            <form onSubmit={handleScanSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                  Enter Barcode / ISBN / Scholar ID / RFID Tag
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={scanQuery}
                    onChange={(e) => setScanQuery(e.target.value)}
                    placeholder="e.g. 978-0132350884, BC-MEM-1001, RFID-983210-A"
                    className="w-full pl-9 pr-24 py-2.5 text-xs rounded-xl border-2 border-black bg-white focus:outline-none focus:ring-2 focus:ring-black font-mono font-bold"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={isScanning || !scanQuery.trim()}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 text-xs font-extrabold bg-black text-white rounded-lg hover:bg-neutral-800 disabled:opacity-50 transition-colors flex items-center gap-1"
                  >
                    {isScanning ? (
                      <span>Reading...</span>
                    ) : (
                      <>
                        <ScanLine className="w-3.5 h-3.5 text-amber-400" />
                        <span>Scan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Sample Quick Barcode Tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-neutral-500 font-bold">Quick test:</span>
                <button
                  type="button"
                  onClick={() => setScanQuery('978-0132350884')}
                  className="px-2 py-0.5 rounded-md bg-neutral-100 hover:bg-neutral-200 text-[10px] font-mono border border-neutral-300"
                >
                  Clean Code (ISBN)
                </button>
                <button
                  type="button"
                  onClick={() => setScanQuery('BC-MEM-1001')}
                  className="px-2 py-0.5 rounded-md bg-neutral-100 hover:bg-neutral-200 text-[10px] font-mono border border-neutral-300"
                >
                  Alex Morgan (Badge)
                </button>
                <button
                  type="button"
                  onClick={() => setScanQuery('978-0262033848')}
                  className="px-2 py-0.5 rounded-md bg-neutral-100 hover:bg-neutral-200 text-[10px] font-mono border border-neutral-300"
                >
                  Algorithms (ISBN)
                </button>
              </div>
            </form>

            {/* Scan Result Card */}
            {scanResult && (
              <div className="p-4 rounded-2xl border-2 border-black bg-neutral-50 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-black uppercase text-black">
                      {scanResult.type === 'book' ? 'Catalog Record Found' : scanResult.type === 'member' ? 'Member Record Found' : 'Scan Result'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black text-white">
                    {scanResult.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs font-bold text-neutral-800">
                  {scanResult.message}
                </p>

                {scanResult.type === 'book' && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200">
                    <button
                      onClick={() => {
                        setShowBarcodeScannerModal(false);
                        setActiveSection('books');
                      }}
                      className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800"
                    >
                      View in Catalog Stacks
                    </button>
                    <button
                      onClick={() => {
                        setShowBarcodeScannerModal(false);
                        setActiveSection('circulation');
                        onShowToast(`Loaded "${scanResult.data.title}" for Circulation Issue`, 'info');
                      }}
                      className="px-3 py-1.5 bg-amber-400 text-black border border-black text-xs font-bold rounded-xl hover:bg-amber-300"
                    >
                      Issue Loan
                    </button>
                  </div>
                )}

                {scanResult.type === 'member' && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200">
                    <button
                      onClick={() => {
                        setShowBarcodeScannerModal(false);
                        setActiveSection('members');
                      }}
                      className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800"
                    >
                      View Scholar Profile
                    </button>
                    <button
                      onClick={() => {
                        setShowBarcodeScannerModal(false);
                        setActiveSection('circulation');
                        onShowToast(`Member ${scanResult.data.name} selected for checkout`, 'info');
                      }}
                      className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600"
                    >
                      Checkout to Member
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowBarcodeScannerModal(false)}
                className="px-4 py-2 text-xs font-bold border-2 border-black rounded-xl hover:bg-neutral-100"
              >
                Close Scanner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t-2 border-black py-4 mt-auto w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-neutral-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-black font-bold">Smart Library Operating System v2.4 (Librarian Edition)</span>
          </div>
          <div>Circulation Terminal ID: DESK-04-NYC • Connected to Physical Stacks & Catalog Database</div>
        </div>
      </footer>

    </div>
  );
};
export default LibrarianDashboardPage;
