import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  BookOpen,
  Mail,
  Lock,
  User as UserIcon,
  Shield,
  ArrowRight,
  Sparkles,
  KeyRound,
  CheckCircle2,
  Sliders,
  ChevronRight,
  GraduationCap,
  Library,
  ShieldCheck,
  Compass,
  Check,
  AlertCircle,
  HelpCircle,
  Clock,
  Layers,
  FileText,
  Zap,
  ArrowLeft,
  Flame,
  Eye,
  EyeOff,
  Star,
  Users,
  Database,
  Award,
  X,
  Send,
  Phone,
  Target,
  Plus,
  Search,
  BookMarked,
  TrendingUp,
  Bot,
  ChevronDown,
  ChevronUp,
  BookmarkCheck
} from 'lucide-react';
import { UserRole } from '../types';
import { CATEGORIES } from '../data/mockBooks';
import { MOCK_USERS } from '../data/mockUsers';

interface AuthPagesProps {
  mode: 'login' | 'register' | 'otp' | 'preferences' | 'portals';
  initialRole?: UserRole;
  navigate: (route: string, param?: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({
  mode: initialMode,
  initialRole,
  navigate
}) => {
  const { login, register, verifyOtp, updatePreferences, switchRole, currentUser } = useAuth();
  const { showToast } = useNotification();

  // Active View / Sub-mode
  const [viewMode, setViewMode] = useState<'login' | 'register' | 'otp' | 'preferences' | 'portals'>(initialMode);
  
  // Selected Portal Role: 'student' | 'librarian' | 'admin'
  const [selectedPortal, setSelectedPortal] = useState<'student' | 'librarian' | 'admin'>(() => {
    if (initialRole && (initialRole === 'student' || initialRole === 'librarian' || initialRole === 'admin')) {
      return initialRole;
    }
    return 'student';
  });

  // Password visibility toggle
  const [showPassword, setShowPassword] = useState(false);

  // Remember me toggle
  const [rememberMe, setRememberMe] = useState(true);

  // Forgot password modal state
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Form Fields per Portal
  // 1. Student Portal Fields (Email / Username)
  const [studentIdentifier, setStudentIdentifier] = useState('alex.morgan@university.edu');
  const [studentPassword, setStudentPassword] = useState('studentPass2026!');

  // 2. Librarian Portal Fields
  const [librarianIdentifier, setLibrarianIdentifier] = useState('elena.vance@library.edu');
  const [librarianPassword, setLibrarianPassword] = useState('staffPass2026!');

  // 3. Admin Portal Fields
  const [adminIdentifier, setAdminIdentifier] = useState('admin.marcus@smartlibrary.org');
  const [adminPassword, setAdminPassword] = useState('rootAdminPass2026!');
  const [securityToken, setSecurityToken] = useState('774-921-SEC');

  // Register Form Fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [showPersonalization, setShowPersonalization] = useState(true);

  // Optional Personalization State
  const [selectedRegGenres, setSelectedRegGenres] = useState<string[]>([
    'Computer Science & AI',
    'Distributed Systems',
    'Psychology & Behavioral Science'
  ]);
  const [selectedRegCategories, setSelectedRegCategories] = useState<string[]>([
    'Technology',
    'Programming'
  ]);
  const [selectedRegAuthors, setSelectedRegAuthors] = useState<string[]>([
    'Martin Kleppmann',
    'Robert C. Martin'
  ]);
  const [selectedRegGoals, setSelectedRegGoals] = useState<string[]>([
    'Skill Mastery & Coding',
    'Academic Research & Papers'
  ]);
  const [regDailyGoalMinutes, setRegDailyGoalMinutes] = useState(30);
  const [regMonthlyBookGoal, setRegMonthlyBookGoal] = useState(2);
  const [customAuthorInput, setCustomAuthorInput] = useState('');

  // OTP State
  const [otpCode, setOtpCode] = useState('123456');

  // Preferences State
  const [selectedGenres, setSelectedGenres] = useState<string[]>([
    'Computer Science & AI',
    'Psychology & Self-Growth',
    'Data Science & Analytics'
  ]);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(30);
  const [preferredFormat, setPreferredFormat] = useState('ebook');

  // Loading indicator
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Update when props change
  useEffect(() => {
    setViewMode(initialMode);
    if (initialRole && (initialRole === 'student' || initialRole === 'librarian' || initialRole === 'admin')) {
      setSelectedPortal(initialRole);
    }
  }, [initialMode, initialRole]);

  // Handle Login per Portal
  const handlePortalLogin = async (e: React.FormEvent, role: 'student' | 'librarian' | 'admin') => {
    e.preventDefault();
    setIsSubmitting(true);

    let identifierToUse = studentIdentifier;
    let passToUse = studentPassword;

    if (role === 'librarian') {
      identifierToUse = librarianIdentifier;
      passToUse = librarianPassword;
    } else if (role === 'admin') {
      identifierToUse = adminIdentifier;
      passToUse = adminPassword;
    }

    try {
      const success = await login(identifierToUse, passToUse, role);
      if (success) {
        showToast(
          `Signed in to ${role.toUpperCase()} Portal`,
          `Welcome to SmartLibrary ${role === 'admin' ? 'Administration' : role === 'librarian' ? 'Circulation' : 'Academic Portal'}!`,
          'success'
        );
        if (role === 'admin') {
          navigate('admin');
        } else if (role === 'librarian') {
          navigate('librarian');
        } else {
          navigate('home');
        }
      } else {
        showToast('Login Failed', 'Please verify your credentials and try again.', 'error');
      }
    } catch {
      showToast('Login Error', 'An unexpected error occurred.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Single Sign-On Handler
  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Simulate Google SSO with verified institutional Google Workspace account
    const success = await login('scholar.google@smartlibrary.edu', 'google_sso_verified', selectedPortal);
    setIsGoogleLoading(false);

    if (success) {
      showToast(
        'Google Authentication Successful',
        `Connected via Google Workspace (${selectedPortal.toUpperCase()} Access)`,
        'success'
      );
      if (selectedPortal === 'admin') {
        navigate('admin');
      } else if (selectedPortal === 'librarian') {
        navigate('librarian');
      } else {
        navigate('home');
      }
    }
  };

  // Quick One-click Demo Login
  const handleQuickDemoLogin = async (role: 'student' | 'librarian' | 'admin') => {
    setIsSubmitting(true);
    const mock = MOCK_USERS.find(u => u.role === role);
    const email = mock?.email || `${role}@smartlibrary.edu`;
    const success = await login(email, 'demo123', role);
    setIsSubmitting(false);

    if (success) {
      showToast(
        `Signed in as ${mock?.name || role}`,
        `Authenticated to ${role.toUpperCase()} Portal`,
        'success'
      );
      if (role === 'admin') {
        navigate('admin');
      } else if (role === 'librarian') {
        navigate('librarian');
      } else {
        navigate('home');
      }
    }
  };

  // Guest Instant Entry
  const handleGuestEntry = () => {
    switchRole('guest');
    showToast('Guest Access Granted', 'Exploring SmartLibrary as a Visitor Reader.', 'info');
    navigate('library');
  };

  // Forgot Password Submit Handler
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast('Email Required', 'Please provide your registered account email.', 'error');
      return;
    }
    setIsResetting(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    setIsResetting(false);
    setForgotSent(true);
    showToast(
      'Recovery Link Sent',
      `Password reset instructions have been dispatched to ${forgotEmail}`,
      'success'
    );
  };

  // Registration Constants
  const AVAILABLE_GENRES = [
    'Computer Science & AI',
    'Distributed Systems',
    'Clean Code & Software Architecture',
    'Algorithms & Data Structures',
    'Psychology & Behavioral Science',
    'Startups & Venture Capital',
    'Astrophysics & Space',
    'Philosophy & Ethics',
    'Neuroscience & Cognition',
    'Economics & Financial Markets',
    'Science Fiction & Futurism',
    'Product Design & UX'
  ];

  const AVAILABLE_CATEGORIES = [
    'Technology',
    'Programming',
    'Science',
    'Business',
    'Engineering',
    'Mathematics',
    'Literature',
    'Health & Medicine'
  ];

  const POPULAR_AUTHORS = [
    'Martin Kleppmann',
    'Robert C. Martin',
    'Stuart Russell',
    'James Clear',
    'Daniel Kahneman',
    'Peter Thiel',
    'Yuval Noah Harari',
    'Cal Newport',
    'Walter Isaacson',
    'Richard Feynman',
    'Carl Sagan',
    'Wes McKinney'
  ];

  const READING_OBJECTIVES = [
    'Skill Mastery & Coding',
    'Academic Research & Papers',
    'Career & Leadership Growth',
    'Habit & Deep Focus',
    'Curiosity & Leisure Reading'
  ];

  const toggleRegGenre = (genre: string) => {
    if (selectedRegGenres.includes(genre)) {
      setSelectedRegGenres(selectedRegGenres.filter(g => g !== genre));
    } else {
      setSelectedRegGenres([...selectedRegGenres, genre]);
    }
  };

  const toggleRegCategory = (cat: string) => {
    if (selectedRegCategories.includes(cat)) {
      setSelectedRegCategories(selectedRegCategories.filter(c => c !== cat));
    } else {
      setSelectedRegCategories([...selectedRegCategories, cat]);
    }
  };

  const toggleRegAuthor = (author: string) => {
    if (selectedRegAuthors.includes(author)) {
      setSelectedRegAuthors(selectedRegAuthors.filter(a => a !== author));
    } else {
      setSelectedRegAuthors([...selectedRegAuthors, author]);
    }
  };

  const toggleRegGoal = (goal: string) => {
    if (selectedRegGoals.includes(goal)) {
      setSelectedRegGoals(selectedRegGoals.filter(g => g !== goal));
    } else {
      setSelectedRegGoals([...selectedRegGoals, goal]);
    }
  };

  const handleAddCustomAuthor = () => {
    if (customAuthorInput.trim() && !selectedRegAuthors.includes(customAuthorInput.trim())) {
      setSelectedRegAuthors([...selectedRegAuthors, customAuthorInput.trim()]);
      setCustomAuthorInput('');
    }
  };

  // Registration Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      showToast('Name Required', 'Please enter your full legal name.', 'error');
      return;
    }
    if (!regEmail.trim()) {
      showToast('Email Required', 'Please enter your institutional or personal email.', 'error');
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      showToast('Weak Password', 'Password must contain at least 6 characters.', 'error');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      showToast('Password Mismatch', 'Password and Confirm Password do not match.', 'error');
      return;
    }

    setIsSubmitting(true);
    await register(regName, regEmail, regPassword, 'student', {
      phone: regPhone.trim() || undefined,
      preferences: {
        favoriteGenres: selectedRegGenres.length > 0 ? selectedRegGenres : ['Computer Science & AI'],
        favoriteCategories: selectedRegCategories.length > 0 ? selectedRegCategories : ['Technology'],
        favoriteAuthors: selectedRegAuthors,
        readingGoals: selectedRegGoals,
        dailyGoalMinutes: regDailyGoalMinutes,
        monthlyBookGoal: regMonthlyBookGoal,
        readingSpeed: 'average',
        preferredFormat: ['ebook'],
        notificationsEnabled: true,
        aiRecommendationsEnabled: true
      }
    });
    setIsSubmitting(false);

    showToast(
      'Account Created & AI Calibrated!',
      'Simulated 2FA security code: 123456 dispatched to ' + regEmail,
      'success'
    );
    setViewMode('otp');
  };

  // OTP Verification Handler
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const valid = await verifyOtp(otpCode);
    setIsSubmitting(false);

    if (valid) {
      showToast('Account Verified', 'Please customize your reading preferences.', 'success');
      setViewMode('preferences');
    } else {
      showToast('Invalid Code', 'Please enter a valid 6-digit code (use 123456 for demo)', 'error');
    }
  };

  // Preferences Handler
  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences(selectedGenres, dailyGoalMinutes, preferredFormat);
    showToast('Preferences Configured', 'Your AI recommendations feed is ready!', 'success');
    navigate('home');
  };

  const toggleGenre = (cat: string) => {
    if (selectedGenres.includes(cat)) {
      setSelectedGenres(selectedGenres.filter(g => g !== cat));
    } else {
      setSelectedGenres([...selectedGenres, cat]);
    }
  };

  // Metadata for Portals
  const portalMeta = {
    student: {
      name: 'Student & Scholar Portal',
      badge: 'Academic Clearance • Level 1',
      description: 'Access digital textbooks, scholarly papers, personal reading logs, and AI study tools.',
      icon: GraduationCap,
      demoUser: 'Alex Morgan (Computer Science)',
      image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80',
      tagline: 'Infinite knowledge, accelerated with AI comprehension.',
      features: [
        'Instant Digital E-Book & PDF Access',
        'Personal Bookshelf, Highlights & Notes',
        'AI Summaries & Reading Telemetry',
        'Reading Streaks & Scholastic Badges'
      ]
    },
    librarian: {
      name: 'Librarian & Staff Portal',
      badge: 'Circulation Clearance • Level 2',
      description: 'Authorized workspace for circulation desk staff, cataloging specialists, and acquisitions.',
      icon: Library,
      demoUser: 'Elena Vance (Circulation Desk)',
      image: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=1200&q=80',
      tagline: 'Precision curation, real-time inventory & circulation.',
      features: [
        'Circulation & Physical Loan Reserves',
        'Catalog Management & ISBN Indexing',
        'Overdue Fines & Hold Queue Management',
        'Patron Borrowing Record Analytics'
      ]
    },
    admin: {
      name: 'Administrator & IT Portal',
      badge: 'System Architecture • Level 3',
      description: 'High-security gateway for digital library directors, user governance, and platform telemetry.',
      icon: ShieldCheck,
      demoUser: 'Dr. Marcus Vance (Operations Lead)',
      image: 'https://images.unsplash.com/photo-1507842229451-7f01be803059?auto=format&fit=crop&w=1200&q=80',
      tagline: 'Enterprise governance, live analytics & security.',
      features: [
        'Master User & Role Governance',
        'Real-time Platform Audit Logs',
        'AI Engine & API Rate Management',
        'System Backup & Security Configurations'
      ]
    }
  };

  return (
    <div className="min-h-[90vh] w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col items-center justify-center bg-white text-black">

      {/* ========================================================================= */}
      {/* 2. PORTALS GATEWAY / DIRECTORY (Only rendered when visiting /portals)     */}
      {/* ========================================================================= */}
      {viewMode === 'portals' && (
        <div className="w-full max-w-5xl space-y-8 animate-in fade-in">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-black text-black font-mono text-[11px] font-bold mb-2">
              📍 URL: https://smartlibrary.edu/portals
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Select Your Access Portal
            </h1>
            <p className="text-sm text-neutral-700 font-medium">
              Choose your dedicated authentication gateway. Each user role has a separate, secured URL endpoint.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Student Card */}
            <div className="border-2 border-black rounded-3xl p-6 bg-white space-y-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-black text-white">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 border border-black text-black">
                    /login/student
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-black">Student & Scholar</h3>
                  <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                    For undergraduate, graduate, and faculty research members.
                  </p>
                </div>
                <div className="space-y-2 pt-2 border-t border-black/10 text-xs font-bold text-neutral-800">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>Full Digital E-Book Library</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>AI Summaries & Reading Goals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>Personal Bookshelf & Highlights</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t-2 border-black">
                <button
                  onClick={() => {
                    setSelectedPortal('student');
                    setViewMode('login');
                    navigate('login-student');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-black text-white font-black text-xs hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                  id="hub-launch-student-portal"
                >
                  <span>Enter Student Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('student')}
                  className="w-full py-2 px-3 rounded-xl border border-black bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-black"
                >
                  ⚡ Quick Demo as Alex Morgan
                </button>
              </div>
            </div>

            {/* Librarian Card */}
            <div className="border-2 border-black rounded-3xl p-6 bg-white space-y-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-black text-white">
                    <Library className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 border border-black text-black">
                    /login/librarian
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-black">Librarian & Staff</h3>
                  <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                    For circulation desk personnel, catalogers, and faculty librarians.
                  </p>
                </div>
                <div className="space-y-2 pt-2 border-t border-black/10 text-xs font-bold text-neutral-800">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>Circulation & Loan Checkouts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>ISBN Catalog & Book Metadata</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>Fines, Overdue & Return Records</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t-2 border-black">
                <button
                  onClick={() => {
                    setSelectedPortal('librarian');
                    setViewMode('login');
                    navigate('login-librarian');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-black text-white font-black text-xs hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                  id="hub-launch-librarian-portal"
                >
                  <span>Enter Librarian Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('librarian')}
                  className="w-full py-2 px-3 rounded-xl border border-black bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-black"
                >
                  ⚡ Quick Demo as Elena Vance
                </button>
              </div>
            </div>

            {/* Admin Card */}
            <div className="border-2 border-black rounded-3xl p-6 bg-white space-y-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-black text-white">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 border border-black text-black">
                    /login/admin
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-black">Administrator</h3>
                  <p className="text-xs text-neutral-600 font-medium leading-relaxed">
                    For IT directors, system security, and campus administration.
                  </p>
                </div>
                <div className="space-y-2 pt-2 border-t border-black/10 text-xs font-bold text-neutral-800">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>User Governance & Role Policies</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>Live Audit Trails & Telemetry</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-black" />
                    <span>System Architecture & Logs</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t-2 border-black">
                <button
                  onClick={() => {
                    setSelectedPortal('admin');
                    setViewMode('login');
                    navigate('login-admin');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-black text-white font-black text-xs hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                  id="hub-launch-admin-portal"
                >
                  <span>Enter Admin Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleQuickDemoLogin('admin')}
                  className="w-full py-2 px-3 rounded-xl border border-black bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-black"
                >
                  ⚡ Quick Demo as Dr. Marcus Vance
                </button>
              </div>
            </div>
          </div>

          {/* Guest Visitor Option Banner */}
          <div className="border-2 border-black rounded-3xl p-6 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-black">
                <Compass className="w-4 h-4 text-black" />
                Visitor or Public Reader?
              </div>
              <p className="text-xs text-neutral-700 font-medium">
                Explore the public digital library catalog and sample reader without needing credentials.
              </p>
            </div>
            <button
              onClick={handleGuestEntry}
              className="px-5 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-black hover:text-white text-xs font-black text-black transition-colors whitespace-nowrap"
              id="hub-guest-login-btn"
            >
              Continue as Guest Reader →
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. 🔐 LOGIN PAGE (Rich Design with Library Branding, Side Panel & Stats) */}
      {/* ========================================================================= */}
      {viewMode === 'login' && (
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch animate-in fade-in">
          
          {/* ========================================== */}
          {/* SIDE PANEL: Library image, message, stats */}
          {/* ========================================== */}
          <div className="lg:col-span-5 border-2 border-black rounded-3xl bg-neutral-900 text-white flex flex-col justify-between overflow-hidden relative shadow-lg">
            
            {/* Background Library Image with high-contrast darkening overlay */}
            <div className="absolute inset-0 z-0">
              <img
                src={portalMeta[selectedPortal].image}
                alt="SmartLibrary Academic Atrium"
                className="w-full h-full object-cover object-center filter brightness-[0.38] contrast-125"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40" />
            </div>

            {/* Top Side Panel Content */}
            <div className="relative z-10 p-6 sm:p-8 space-y-6">
              
              {/* Library Branding Badge */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] font-black uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5 text-white" />
                  <span>
                    {selectedPortal === 'student'
                      ? 'SmartLibrary AI'
                      : selectedPortal === 'librarian'
                      ? 'Staff Circulation Console'
                      : 'IT Security & Governance'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-white text-black">
                  {selectedPortal === 'student' ? 'Public Portal' : `${selectedPortal} Portal`}
                </span>
              </div>

              {/* Short Platform Message & Mission */}
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  Next-Gen Digital Research & Scholarly Reading.
                </h2>
                <p className="text-xs text-neutral-200 font-medium leading-relaxed">
                  Empowering students, librarians, and researchers with AI-augmented discovery, 24/7 digital archives, and real-time circulation telemetry.
                </p>
                <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-bold text-white flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-white shrink-0" />
                  <span>{portalMeta[selectedPortal].tagline}</span>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="pt-2 space-y-2.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
                  Platform Telemetry & Metrics
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                    <div className="flex items-center gap-1.5 text-white mb-0.5">
                      <Database className="w-3.5 h-3.5 text-white" />
                      <span className="text-lg font-black tracking-tight">50,000+</span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-300">Digital Books & Papers</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                    <div className="flex items-center gap-1.5 text-white mb-0.5">
                      <Users className="w-3.5 h-3.5 text-white" />
                      <span className="text-lg font-black tracking-tight">18,500+</span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-300">Active Researchers</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                    <div className="flex items-center gap-1.5 text-white mb-0.5">
                      <Zap className="w-3.5 h-3.5 text-white" />
                      <span className="text-lg font-black tracking-tight">99.9%</span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-300">Cloud Library Uptime</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                    <div className="flex items-center gap-1.5 text-white mb-0.5">
                      <Star className="w-3.5 h-3.5 text-white fill-white" />
                      <span className="text-lg font-black tracking-tight">4.9 / 5.0</span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-300">Scholar Satisfaction</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quick Test Account Button */}
            <div className="relative z-10 p-6 sm:p-8 pt-0 border-t border-white/15 space-y-2 mt-4">
              <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
                Simulation Test Account
              </p>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin(selectedPortal)}
                disabled={isSubmitting}
                className="w-full py-2.5 px-3.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-black text-xs flex items-center justify-between transition-colors shadow-xs"
                id={`quick-login-${selectedPortal}-btn`}
              >
                <div className="text-left truncate">
                  <span className="block text-[11px] font-black">⚡ Instant One-Click Sign In</span>
                  <span className="block text-[10px] font-medium text-neutral-600 truncate">
                    {portalMeta[selectedPortal].demoUser}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 ml-2" />
              </button>
            </div>
          </div>

          {/* ========================================== */}
          {/* MAIN FORM PANEL: Branding, Inputs & Actions */}
          {/* ========================================== */}
          <div className="lg:col-span-7 border-2 border-black rounded-3xl p-6 sm:p-8 bg-white space-y-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Library Branding Header */}
              <div className="space-y-2 border-b-2 border-black pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center shadow-xs">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h1 className="text-lg font-black text-black tracking-tight leading-none">
                        SmartLibrary
                      </h1>
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                        Academic Knowledge Hub
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg border-2 border-black bg-black text-white text-[10px] font-mono font-black uppercase">
                      {selectedPortal === 'student' ? 'Reader Portal' : `${selectedPortal} Portal`}
                    </span>
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-black pt-1">
                  {selectedPortal === 'student' ? 'Sign in to your account' : portalMeta[selectedPortal].name}
                </h2>
                <p className="text-xs text-neutral-600 font-bold">
                  {selectedPortal === 'student'
                    ? 'Enter your credentials to access your digital books, bookmarks, and study goals.'
                    : portalMeta[selectedPortal].description}
                </p>
              </div>

              {/* GOOGLE SIGN IN BUTTON (Only available for Student and Librarian) */}
              {selectedPortal !== 'admin' && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isGoogleLoading || isSubmitting}
                    className="w-full py-3 px-4 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-3 transition-all shadow-xs disabled:opacity-50"
                    id="google-login-btn"
                  >
                    {isGoogleLoading ? (
                      <span className="animate-pulse">Connecting to Google Workspace...</span>
                    ) : (
                      <>
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                          />
                        </svg>
                        <span>Sign in with Google Workspace</span>
                      </>
                    )}
                  </button>

                  <div className="relative flex items-center justify-center my-3">
                    <div className="border-t border-black/20 w-full" />
                    <span className="bg-white px-3 text-[10px] font-black uppercase tracking-wider text-neutral-500 absolute">
                      Or sign in with email / username
                    </span>
                  </div>
                </div>
              )}

              {/* 3.1 STUDENT LOGIN FORM */}
              {selectedPortal === 'student' && (
                <form onSubmit={(e) => handlePortalLogin(e, 'student')} className="space-y-4 text-xs">
                  {/* Email / Username Input */}
                  <div>
                    <label className="font-black text-black block mb-1">
                      Email or University Username
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={studentIdentifier}
                        onChange={(e) => setStudentIdentifier(e.target.value)}
                        placeholder="alex.morgan@university.edu or alexmorgan"
                        className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="student-identifier-input"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-black text-black">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(studentIdentifier);
                          setForgotSent(false);
                          setShowForgotPasswordModal(true);
                        }}
                        className="text-[11px] font-bold text-neutral-700 hover:text-black underline cursor-pointer"
                        id="student-forgot-password-btn"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="student-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="remember-student"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 accent-black rounded border-2 border-black cursor-pointer"
                    />
                    <label htmlFor="remember-student" className="font-bold text-neutral-800 cursor-pointer select-none">
                      Remember me on this academic device for 30 days
                    </label>
                  </div>

                  {/* Submit Login Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    id="submit-student-login-btn"
                  >
                    {isSubmitting ? (
                      <span>Authenticating Scholar...</span>
                    ) : (
                      <>
                        <span>Login to Student Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* 3.2 LIBRARIAN LOGIN FORM */}
              {selectedPortal === 'librarian' && (
                <form onSubmit={(e) => handlePortalLogin(e, 'librarian')} className="space-y-4 text-xs">
                  <div>
                    <label className="font-black text-black block mb-1">
                      Staff ID or Circulation Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={librarianIdentifier}
                        onChange={(e) => setLibrarianIdentifier(e.target.value)}
                        placeholder="elena.vance@library.edu or staff_elena"
                        className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="librarian-identifier-input"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-black text-black">Staff Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(librarianIdentifier);
                          setForgotSent(false);
                          setShowForgotPasswordModal(true);
                        }}
                        className="text-[11px] font-bold text-neutral-700 hover:text-black underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={librarianPassword}
                        onChange={(e) => setLibrarianPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="librarian-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="remember-librarian"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 accent-black rounded border-2 border-black cursor-pointer"
                    />
                    <label htmlFor="remember-librarian" className="font-bold text-neutral-800 cursor-pointer select-none">
                      Remember staff session on this terminal
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    id="submit-librarian-login-btn"
                  >
                    {isSubmitting ? (
                      <span>Verifying Staff Clearance...</span>
                    ) : (
                      <>
                        <span>Login to Librarian Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* 3.3 ADMIN LOGIN FORM (Username & Password Only) */}
              {selectedPortal === 'admin' && (
                <form onSubmit={(e) => handlePortalLogin(e, 'admin')} className="space-y-4 text-xs">
                  <div>
                    <label className="font-black text-black block mb-1">
                      Administrator Username or Email
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={adminIdentifier}
                        onChange={(e) => setAdminIdentifier(e.target.value)}
                        placeholder="admin@university.edu or admin_root"
                        className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="admin-identifier-input"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-black text-black">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(adminIdentifier);
                          setForgotSent(false);
                          setShowForgotPasswordModal(true);
                        }}
                        className="text-[11px] font-bold text-neutral-700 hover:text-black underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        required
                        id="admin-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="remember-admin"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 accent-black rounded border-2 border-black cursor-pointer"
                    />
                    <label htmlFor="remember-admin" className="font-bold text-neutral-800 cursor-pointer select-none">
                      Keep administrator session signed in
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    id="submit-admin-login-btn"
                  >
                    {isSubmitting ? (
                      <span>Verifying System Credentials...</span>
                    ) : (
                      <>
                        <span>Login to Admin Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* CREATE ACCOUNT & BOTTOM NAVIGATION */}
            <div className="pt-5 border-t-2 border-black flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              {selectedPortal !== 'admin' ? (
                <div>
                  <span className="text-neutral-600 font-bold">Don't have an account? </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('register')}
                    className="font-black text-black underline hover:text-neutral-700 cursor-pointer"
                    id="create-account-link"
                  >
                    Create account
                  </button>
                </div>
              ) : (
                <div className="text-neutral-500 font-medium text-[11px]">
                  Institutional administrator accounts are managed by IT Services.
                </div>
              )}

              <button
                type="button"
                onClick={handleGuestEntry}
                className="font-black text-neutral-700 hover:text-black flex items-center gap-1 cursor-pointer"
                id="portal-guest-btn"
              >
                <span>Guest Preview</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. REGISTER MODE */}
      {/* ========================================================================= */}
      {viewMode === 'register' && (
        <div className="w-full max-w-2xl border-2 border-black rounded-3xl p-6 sm:p-8 bg-white shadow-sm space-y-7 animate-in fade-in" id="registration-page-container">
          
          {/* Header Banner */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-black text-black font-mono text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>Digital Scholar Registration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight" id="registration-title">
              Create Your Account
            </h1>
            <p className="text-xs text-neutral-600 font-medium max-w-md mx-auto">
              Join thousands of scholars and access the digital library catalog with AI-tailored book recommendations.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6 text-xs" id="registration-form">
            
            {/* Section 1: Registration Form Core Credentials */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b-2 border-black">
                <span className="p-1 rounded-lg bg-black text-white">
                  <UserIcon className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-black">
                  Registration Details
                </span>
              </div>

              {/* Full Name */}
              <div>
                <label className="font-black text-black block mb-1">
                  Full name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Maya Lin"
                    className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                    required
                    id="reg-fullname-input"
                  />
                </div>
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="font-black text-black block mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="maya.lin@university.edu"
                      className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                      required
                      id="reg-email-input"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="font-black text-black block mb-1">
                    Phone <span className="text-neutral-500 font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                      id="reg-phone-input"
                    />
                  </div>
                </div>
              </div>

              {/* Password & Confirm Password Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-black text-black">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[10px] text-neutral-500 font-mono">Min. 6 chars</span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                      required
                      id="reg-password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black cursor-pointer"
                      tabIndex={-1}
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-black text-black">
                      Confirm password <span className="text-red-500">*</span>
                    </label>
                    {regConfirmPassword && (
                      <span className={`text-[10px] font-bold ${regPassword === regConfirmPassword ? 'text-green-700' : 'text-red-600'}`}>
                        {regPassword === regConfirmPassword ? '✓ Matches' : '✗ Does not match'}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegConfirmPassword ? 'text' : 'password'}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-10 py-3 rounded-xl border-2 bg-white font-bold text-black focus:outline-none focus:ring-2 ${
                        regConfirmPassword && regPassword !== regConfirmPassword
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-black focus:ring-black'
                      }`}
                      required
                      id="reg-confirm-password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black cursor-pointer"
                      tabIndex={-1}
                    >
                      {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ================================================================= */}
            {/* Section 2: Optional Personalization                                */}
            {/* ================================================================= */}
            <div className="pt-4 space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-100 border-2 border-black">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-black text-white">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-xs font-black uppercase tracking-wider text-black">
                      Optional Personalization
                    </h2>
                    <p className="text-[11px] text-neutral-700 font-medium">
                      Select your interests to generate immediate AI recommendations
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPersonalization(!showPersonalization)}
                  className="p-1.5 rounded-lg hover:bg-black/10 text-black transition-colors"
                  aria-label="Toggle Personalization"
                >
                  {showPersonalization ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Explanatory AI Callout */}
              <div className="p-3 rounded-xl bg-white border-2 border-black/20 text-[11px] text-neutral-700 font-medium flex items-start gap-2">
                <Bot className="w-4 h-4 text-black shrink-0 mt-0.5" />
                <span>
                  <strong>AI Recommendations Engine:</strong> This allows the AI system to immediately generate personalized recommendations after registration based on your topics, categories, authors, and goals.
                </span>
              </div>

              {showPersonalization && (
                <div className="space-y-5 p-4 rounded-2xl border-2 border-black bg-white">
                  
                  {/* 1. Genres */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-black flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-black" />
                        <span>Genres</span>
                      </label>
                      <span className="text-[10px] font-mono text-neutral-600">
                        {selectedRegGenres.length} selected
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_GENRES.map((genre) => {
                        const isSelected = selectedRegGenres.includes(genre);
                        return (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => toggleRegGenre(genre)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all border-2 flex items-center gap-1.5 cursor-pointer ${
                              isSelected
                                ? 'bg-black text-white border-black shadow-xs'
                                : 'bg-white text-black border-black/30 hover:border-black'
                            }`}
                            id={`reg-genre-${genre.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                            <span>{genre}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Categories */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-black flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-black" />
                        <span>Categories</span>
                      </label>
                      <span className="text-[10px] font-mono text-neutral-600">
                        {selectedRegCategories.length} selected
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {AVAILABLE_CATEGORIES.map((cat) => {
                        const isSelected = selectedRegCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleRegCategory(cat)}
                            className={`p-2.5 rounded-xl font-bold text-[11px] transition-all border-2 text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                              isSelected
                                ? 'bg-black text-white border-black shadow-xs'
                                : 'bg-white text-black border-black/30 hover:border-black'
                            }`}
                            id={`reg-category-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                            <span>{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Favorite Authors */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-black flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-black" />
                        <span>Favorite authors</span>
                      </label>
                      <span className="text-[10px] font-mono text-neutral-600">
                        {selectedRegAuthors.length} selected
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_AUTHORS.map((author) => {
                        const isSelected = selectedRegAuthors.includes(author);
                        return (
                          <button
                            key={author}
                            type="button"
                            onClick={() => toggleRegAuthor(author)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all border-2 flex items-center gap-1.5 cursor-pointer ${
                              isSelected
                                ? 'bg-black text-white border-black shadow-xs'
                                : 'bg-white text-black border-black/30 hover:border-black'
                            }`}
                            id={`reg-author-${author.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                            <span>{author}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Author Add Input */}
                    <div className="flex items-center gap-2 pt-1">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={customAuthorInput}
                          onChange={(e) => setCustomAuthorInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomAuthor();
                            }
                          }}
                          placeholder="Type another author name (e.g. Isaac Asimov)..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-black/40 bg-white font-medium text-xs text-black focus:outline-none focus:border-black"
                          id="custom-author-input"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCustomAuthor}
                        disabled={!customAuthorInput.trim()}
                        className="px-3 py-2 rounded-xl bg-black text-white font-bold text-xs hover:bg-neutral-800 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {/* 4. Reading Goals */}
                  <div className="space-y-3 pt-1">
                    <label className="font-black text-black flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-black" />
                      <span>Reading goals</span>
                    </label>

                    {/* Objectives */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                        Primary Reading Objective
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {READING_OBJECTIVES.map((goal) => {
                          const isSelected = selectedRegGoals.includes(goal);
                          return (
                            <button
                              key={goal}
                              type="button"
                              onClick={() => toggleRegGoal(goal)}
                              className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all border-2 flex items-center gap-1.5 cursor-pointer ${
                                isSelected
                                  ? 'bg-black text-white border-black shadow-xs'
                                  : 'bg-white text-black border-black/30 hover:border-black'
                              }`}
                              id={`reg-goal-${goal.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                            >
                              {isSelected && <Check className="w-3 h-3 text-white" />}
                              <span>{goal}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Targets: Daily Mins & Monthly Books */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl border border-black/30 bg-slate-50 space-y-1.5">
                        <label className="font-black text-black block text-[11px]">
                          Daily Reading Target
                        </label>
                        <div className="grid grid-cols-4 gap-1">
                          {[15, 30, 45, 60].map((mins) => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => setRegDailyGoalMinutes(mins)}
                              className={`py-1.5 rounded-lg font-bold text-[11px] border text-center transition-all ${
                                regDailyGoalMinutes === mins
                                  ? 'bg-black text-white border-black font-black'
                                  : 'bg-white text-black border-black/20 hover:border-black'
                              }`}
                            >
                              {mins}m
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl border border-black/30 bg-slate-50 space-y-1.5">
                        <label className="font-black text-black block text-[11px]">
                          Monthly Books Target
                        </label>
                        <div className="grid grid-cols-4 gap-1">
                          {[1, 2, 4, 8].map((books) => (
                            <button
                              key={books}
                              type="button"
                              onClick={() => setRegMonthlyBookGoal(books)}
                              className={`py-1.5 rounded-lg font-bold text-[11px] border text-center transition-all ${
                                regMonthlyBookGoal === books
                                  ? 'bg-black text-white border-black font-black'
                                  : 'bg-white text-black border-black/20 hover:border-black'
                              }`}
                            >
                              {books} {books === 8 ? '+' : ''}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Immediate AI System Feedback summary */}
                  <div className="p-3.5 rounded-xl bg-slate-100 border-2 border-black flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-black" />
                      <span className="text-xs font-black text-black">
                        AI Recommendation Model Calibrated
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-black text-white">
                      Instant Sync
                    </span>
                  </div>

                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              id="submit-register-btn"
            >
              {isSubmitting ? (
                <span>Synthesizing AI Reading Profile...</span>
              ) : (
                <>
                  <span>Create Account & Calibrate AI Recommendations</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Back to Login */}
            <div className="pt-3 border-t-2 border-black text-center">
              <span className="text-neutral-600 font-bold">Already have an academic account? </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedPortal('student');
                  setViewMode('login');
                }}
                className="font-black text-black underline hover:text-neutral-700 cursor-pointer"
                id="back-to-login-btn"
              >
                Sign In to Student Portal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. OTP VERIFICATION */}
      {/* ========================================================================= */}
      {viewMode === 'otp' && (
        <div className="w-full max-w-md border-2 border-black rounded-3xl p-6 sm:p-8 bg-white shadow-sm space-y-6 text-center animate-in fade-in">
          
          <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mx-auto shadow-xs">
            <KeyRound className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-black text-black">
              Two-Factor Verification
            </h2>
            <p className="text-xs text-neutral-600 font-medium">
              Enter the 6-digit confirmation code dispatched to your institutional email.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100 border-2 border-black text-xs font-bold text-black">
            <span>Demo Test Code: </span>
            <strong className="font-mono bg-white px-2 py-0.5 rounded border border-black">123456</strong>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
            <div>
              <label className="font-black text-black block mb-1 text-left">
                6-Digit Security Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full text-center tracking-widest text-2xl font-mono py-3.5 rounded-xl border-2 border-black bg-white text-black font-black focus:outline-none focus:ring-2 focus:ring-black"
                required
                id="otp-code-input"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="submit-otp-btn"
            >
              <span>Verify & Continue</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. PREFERENCES ONBOARDING */}
      {/* ========================================================================= */}
      {viewMode === 'preferences' && (
        <div className="w-full max-w-lg border-2 border-black rounded-3xl p-6 sm:p-8 bg-white shadow-sm space-y-6 animate-in fade-in">
          
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mx-auto shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-black">
              Tailor Your Reading Profile
            </h2>
            <p className="text-xs text-neutral-600 font-medium">
              Configure your academic areas to calibrate your AI discovery feed.
            </p>
          </div>

          <form onSubmit={handleSavePreferences} className="space-y-5 text-xs">
            <div>
              <label className="font-black text-black block mb-2">
                Favorite Topics & Disciplines
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.filter(c => c !== 'All').map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleGenre(cat)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all border-2 ${
                      selectedGenres.includes(cat)
                        ? 'bg-black text-white border-black shadow-xs'
                        : 'bg-white text-black border-black hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-black text-black block mb-1">
                  Daily Reading Goal (Mins)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  step={5}
                  value={dailyGoalMinutes}
                  onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white font-bold text-black"
                />
              </div>

              <div>
                <label className="font-black text-black block mb-1">
                  Preferred Format
                </label>
                <select
                  value={preferredFormat}
                  onChange={(e) => setPreferredFormat(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white font-bold text-black"
                >
                  <option value="ebook">Digital E-Book</option>
                  <option value="audiobook">Audiobook</option>
                  <option value="pdf">Academic PDF</option>
                  <option value="physical">Physical Hardcover</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="save-preferences-btn"
            >
              <span>Launch SmartLibrary Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. FORGOT PASSWORD MODAL */}
      {/* ========================================================================= */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white border-2 border-black rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative">
            
            <button
              onClick={() => setShowForgotPasswordModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-neutral-500 hover:text-black hover:bg-slate-100 transition-colors border border-black/20"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black text-black">Reset Password</h3>
                <p className="text-xs text-neutral-600 font-bold">
                  Account Recovery & Access Assistance
                </p>
              </div>
            </div>

            {forgotSent ? (
              <div className="p-4 rounded-2xl bg-slate-100 border-2 border-black space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-black shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black text-black">Instructions Dispatched</p>
                    <p className="text-[11px] text-neutral-700 font-medium mt-0.5">
                      We have sent a secure temporary token and password reset link to <strong>{forgotEmail}</strong>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPasswordModal(false);
                    setForgotSent(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-black text-white font-black text-xs hover:bg-neutral-800 transition-colors"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 text-xs">
                <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                  Enter your registered institutional email address. We'll send you a password reset link and verification code.
                </p>

                <div>
                  <label className="font-black text-black block mb-1">
                    Account Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="user@smartlibrary.edu"
                      className="w-full pl-10 pr-3 py-3 rounded-xl border-2 border-black bg-white font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black font-black text-xs text-black hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isResetting}
                    className="px-5 py-2.5 rounded-xl bg-black text-white font-black text-xs hover:bg-neutral-800 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isResetting ? (
                      <span>Sending Link...</span>
                    ) : (
                      <>
                        <span>Send Reset Link</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
