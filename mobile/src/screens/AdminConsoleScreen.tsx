import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { Book, UserRole } from '../types';
import { COLORS } from '../theme';

type AdminSection =
  | 'overview'
  | 'catalog'
  | 'categories'
  | 'authors'
  | 'users'
  | 'digital_resources'
  | 'reading_management'
  | 'ai_config'
  | 'roles_permissions'
  | 'audit_logs'
  | 'settings';

interface AdminConsoleScreenProps {
  navigation: any;
  initialSection?: AdminSection;
}

export const AdminConsoleScreen: React.FC<AdminConsoleScreenProps> = ({
  navigation,
  initialSection = 'overview',
}) => {
  const {
    currentUser,
    books,
    usersList,
    categories,
    authors,
    digitalResources,
    borrowRecords,
    auditLogs,
    adminConfig,
    apiUrl,
    serverReachable,
    databaseConnected,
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
    returnBorrowRecord,
    renewBorrowRecord,
    updateServerUrl,
    syncWithServer,
    switchRole,
    logout,
    logAudit,
  } = useMobileApp();

  const [activeSection, setActiveSection] = useState<AdminSection>(initialSection);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [liveTime, setLiveTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Modals
  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookCategory, setBookCategory] = useState('Technology');
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookCopies, setBookCopies] = useState('5');

  const [showUserModal, setShowUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserDept, setNewUserDept] = useState('Computer Science');
  const [newUserRole, setNewUserRole] = useState<UserRole>('student');

  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const [showQuickAddCat, setShowQuickAddCat] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [showQuickAddAuthor, setShowQuickAddAuthor] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('Professor & Author');
  const [authorAffil, setAuthorAffil] = useState('University Faculty');

  const [showQuickAddRes, setShowQuickAddRes] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resCategory, setResCategory] = useState('Technology');
  const [resFormat, setResFormat] = useState('PDF');

  const [serverInput, setServerInput] = useState(apiUrl);

  useEffect(() => {
    const tick = () => {
      setLiveTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const activeLoans = borrowRecords.filter(
    (r) => r.status === 'active' || r.status === 'overdue'
  );
  const overdueLoans = borrowRecords.filter((r) => r.status === 'overdue');
  const totalCopies = books.reduce((s, b) => s + (b.totalCopies || 0), 0);
  const availableCopies = books.reduce((s, b) => s + (b.availableCopies || 0), 0);
  const currentlyBorrowed = Math.max(0, totalCopies - availableCopies);

  const navItems: {
    id: AdminSection;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    badge?: string;
  }[] = [
    { id: 'overview', label: 'Overview & Metrics', icon: 'grid-outline' },
    { id: 'catalog', label: 'Book Management', icon: 'book-outline', badge: `${books.length}` },
    { id: 'categories', label: 'Category Management', icon: 'folder-open-outline', badge: `${categories.length}` },
    { id: 'authors', label: 'Author Management', icon: 'create-outline', badge: `${authors.length}` },
    { id: 'users', label: 'User Management', icon: 'people-outline', badge: `${usersList.length}` },
    { id: 'digital_resources', label: 'Digital Resources', icon: 'document-text-outline', badge: `${digitalResources.length}` },
    { id: 'reading_management', label: 'Reading & Loans', icon: 'repeat-outline', badge: `${activeLoans.length}` },
    { id: 'ai_config', label: 'AI & Policy Config', icon: 'sparkles-outline', badge: 'AI' },
    { id: 'roles_permissions', label: 'Roles & RBAC', icon: 'key-outline', badge: 'RBAC' },
    { id: 'audit_logs', label: 'Activity Logs', icon: 'shield-checkmark-outline', badge: 'LIVE' },
    { id: 'settings', label: 'System Settings', icon: 'settings-outline' },
  ];

  const openAddBook = () => {
    setEditingBook(null);
    setBookTitle('');
    setBookAuthor('');
    setBookCategory('Technology');
    setBookIsbn(`978-0${Math.floor(100000000 + Math.random() * 900000000)}`);
    setBookCopies('5');
    setShowBookModal(true);
  };

  const openEditBook = (book: Book) => {
    setEditingBook(book);
    setBookTitle(book.title);
    setBookAuthor(book.author);
    setBookCategory(book.category);
    setBookIsbn(book.isbn);
    setBookCopies(String(book.totalCopies));
    setShowBookModal(true);
  };

  const handleSaveBook = async () => {
    if (!bookTitle.trim() || !bookAuthor.trim()) {
      Alert.alert('Required', 'Please enter book title and author.');
      return;
    }
    const copies = Math.max(1, parseInt(bookCopies, 10) || 5);
    if (editingBook) {
      await updateBook(editingBook.id, {
        title: bookTitle.trim(),
        author: bookAuthor.trim(),
        category: bookCategory.trim() || 'Technology',
        isbn: bookIsbn.trim(),
        totalCopies: copies,
      });
      Alert.alert('Updated', `"${bookTitle}" saved.`);
    } else {
      await addBook({
        title: bookTitle.trim(),
        author: bookAuthor.trim(),
        category: bookCategory.trim() || 'Technology',
        isbn: bookIsbn.trim() || '978-0000000000',
        publisher: 'University Press',
        publishYear: 2026,
        pages: 380,
        coverUrl:
          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
        description:
          'Registered from SmartLibrary Mobile Admin Console with full digital catalog metadata.',
        rating: 4.9,
        reviewCount: 1,
        isAvailable: true,
        availableCopies: copies,
        totalCopies: copies,
        format: 'ebook',
        tags: [bookCategory.trim() || 'Academic', 'Research'],
        difficulty: 'Intermediate',
        locationShelf: 'Main Stack A-1',
      });
      Alert.alert('Book Added', `"${bookTitle}" added to catalog.`);
    }
    setShowBookModal(false);
  };

  const handleSaveUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      Alert.alert('Required', 'Enter full name and email.');
      return;
    }
    addUser({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      department: newUserDept,
    });
    setNewUserName('');
    setNewUserEmail('');
    setShowUserModal(false);
    Alert.alert('User Created', `${newUserName} added with ${newUserRole.toUpperCase()} role.`);
  };

  const handleSendBroadcast = () => {
    if (!broadcastTitle.trim()) return;
    logAudit('System Broadcast Dispatched', broadcastTitle.trim(), 'info');
    setBroadcastTitle('');
    setBroadcastMsg('');
    setShowBroadcastModal(false);
    Alert.alert('Broadcast Sent', 'Announcement dispatched to all active library portals.');
  };

  const renderOverview = () => {
    const kpiCards: {
      label: string;
      value: string;
      change: string;
      badge: string;
      section: AdminSection;
    }[] = [
      { label: 'Total Users', value: '14,280', change: '+14.2% MoM', badge: 'Active Base', section: 'users' },
      { label: 'Active Users', value: '8,940', change: '63% online', badge: 'DAU/MAU', section: 'users' },
      { label: 'Total Books', value: `${books.length}`, change: 'Catalog titles', badge: 'Inventory', section: 'catalog' },
      { label: 'Digital Resources', value: `${digitalResources.length}`, change: 'E-Books & PDF', badge: 'E-Library', section: 'digital_resources' },
      { label: 'Currently Borrowed', value: `${currentlyBorrowed || activeLoans.length}`, change: 'Active loans', badge: 'Circulation', section: 'reading_management' },
      { label: 'Overdue Alerts', value: `${overdueLoans.length}`, change: 'Needs review', badge: 'Fines', section: 'reading_management' },
      { label: 'Total Authors', value: `${authors.length}`, change: 'Faculty & authors', badge: 'Authors', section: 'authors' },
      { label: 'Total Categories', value: `${categories.length}`, change: 'Domains', badge: 'Taxonomy', section: 'categories' },
    ];

    return (
      <View style={styles.sectionStack}>
        {/* Quick Admin Actions Row */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <TouchableOpacity style={styles.quickActionBlack} onPress={openAddBook}>
            <Ionicons name="add-circle-outline" size={16} color={COLORS.white} />
            <Text style={styles.quickActionBlackText}>Add Book</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionOutline} onPress={() => setShowUserModal(true)}>
            <Ionicons name="person-add-outline" size={16} color={COLORS.black} />
            <Text style={styles.quickActionOutlineText}>Add User</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionOutline} onPress={() => setShowBroadcastModal(true)}>
            <Ionicons name="megaphone-outline" size={16} color={COLORS.black} />
            <Text style={styles.quickActionOutlineText}>Broadcast</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionOutline}
            onPress={() => navigation.navigate('Scanner')}
          >
            <Ionicons name="qr-code-outline" size={16} color={COLORS.black} />
            <Text style={styles.quickActionOutlineText}>Scan ISBN</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* KPI Cards Grid (matching AdminKpiCards.tsx) */}
        <Text style={styles.blockTitle}>Executive KPI Metrics</Text>
        <View style={styles.kpiGrid}>
          {kpiCards.map((k) => (
            <TouchableOpacity
              key={k.label}
              style={styles.kpiCard}
              onPress={() => setActiveSection(k.section)}
            >
              <View style={styles.kpiCardTop}>
                <Text style={styles.kpiBadge}>{k.badge}</Text>
                <Ionicons name="arrow-up-outline" size={14} color={COLORS.black} />
              </View>
              <Text style={styles.kpiVal}>{k.value}</Text>
              <Text style={styles.kpiLbl}>{k.label}</Text>
              <Text style={styles.kpiChg}>{k.change}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Library & User Telemetry Panels */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Library Inventory Telemetry</Text>
          <View style={styles.statRow}>
            <Text style={styles.statKey}>Total Physical & Digital Copies</Text>
            <Text style={styles.statVal}>{totalCopies}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statKey}>Available Copies On Shelf</Text>
            <Text style={styles.statVal}>{availableCopies}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statKey}>Active Circulation Loans</Text>
            <Text style={styles.statVal}>{activeLoans.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statKey}>Reading Completion Rate</Text>
            <Text style={styles.statVal}>84.6%</Text>
          </View>
        </View>

        {/* Popular Books */}
        <View style={styles.panelCard}>
          <View style={styles.panelHeadRow}>
            <Text style={styles.panelTitle}>Popular Catalog Titles</Text>
            <TouchableOpacity onPress={() => setActiveSection('catalog')}>
              <Text style={styles.panelLink}>Manage All →</Text>
            </TouchableOpacity>
          </View>
          {books.slice(0, 4).map((b) => (
            <TouchableOpacity
              key={b.id}
              style={styles.miniRow}
              onPress={() => navigation.navigate('BookDetails', { bookId: b.id })}
            >
              <Image source={{ uri: b.coverUrl }} style={styles.miniThumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.miniTitle} numberOfLines={1}>{b.title}</Text>
                <Text style={styles.miniSub}>{b.author} • {b.category}</Text>
              </View>
              <Text style={styles.miniBadge}>{b.availableCopies}/{b.totalCopies}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Audit Feed */}
        <View style={styles.panelCard}>
          <View style={styles.panelHeadRow}>
            <Text style={styles.panelTitle}>Live Audit Activity</Text>
            <TouchableOpacity onPress={() => setActiveSection('audit_logs')}>
              <Text style={styles.panelLink}>All Logs →</Text>
            </TouchableOpacity>
          </View>
          {auditLogs.slice(0, 4).map((log) => (
            <View key={log.id} style={styles.auditRow}>
              <View
                style={[
                  styles.auditDot,
                  { backgroundColor: log.status === 'warning' ? COLORS.warning : COLORS.black },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.auditEvent}>{log.event}</Text>
                <Text style={styles.auditTarget}>{log.target} • {log.time}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderCatalog = () => {
    const q = searchQuery.toLowerCase();
    const list = books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q)
    );
    return (
      <View style={styles.sectionStack}>
        <View style={styles.panelHeadRow}>
          <Text style={styles.blockTitle}>Book Management ({list.length})</Text>
          <TouchableOpacity style={styles.quickActionBlack} onPress={openAddBook}>
            <Ionicons name="add" size={16} color={COLORS.white} />
            <Text style={styles.quickActionBlackText}>Add Book</Text>
          </TouchableOpacity>
        </View>
        {list.map((b) => (
          <View key={b.id} style={styles.itemCard}>
            <View style={styles.itemTop}>
              <Image source={{ uri: b.coverUrl }} style={styles.itemCover} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemBadge}>{b.category}</Text>
                <Text style={styles.itemTitle}>{b.title}</Text>
                <Text style={styles.itemSub}>{b.author} • ISBN {b.isbn}</Text>
                <Text style={styles.itemMeta}>
                  Copies: {b.availableCopies}/{b.totalCopies} • {b.format.toUpperCase()}
                </Text>
              </View>
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => navigation.navigate('BookDetails', { bookId: b.id })}
              >
                <Text style={styles.smallOutlineText}>Inspect</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallOutlineBtn} onPress={() => openEditBook(b)}>
                <Text style={styles.smallOutlineText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallDangerBtn}
                onPress={() =>
                  Alert.alert('Delete Book', `Remove "${b.title}"?`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => deleteBook(b.id) },
                  ])
                }
              >
                <Text style={styles.smallDangerText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderUsers = () => {
    const q = searchQuery.toLowerCase();
    const list = usersList.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.membershipId.toLowerCase().includes(q)
    );
    return (
      <View style={styles.sectionStack}>
        <View style={styles.panelHeadRow}>
          <Text style={styles.blockTitle}>User Management ({list.length})</Text>
          <TouchableOpacity style={styles.quickActionBlack} onPress={() => setShowUserModal(true)}>
            <Ionicons name="person-add" size={15} color={COLORS.white} />
            <Text style={styles.quickActionBlackText}>Add User</Text>
          </TouchableOpacity>
        </View>
        {list.map((u) => (
          <View key={u.id} style={styles.itemCard}>
            <View style={styles.itemTop}>
              <Image source={{ uri: u.avatar }} style={styles.userAvatar} />
              <View style={{ flex: 1 }}>
                <View style={styles.panelHeadRow}>
                  <Text style={styles.itemTitle}>{u.name}</Text>
                  <Text
                    style={[
                      styles.roleTag,
                      {
                        backgroundColor:
                          u.status === 'suspended' ? COLORS.dangerLight : COLORS.black,
                        color: u.status === 'suspended' ? COLORS.danger : COLORS.white,
                      },
                    ]}
                  >
                    {u.role.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.itemSub}>{u.email}</Text>
                <Text style={styles.itemMeta}>
                  {u.membershipId} • {u.department}
                </Text>
              </View>
            </View>
            <View style={styles.itemActions}>
              {(['student', 'librarian', 'admin'] as UserRole[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.smallOutlineBtn,
                    u.role === r && { backgroundColor: COLORS.black },
                  ]}
                  onPress={() => updateUserRole(u.id, r)}
                >
                  <Text
                    style={[
                      styles.smallOutlineText,
                      u.role === r && { color: COLORS.white },
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.smallDangerBtn}
                onPress={() => toggleUserStatus(u.id)}
              >
                <Text style={styles.smallDangerText}>
                  {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderCategories = () => (
    <View style={styles.sectionStack}>
      <View style={styles.panelHeadRow}>
        <Text style={styles.blockTitle}>Category Management ({categories.length})</Text>
        <TouchableOpacity style={styles.quickActionBlack} onPress={() => setShowQuickAddCat(true)}>
          <Ionicons name="add" size={16} color={COLORS.white} />
          <Text style={styles.quickActionBlackText}>Add Category</Text>
        </TouchableOpacity>
      </View>
      {categories.map((c) => (
        <View key={c.id} style={styles.itemCard}>
          <View style={styles.panelHeadRow}>
            <Text style={styles.itemTitle}>{c.name}</Text>
            <TouchableOpacity onPress={() => toggleCategoryStatus(c.id)}>
              <Text
                style={[
                  styles.roleTag,
                  {
                    backgroundColor: c.isActive ? COLORS.black : COLORS.slate100,
                    color: c.isActive ? COLORS.white : COLORS.black,
                  },
                ]}
              >
                {c.isActive ? 'ACTIVE' : 'HIDDEN'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.itemSub}>{c.shortDescription}</Text>
          <Text style={styles.itemMeta}>
            {c.bookCount.toLocaleString()} titles • {c.avgRating}★ avg rating
          </Text>
        </View>
      ))}
    </View>
  );

  const renderAuthors = () => (
    <View style={styles.sectionStack}>
      <View style={styles.panelHeadRow}>
        <Text style={styles.blockTitle}>Author Management ({authors.length})</Text>
        <TouchableOpacity style={styles.quickActionBlack} onPress={() => setShowQuickAddAuthor(true)}>
          <Ionicons name="add" size={16} color={COLORS.white} />
          <Text style={styles.quickActionBlackText}>Add Author</Text>
        </TouchableOpacity>
      </View>
      {authors.map((a) => (
        <View key={a.id} style={styles.itemCard}>
          <Text style={styles.itemTitle}>{a.name}</Text>
          <Text style={styles.itemSub}>{a.role} • {a.affiliation}</Text>
          <Text style={styles.itemMeta}>
            {a.totalBooks} books • {a.rating}★ rating
          </Text>
        </View>
      ))}
    </View>
  );

  const renderDigitalResources = () => (
    <View style={styles.sectionStack}>
      <View style={styles.panelHeadRow}>
        <Text style={styles.blockTitle}>Digital Resources ({digitalResources.length})</Text>
        <TouchableOpacity style={styles.quickActionBlack} onPress={() => setShowQuickAddRes(true)}>
          <Ionicons name="cloud-upload-outline" size={15} color={COLORS.white} />
          <Text style={styles.quickActionBlackText}>Upload</Text>
        </TouchableOpacity>
      </View>
      {digitalResources.map((r) => (
        <View key={r.id} style={styles.itemCard}>
          <View style={styles.panelHeadRow}>
            <Text style={[styles.itemTitle, { flex: 1 }]}>{r.title}</Text>
            <TouchableOpacity onPress={() => toggleResourceStatus(r.id)}>
              <Text style={styles.roleTag}>{r.status.toUpperCase()}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.itemSub}>
            {r.category} • {r.fileFormat} ({r.fileSize})
          </Text>
          <Text style={styles.itemMeta}>
            {r.viewsCount} views • {r.downloadsCount} downloads
          </Text>
        </View>
      ))}
    </View>
  );

  const renderLoans = () => (
    <View style={styles.sectionStack}>
      <Text style={styles.blockTitle}>Reading & Loans ({borrowRecords.length})</Text>
      {borrowRecords.map((r) => (
        <View key={r.id} style={styles.itemCard}>
          <View style={styles.panelHeadRow}>
            <Text style={[styles.itemTitle, { flex: 1 }]}>{r.bookTitle}</Text>
            <Text
              style={[
                styles.roleTag,
                {
                  backgroundColor:
                    r.status === 'overdue'
                      ? COLORS.dangerLight
                      : r.status === 'returned'
                      ? COLORS.slate100
                      : COLORS.black,
                  color:
                    r.status === 'overdue'
                      ? COLORS.danger
                      : r.status === 'returned'
                      ? COLORS.black
                      : COLORS.white,
                },
              ]}
            >
              {r.status.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.itemSub}>{r.userName} ({r.userEmail})</Text>
          <Text style={styles.itemMeta}>
            Due: {new Date(r.dueDate).toLocaleDateString()} • Renewals: {r.renewalCount}/2
          </Text>
          {r.status !== 'returned' && (
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallBlackBtn}
                onPress={async () => {
                  const res = await returnBorrowRecord(r.id);
                  Alert.alert('Loan Updated', res.message);
                }}
              >
                <Text style={styles.smallBlackText}>Check In / Return</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={async () => {
                  const res = await renewBorrowRecord(r.id);
                  Alert.alert('Renewed', res.message);
                }}
              >
                <Text style={styles.smallOutlineText}>Renew +7d</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderAiConfig = () => (
    <View style={styles.sectionStack}>
      <Text style={styles.blockTitle}>AI & Circulation Policy Config</Text>
      <View style={styles.panelCard}>
        <Text style={styles.panelTitle}>AI Recommendation Weights</Text>
        <View style={styles.statRow}>
          <Text style={styles.statKey}>Semantic Similarity Weight</Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateAdminConfig({
                  aiSimilarityWeight: Math.max(10, adminConfig.aiSimilarityWeight - 5),
                })
              }
            >
              <Text style={styles.stepBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.statVal}>{adminConfig.aiSimilarityWeight}%</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateAdminConfig({
                  aiSimilarityWeight: Math.min(100, adminConfig.aiSimilarityWeight + 5),
                })
              }
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statKey}>Max Loan Duration (Days)</Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateAdminConfig({ maxLoanDays: Math.max(3, adminConfig.maxLoanDays - 1) })
              }
            >
              <Text style={styles.stepBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.statVal}>{adminConfig.maxLoanDays}d</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateAdminConfig({ maxLoanDays: Math.min(60, adminConfig.maxLoanDays + 1) })
              }
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statKey}>Semantic Re-ranking Enabled</Text>
          <Switch
            value={adminConfig.enableSemanticReranking}
            onValueChange={(v) => updateAdminConfig({ enableSemanticReranking: v })}
          />
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statKey}>Auto-Approve Hold Reservations</Text>
          <Switch
            value={adminConfig.autoApproveReservations}
            onValueChange={(v) => updateAdminConfig({ autoApproveReservations: v })}
          />
        </View>
      </View>
    </View>
  );

  const renderRbac = () => (
    <View style={styles.sectionStack}>
      <Text style={styles.blockTitle}>Roles & RBAC Matrix</Text>
      {[
        {
          role: 'ADMIN (ROOT)',
          perms: 'Full catalog CRUD, user governance, RBAC policies, audit logs, AI config',
        },
        {
          role: 'LIBRARIAN (STAFF)',
          perms: 'Issue/return loans, ISBN barcode checkout, overdue fines, reservations',
        },
        {
          role: 'STUDENT (READER)',
          perms: 'Browse catalog, borrow physical copies, offline reader, bookmarks & TTS',
        },
      ].map((r) => (
        <View key={r.role} style={styles.itemCard}>
          <Text style={styles.itemTitle}>{r.role}</Text>
          <Text style={styles.itemSub}>{r.perms}</Text>
        </View>
      ))}
    </View>
  );

  const renderAuditLogs = () => (
    <View style={styles.sectionStack}>
      <Text style={styles.blockTitle}>System Activity Logs ({auditLogs.length})</Text>
      {auditLogs.map((l) => (
        <View key={l.id} style={styles.itemCard}>
          <View style={styles.panelHeadRow}>
            <Text style={styles.itemBadge}>{l.id}</Text>
            <Text style={styles.itemMeta}>{l.time}</Text>
          </View>
          <Text style={styles.itemTitle}>{l.event}</Text>
          <Text style={styles.itemSub}>{l.target}</Text>
          <Text style={styles.itemMeta}>Actor: {l.actor}</Text>
        </View>
      ))}
    </View>
  );

  const renderSettings = () => (
    <View style={styles.sectionStack}>
      <Text style={styles.blockTitle}>System Settings & Console Session</Text>
      <View style={styles.panelCard}>
        <Text style={styles.panelTitle}>Switch Active Portal View</Text>
        <View style={styles.itemActions}>
          {(['admin', 'librarian', 'student'] as UserRole[]).map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.smallOutlineBtn,
                currentUser?.role === r && { backgroundColor: COLORS.black },
              ]}
              onPress={() => switchRole(r)}
            >
              <Text
                style={[
                  styles.smallOutlineText,
                  currentUser?.role === r && { color: COLORS.white },
                ]}
              >
                {r.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.panelCard}>
        <Text style={styles.panelTitle}>Express Backend Server Sync</Text>
        <Text style={styles.itemSub}>
          Status:{' '}
          {serverReachable
            ? databaseConnected
              ? 'Express + PostgreSQL Online'
              : 'Express Online (Offline Catalog)'
            : 'Offline Mode'}
        </Text>
        <TextInput
          style={styles.modalInput}
          value={serverInput}
          onChangeText={setServerInput}
          autoCapitalize="none"
        />
        <View style={styles.itemActions}>
          <TouchableOpacity
            style={styles.smallOutlineBtn}
            onPress={async () => {
              const r = await updateServerUrl(serverInput);
              Alert.alert(
                r.reachable ? 'Connected' : 'Unreachable',
                r.databaseConnected ? 'PostgreSQL synced!' : 'Using offline catalog fallback.'
              );
            }}
          >
            <Text style={styles.smallOutlineText}>Save & Test</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBlackBtn} onPress={syncWithServer}>
            <Text style={styles.smallBlackText}>Sync Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={18} color={COLORS.white} />
        <Text style={styles.logoutBtnText}>Logout Admin Console</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top AdminHeader matching AdminHeader.tsx */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIconBtn} onPress={() => setDrawerOpen(true)}>
          <Ionicons name="menu" size={22} color={COLORS.black} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.headerBrand}>SmartLibrary Admin</Text>
            <Text style={styles.rootPill}>ROOT</Text>
          </View>
          <Text style={styles.headerClock}>
            {liveTime} • {currentUser?.name}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBlackBtn} onPress={openAddBook}>
          <Ionicons name="add" size={18} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => setActiveSection('audit_logs')}
        >
          <Ionicons name="notifications-outline" size={19} color={COLORS.black} />
        </TouchableOpacity>
      </View>

      {/* Global Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color={COLORS.slate600} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search catalog, users, ISBN..."
          placeholderTextColor={COLORS.slate400}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={17} color={COLORS.slate600} />
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal Quick Section Tabs */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionPillsRow}
        >
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setActiveSection(item.id)}
                style={[styles.sectionPill, active && styles.sectionPillActive]}
              >
                <Text style={[styles.sectionPillText, active && styles.sectionPillTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.bodyScroll}>
        {activeSection === 'overview' && renderOverview()}
        {activeSection === 'catalog' && renderCatalog()}
        {activeSection === 'users' && renderUsers()}
        {activeSection === 'categories' && renderCategories()}
        {activeSection === 'authors' && renderAuthors()}
        {activeSection === 'digital_resources' && renderDigitalResources()}
        {activeSection === 'reading_management' && renderLoans()}
        {activeSection === 'ai_config' && renderAiConfig()}
        {activeSection === 'roles_permissions' && renderRbac()}
        {activeSection === 'audit_logs' && renderAuditLogs()}
        {activeSection === 'settings' && renderSettings()}
      </ScrollView>

      {/* Left Sidebar Drawer Modal matching AdminDashboardPage mobile drawer */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.drawerBackdrop}>
          <View style={styles.drawerPanel}>
            <View style={styles.drawerHead}>
              <Text style={styles.drawerTitle}>ADMINISTRATION</Text>
              <TouchableOpacity onPress={() => setDrawerOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.black} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ flex: 1 }}>
              {navItems.map((item) => {
                const active = activeSection === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.drawerItem, active && styles.drawerItemActive]}
                    onPress={() => {
                      setActiveSection(item.id);
                      setDrawerOpen(false);
                    }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={active ? COLORS.white : COLORS.black}
                    />
                    <Text style={[styles.drawerItemText, active && styles.drawerItemTextActive]}>
                      {item.label}
                    </Text>
                    {item.badge && (
                      <Text style={[styles.drawerBadge, active && styles.drawerBadgeActive]}>
                        {item.badge}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
              <Ionicons name="log-out-outline" size={18} color={COLORS.white} />
              <Text style={styles.logoutBtnText}>Logout Console</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* Add / Edit Book Modal */}
      <Modal visible={showBookModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{editingBook ? 'Edit Book' : 'Register New Book'}</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Book Title"
              value={bookTitle}
              onChangeText={setBookTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Author"
              value={bookAuthor}
              onChangeText={setBookAuthor}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Category (e.g. Technology)"
              value={bookCategory}
              onChangeText={setBookCategory}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="ISBN"
              value={bookIsbn}
              onChangeText={setBookIsbn}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Total Copies"
              value={bookCopies}
              onChangeText={setBookCopies}
              keyboardType="numeric"
            />
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowBookModal(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBlackBtn} onPress={handleSaveBook}>
                <Text style={styles.smallBlackText}>Save Book</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add User Modal */}
      <Modal visible={showUserModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Register New User</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name"
              value={newUserName}
              onChangeText={setNewUserName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Email Address"
              value={newUserEmail}
              onChangeText={setNewUserEmail}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Department"
              value={newUserDept}
              onChangeText={setNewUserDept}
            />
            <View style={[styles.itemActions, { marginBottom: 10 }]}>
              {(['student', 'librarian', 'admin'] as UserRole[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.smallOutlineBtn,
                    newUserRole === r && { backgroundColor: COLORS.black },
                  ]}
                  onPress={() => setNewUserRole(r)}
                >
                  <Text
                    style={[
                      styles.smallOutlineText,
                      newUserRole === r && { color: COLORS.white },
                    ]}
                  >
                    {r.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowUserModal(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBlackBtn} onPress={handleSaveUser}>
                <Text style={styles.smallBlackText}>Create User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Broadcast Modal */}
      <Modal visible={showBroadcastModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>System Broadcast</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Notification Title"
              value={broadcastTitle}
              onChangeText={setBroadcastTitle}
            />
            <TextInput
              style={[styles.modalInput, { height: 70 }]}
              placeholder="Message to students and staff..."
              value={broadcastMsg}
              onChangeText={setBroadcastMsg}
              multiline
            />
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowBroadcastModal(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBlackBtn} onPress={handleSendBroadcast}>
                <Text style={styles.smallBlackText}>Dispatch</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick Add Category */}
      <Modal visible={showQuickAddCat} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Category</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Category Name"
              value={catName}
              onChangeText={setCatName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Short Description"
              value={catDesc}
              onChangeText={setCatDesc}
            />
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowQuickAddCat(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallBlackBtn}
                onPress={() => {
                  if (!catName.trim()) return;
                  addCategory({ name: catName, shortDescription: catDesc });
                  setCatName('');
                  setCatDesc('');
                  setShowQuickAddCat(false);
                }}
              >
                <Text style={styles.smallBlackText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick Add Author */}
      <Modal visible={showQuickAddAuthor} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Register Author</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Author Name"
              value={authorName}
              onChangeText={setAuthorName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Role / Title"
              value={authorRole}
              onChangeText={setAuthorRole}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Affiliation"
              value={authorAffil}
              onChangeText={setAuthorAffil}
            />
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowQuickAddAuthor(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallBlackBtn}
                onPress={() => {
                  if (!authorName.trim()) return;
                  addAuthor({ name: authorName, role: authorRole, affiliation: authorAffil });
                  setAuthorName('');
                  setShowQuickAddAuthor(false);
                }}
              >
                <Text style={styles.smallBlackText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick Add Digital Resource */}
      <Modal visible={showQuickAddRes} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Upload Digital Resource</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Resource Title"
              value={resTitle}
              onChangeText={setResTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Category"
              value={resCategory}
              onChangeText={setResCategory}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Format (PDF / EPUB)"
              value={resFormat}
              onChangeText={setResFormat}
            />
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.smallOutlineBtn}
                onPress={() => setShowQuickAddRes(false)}
              >
                <Text style={styles.smallOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smallBlackBtn}
                onPress={() => {
                  if (!resTitle.trim()) return;
                  addDigitalResource({
                    title: resTitle,
                    category: resCategory,
                    fileFormat: resFormat,
                  });
                  setResTitle('');
                  setShowQuickAddRes(false);
                }}
              >
                <Text style={styles.smallBlackText}>Upload</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.black,
    backgroundColor: COLORS.white,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  headerBlackBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBrand: { fontSize: 16, fontWeight: '900', color: COLORS.black },
  rootPill: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.white,
    backgroundColor: COLORS.black,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  headerClock: { fontSize: 11, fontWeight: '700', color: COLORS.slate600, marginTop: 1 },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 10,
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
  },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.black },

  sectionPillsRow: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  sectionPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.black,
    backgroundColor: COLORS.white,
  },
  sectionPillActive: { backgroundColor: COLORS.black },
  sectionPillText: { fontSize: 12, fontWeight: '800', color: COLORS.black },
  sectionPillTextActive: { color: COLORS.white },

  bodyScroll: { padding: 14, paddingBottom: 34 },
  sectionStack: { gap: 12 },
  blockTitle: { fontSize: 17, fontWeight: '900', color: COLORS.black },

  quickActionBlack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.black,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  quickActionBlackText: { color: COLORS.white, fontSize: 12, fontWeight: '900' },
  quickActionOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: COLORS.black,
    backgroundColor: COLORS.white,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  quickActionOutlineText: { color: COLORS.black, fontSize: 12, fontWeight: '900' },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '48%',
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 16,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  kpiCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiBadge: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.black,
    backgroundColor: COLORS.slate100,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  kpiVal: { fontSize: 22, fontWeight: '900', color: COLORS.black, marginTop: 8 },
  kpiLbl: { fontSize: 12, fontWeight: '800', color: COLORS.black, marginTop: 2 },
  kpiChg: { fontSize: 10, fontWeight: '700', color: COLORS.slate600, marginTop: 2 },

  panelCard: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 18,
    padding: 14,
    backgroundColor: COLORS.white,
    gap: 10,
  },
  panelHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  panelTitle: { fontSize: 15, fontWeight: '900', color: COLORS.black },
  panelLink: { fontSize: 12, fontWeight: '800', color: COLORS.black, textDecorationLine: 'underline' },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  statKey: { fontSize: 12, fontWeight: '700', color: COLORS.slate600 },
  statVal: { fontSize: 13, fontWeight: '900', color: COLORS.black },

  miniRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniThumb: { width: 38, height: 50, borderRadius: 6, backgroundColor: COLORS.slate100 },
  miniTitle: { fontSize: 13, fontWeight: '800', color: COLORS.black },
  miniSub: { fontSize: 11, fontWeight: '600', color: COLORS.slate600 },
  miniBadge: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.black,
    borderWidth: 1.5,
    borderColor: COLORS.black,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },

  auditRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  auditDot: { width: 8, height: 8, borderRadius: 4 },
  auditEvent: { fontSize: 12, fontWeight: '800', color: COLORS.black },
  auditTarget: { fontSize: 11, fontWeight: '600', color: COLORS.slate600 },

  itemCard: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 16,
    padding: 14,
    backgroundColor: COLORS.white,
    gap: 8,
  },
  itemTop: { flexDirection: 'row', gap: 12 },
  itemCover: { width: 58, height: 82, borderRadius: 8, backgroundColor: COLORS.slate100 },
  userAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.slate100 },
  itemBadge: { fontSize: 10, fontWeight: '900', color: COLORS.slate600, textTransform: 'uppercase' },
  itemTitle: { fontSize: 14, fontWeight: '900', color: COLORS.black },
  itemSub: { fontSize: 12, fontWeight: '600', color: COLORS.slate600 },
  itemMeta: { fontSize: 11, fontWeight: '700', color: COLORS.slate400 },
  roleTag: {
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: COLORS.black,
    color: COLORS.white,
    overflow: 'hidden',
  },
  itemActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  smallOutlineBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.black,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: COLORS.white,
  },
  smallOutlineText: { fontSize: 11, fontWeight: '800', color: COLORS.black },
  smallBlackBtn: {
    backgroundColor: COLORS.black,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  smallBlackText: { fontSize: 11, fontWeight: '800', color: COLORS.white },
  smallDangerBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: COLORS.dangerLight,
  },
  smallDangerText: { fontSize: 11, fontWeight: '800', color: COLORS.danger },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 15, fontWeight: '900', color: COLORS.black },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.black,
    borderRadius: 13,
    paddingVertical: 13,
    marginTop: 8,
  },
  logoutBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '900' },

  drawerBackdrop: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.5)' },
  drawerPanel: {
    width: 280,
    backgroundColor: COLORS.white,
    borderRightWidth: 2,
    borderRightColor: COLORS.black,
    padding: 16,
    paddingTop: 46,
  },
  drawerHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.black,
    paddingBottom: 12,
    marginBottom: 12,
  },
  drawerTitle: { fontSize: 14, fontWeight: '900', color: COLORS.black },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 13,
    marginBottom: 4,
  },
  drawerItemActive: { backgroundColor: COLORS.black },
  drawerItemText: { flex: 1, fontSize: 13, fontWeight: '800', color: COLORS.black },
  drawerItemTextActive: { color: COLORS.white },
  drawerBadge: {
    fontSize: 9,
    fontWeight: '900',
    backgroundColor: COLORS.black,
    color: COLORS.white,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  drawerBadgeActive: { backgroundColor: COLORS.white, color: COLORS.black },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 18,
  },
  modalBox: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.black,
    padding: 18,
    gap: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '900', color: COLORS.black, marginBottom: 4 },
  modalInput: {
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.black,
    backgroundColor: COLORS.white,
  },
});
