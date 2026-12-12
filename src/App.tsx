import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import { ReaderProvider, useReader } from './context/ReaderContext';
import { TaskGoalProvider } from './context/TaskGoalContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { AISmartSearchModal } from './components/search/AISmartSearchModal';
import { DigitalReader } from './components/reader/DigitalReader';

// Pages
import { HomePage } from './pages/HomePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { AuthorsPage } from './pages/AuthorsPage';
import { LibraryCatalogPage } from './pages/LibraryCatalogPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { MyLibraryPage } from './pages/MyLibraryPage';
import { ReadingTasksGoalsPage } from './pages/ReadingTasksGoalsPage';
import { ReadingAnalyticsPage } from './pages/ReadingAnalyticsPage';
import { AchievementsLeaderboardPage } from './pages/AchievementsLeaderboardPage';
import { AIRecommendationsPage } from './pages/AIRecommendationsPage';
import { DigitalResourcesPage } from './pages/DigitalResourcesPage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { AuthPages } from './pages/AuthPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LibrarianDashboardPage } from './pages/LibrarianDashboardPage';
import { StudentLoansPage } from './pages/StudentLoansPage';
import { StudentNotesPage } from './pages/StudentNotesPage';
import { StudentStudyGroupsPage } from './pages/StudentStudyGroupsPage';
import { StudentSettingsPage } from './pages/StudentSettingsPage';
import { PassVerificationPage } from './pages/PassVerificationPage';

// Helpers for parsing route from URL
const parseLocation = (): { route: string; param?: string } => {
  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');

  // Check query params first
  const roleParam = searchParams.get('role') || searchParams.get('portal');
  if (roleParam === 'student' || roleParam === 'librarian' || roleParam === 'admin') {
    return { route: `login-${roleParam}`, param: roleParam };
  }

  // Check path routes
  if (pathname === '/login/student' || pathname === '/login-student' || hash === 'login-student' || hash === 'student') {
    return { route: 'login-student', param: 'student' };
  }
  if (pathname === '/login/librarian' || pathname === '/login-librarian' || hash === 'login-librarian' || hash === 'librarian') {
    return { route: 'login-librarian', param: 'librarian' };
  }
  if (pathname === '/login/admin' || pathname === '/login-admin' || hash === 'login-admin' || hash === 'admin-portal') {
    return { route: 'login-admin', param: 'admin' };
  }
  if (pathname === '/portals' || pathname === '/portals-hub' || hash === 'portals') {
    return { route: 'portals' };
  }
  if (pathname === '/login' || hash === 'login') {
    return { route: 'login' };
  }
  if (pathname === '/register' || hash === 'register') {
    return { route: 'register' };
  }
  if (pathname === '/otp' || hash === 'otp') {
    return { route: 'otp' };
  }
  if (pathname === '/preferences' || hash === 'preferences' || pathname === '/settings' || hash === 'settings') {
    return { route: 'settings' };
  }
  if (pathname === '/loans' || hash === 'loans' || pathname === '/student-loans' || hash === 'student-loans') {
    return { route: 'loans' };
  }
  if (pathname === '/notes' || hash === 'notes' || pathname === '/student-notes' || hash === 'student-notes') {
    return { route: 'notes' };
  }
  if (pathname === '/study-groups' || hash === 'study-groups' || pathname === '/study-circles' || hash === 'study-circles') {
    return { route: 'study-groups' };
  }
  if (pathname === '/admin' || hash === 'admin') {
    return { route: 'admin' };
  }
  if (pathname === '/librarian' || hash === 'librarian' || pathname === '/librarian-portal' || hash === 'librarian-portal') {
    return { route: 'librarian' };
  }
  if (pathname === '/librarian' || hash === 'librarian' || pathname === '/librarian-portal' || hash === 'librarian-portal') {
    return { route: 'librarian' };
  }
  if (pathname.startsWith('/book/')) {
    const id = pathname.replace('/book/', '');
    return { route: 'book', param: id };
  }
  if (pathname.startsWith('/categories/')) {
    const id = pathname.replace('/categories/', '');
    return { route: 'categories', param: id };
  }
  if (pathname.startsWith('/authors/')) {
    const id = pathname.replace('/authors/', '');
    return { route: 'authors', param: id };
  }
  if (pathname === '/library' || hash === 'library') {
    return { route: 'library', param: searchParams.get('filter') || undefined };
  }
  if (pathname === '/categories' || hash === 'categories') {
    return { route: 'categories' };
  }
  if (pathname === '/authors' || hash === 'authors') {
    return { route: 'authors' };
  }
  if (pathname === '/dashboard' || hash === 'dashboard') {
    return { route: 'dashboard' };
  }
  if (pathname === '/my-library' || hash === 'my-library') {
    return { route: 'my-library' };
  }
  if (pathname === '/tasks-goals' || hash === 'tasks-goals') {
    return { route: 'tasks-goals' };
  }
  if (pathname === '/analytics' || hash === 'analytics') {
    return { route: 'analytics' };
  }
  if (pathname === '/achievements' || hash === 'achievements') {
    return { route: 'achievements' };
  }
  if (pathname === '/ai-recommendations' || hash === 'ai-recommendations') {
    return { route: 'ai-recommendations' };
  }
  if (pathname === '/digital-resources' || hash === 'digital-resources') {
    return { route: 'digital-resources' };
  }
  if (pathname === '/contact' || hash === 'contact') {
    return { route: 'contact' };
  }
  if (pathname === '/faq' || hash === 'faq') {
    return { route: 'faq' };
  }
  if (pathname === '/verify-pass' || hash === 'verify-pass') {
    return { route: 'verify-pass' };
  }

  return { route: 'home' };
};

const getUrlForRoute = (route: string, param?: string): string => {
  switch (route) {
    case 'login-student':
      return '/login/student';
    case 'login-librarian':
      return '/login/librarian';
    case 'login-admin':
      return '/login/admin';
    case 'portals':
      return '/portals';
    case 'login':
      if (param === 'student') return '/login/student';
      if (param === 'librarian') return '/login/librarian';
      if (param === 'admin') return '/login/admin';
      return '/login';
    case 'register':
      return '/register';
    case 'otp':
      return '/otp';
    case 'preferences':
    case 'settings':
      return '/settings';
    case 'loans':
      return '/loans';
    case 'notes':
      return '/notes';
    case 'study-groups':
      return '/study-groups';
    case 'admin':
      return '/admin';
    case 'librarian':
      return '/librarian';
    case 'library':
      return param ? `/library?filter=${encodeURIComponent(param)}` : '/library';
    case 'book':
      return param ? `/book/${encodeURIComponent(param)}` : '/library';
    case 'categories':
      return param ? `/categories/${encodeURIComponent(param)}` : '/categories';
    case 'authors':
      return param ? `/authors/${encodeURIComponent(param)}` : '/authors';
    case 'dashboard':
      return '/dashboard';
    case 'my-library':
      return '/my-library';
    case 'tasks-goals':
      return '/tasks-goals';
    case 'analytics':
      return '/analytics';
    case 'achievements':
      return '/achievements';
    case 'ai-recommendations':
      return '/ai-recommendations';
    case 'digital-resources':
      return '/digital-resources';
    case 'contact':
      return '/contact';
    case 'faq':
      return '/faq';
    case 'home':
    default:
      return '/';
  }
};

const AppContent: React.FC = () => {
  const { currentUser, currentRole, isAuthenticated, switchRole } = useAuth();
  const { activeBook } = useReader();
  const { books, addBook, updateBook, deleteBook } = useLibrary();
  const { showToast } = useNotification();
  const { isDarkMode, toggleTheme } = useTheme();

  const initialLoc = parseLocation();
  const [currentRoute, setCurrentRoute] = useState<string>(initialLoc.route);
  const [routeParam, setRouteParam] = useState<string | undefined>(initialLoc.param);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);

  const isAdminOrLibrarian = isAuthenticated && (currentRole === 'admin' || currentRole === 'librarian');

  const isAdminOrLibrarianDashboard =
    isAdminOrLibrarian ||
    currentRoute === 'admin' ||
    currentRoute === 'librarian';

  const isStudentDashboard = [
    'dashboard',
    'my-library',
    'loans',
    'notes',
    'study-groups',
    'tasks-goals',
    'analytics',
    'achievements',
    'ai-recommendations',
    'digital-resources',
    'preferences',
    'settings'
  ].includes(currentRoute);

  const isAnyDashboard = isAdminOrLibrarianDashboard || isStudentDashboard;

  const toggleDarkMode = () => {
    toggleTheme();
  };

  // Sync with browser back / forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const loc = parseLocation();
      setCurrentRoute(loc.route);
      setRouteParam(loc.param);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global Keyboard Shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsAISearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigate = (route: string, param?: string) => {
    let normalizedRoute = route;
    let normalizedParam = param;

    if (route === 'login' && param) {
      if (param === 'student') normalizedRoute = 'login-student';
      else if (param === 'librarian') normalizedRoute = 'login-librarian';
      else if (param === 'admin') normalizedRoute = 'login-admin';
    }

    setCurrentRoute(normalizedRoute);
    setRouteParam(normalizedParam);

    const targetUrl = getUrlForRoute(normalizedRoute, normalizedParam);
    try {
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState({ route: normalizedRoute, param: normalizedParam }, '', targetUrl);
      }
    } catch {
      // Fallback for sandboxed iframes if pushState is restricted
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBookFromSearch = (bookId: string) => {
    navigate('book', bookId);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans glass-ambient-canvas text-slate-900 relative overflow-x-hidden">
      {/* Decorative Aurora Ambient Glowing Orbs for Frosted Glass Depth */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-60">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="absolute top-1/4 -right-32 w-96 h-96 rounded-full bg-sky-300/30 blur-3xl" />
        <div className="absolute top-2/3 left-1/4 w-96 h-96 rounded-full bg-violet-300/25 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-96 h-96 rounded-full bg-rose-200/25 blur-3xl" />
      </div>

      {/* Toast Notification Layer */}
      <ToastContainer />

      {/* AI Smart Search Modal */}
      <AISmartSearchModal
        isOpen={isAISearchOpen}
        onClose={() => setIsAISearchOpen(false)}
        onSelectBook={handleSelectBookFromSearch}
      />

      {/* Standalone Digital Reader Modal (Activated via Context) */}
      <DigitalReader />

      {/* Main Top Navbar (Hidden when on Admin or Librarian Dashboard) */}
      {!isAdminOrLibrarianDashboard && (
        <Navbar
          currentRoute={currentRoute}
          navigate={navigate}
          onOpenAISearch={() => setIsAISearchOpen(true)}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
        />
      )}

      {/* Main Routed Page Content */}
      <main className={`flex-1 ${isAnyDashboard ? 'overflow-hidden' : ''}`}>
        {currentRoute === 'verify-pass' && (
          <PassVerificationPage onBack={() => navigate('home')} />
        )}
        {currentRoute === 'home' && (
          currentRole === 'admin' ? (
            <AdminDashboardPage navigate={navigate} />
          ) : currentRole === 'librarian' ? (
            <LibrarianDashboardPage
              books={books}
              onAddBook={(book) => addBook(book as any)}
              onUpdateBook={(book) => updateBook(book.id, book)}
              onDeleteBook={(id) => deleteBook(id)}
              currentUser={currentUser}
              onSwitchRole={(role) => switchRole(role)}
              onShowToast={(msg, type) => showToast('Circulation Notice', msg, type)}
              navigate={navigate}
            />
          ) : (
            <HomePage navigate={navigate} onOpenAISearch={() => setIsAISearchOpen(true)} />
          )
        )}

        {currentRoute === 'categories' && (
          <CategoriesPage
            navigate={navigate}
            initialCategoryId={routeParam}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'authors' && (
          <AuthorsPage
            navigate={navigate}
            initialAuthorId={routeParam}
          />
        )}

        {currentRoute === 'library' && (
          <LibraryCatalogPage
            navigate={navigate}
            initialFilter={routeParam}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'book' && (
          <BookDetailsPage
            bookId={routeParam || 'book-1'}
            navigate={navigate}
          />
        )}

        {currentRoute === 'dashboard' && (
          currentRole === 'admin' ? (
            <AdminDashboardPage navigate={navigate} />
          ) : currentRole === 'librarian' ? (
            <LibrarianDashboardPage
              books={books}
              onAddBook={(book) => addBook(book as any)}
              onUpdateBook={(book) => updateBook(book.id, book)}
              onDeleteBook={(id) => deleteBook(id)}
              currentUser={currentUser}
              onSwitchRole={(role) => switchRole(role)}
              onShowToast={(msg, type) => showToast('Circulation Notice', msg, type)}
              navigate={navigate}
            />
          ) : (
            <UserDashboardPage
              navigate={navigate}
              onOpenAISearch={() => setIsAISearchOpen(true)}
            />
          )
        )}

        {currentRoute === 'my-library' && (
          <MyLibraryPage navigate={navigate} />
        )}

        {currentRoute === 'loans' && (
          <StudentLoansPage navigate={navigate} />
        )}

        {currentRoute === 'notes' && (
          <StudentNotesPage navigate={navigate} />
        )}

        {currentRoute === 'study-groups' && (
          <StudentStudyGroupsPage navigate={navigate} />
        )}

        {currentRoute === 'tasks-goals' && (
          <ReadingTasksGoalsPage navigate={navigate} />
        )}

        {currentRoute === 'analytics' && (
          <ReadingAnalyticsPage navigate={navigate} />
        )}

        {currentRoute === 'achievements' && (
          <AchievementsLeaderboardPage navigate={navigate} />
        )}

        {currentRoute === 'ai-recommendations' && (
          <AIRecommendationsPage
            navigate={navigate}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'digital-resources' && (
          <DigitalResourcesPage
            navigate={navigate}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'about' && (
          <HomePage
            navigate={navigate}
            onOpenAISearch={() => setIsAISearchOpen(true)}
            initialSection="about"
          />
        )}

        {currentRoute === 'contact' && (
          <ContactPage
            navigate={navigate}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'faq' && (
          <FAQPage
            navigate={navigate}
            onOpenAISearch={() => setIsAISearchOpen(true)}
          />
        )}

        {currentRoute === 'login' && (
          <AuthPages mode="login" initialRole={routeParam as any} navigate={navigate} />
        )}

        {currentRoute === 'portals' && (
          <AuthPages mode="portals" navigate={navigate} />
        )}

        {currentRoute === 'login-student' && (
          <AuthPages mode="login" initialRole="student" navigate={navigate} />
        )}

        {currentRoute === 'login-librarian' && (
          <AuthPages mode="login" initialRole="librarian" navigate={navigate} />
        )}

        {currentRoute === 'login-admin' && (
          <AuthPages mode="login" initialRole="admin" navigate={navigate} />
        )}

        {currentRoute === 'register' && (
          <AuthPages mode="register" navigate={navigate} />
        )}

        {currentRoute === 'otp' && (
          <AuthPages mode="otp" navigate={navigate} />
        )}

        {(currentRoute === 'preferences' || currentRoute === 'settings') && (
          <StudentSettingsPage navigate={navigate} />
        )}

        {currentRoute === 'admin' && (
          <AdminDashboardPage navigate={navigate} />
        )}

        {currentRoute === 'librarian' && (
          <LibrarianDashboardPage
            books={books}
            onAddBook={(book) => addBook(book as any)}
            onUpdateBook={(book) => updateBook(book.id, book)}
            onDeleteBook={(id) => deleteBook(id)}
            currentUser={currentUser}
            onSwitchRole={(role) => switchRole(role)}
            onShowToast={(msg, type) => showToast('Circulation Notice', msg, type)}
            navigate={navigate}
          />
        )}
      </main>

      {/* Footer (Hidden when on Dashboard Workspaces) */}
      {!isAnyDashboard && (
        <Footer navigate={navigate} />
      )}
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <LibraryProvider>
            <ReaderProvider>
              <TaskGoalProvider>
                <AppContent />
              </TaskGoalProvider>
            </ReaderProvider>
          </LibraryProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
