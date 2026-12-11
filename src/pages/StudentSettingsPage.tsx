import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';
import {
  Sliders,
  User,
  BookOpen,
  Bell,
  Shield,
  Save,
  CheckCircle2,
  Sparkles,
  Lock,
  Layers,
  GraduationCap,
  Key,
  Globe,
  Eye,
  Check,
  Sun,
  Moon,
  Palette
} from 'lucide-react';

interface StudentSettingsPageProps {
  navigate: (route: string, param?: string) => void;
}

const AVAILABLE_DISCIPLINES = [
  'Computer Science & AI',
  'Software Architecture',
  'Cognitive Psychology',
  'Distributed Systems',
  'Algorithms & Data Structures',
  'Mathematics & Statistics',
  'Data Science & Analytics',
  'Cybersecurity & Cryptography',
  'Economics & Behavioral Science',
  'Human-Computer Interaction'
];

export const StudentSettingsPage: React.FC<StudentSettingsPageProps> = ({ navigate }) => {
  const { currentUser, updatePreferences } = useAuth();
  const { showToast } = useNotification();
  const { theme, setTheme } = useTheme();

  // Profile fields
  const [name, setName] = useState(currentUser?.name || 'Alex Morgan');
  const [email, setEmail] = useState(currentUser?.email || 'alex.morgan@university.edu');
  const [phone, setPhone] = useState(currentUser?.phone || '+1 (555) 234-8901');
  const [department, setDepartment] = useState(currentUser?.department || 'Computer Science & AI');
  const [membershipId] = useState(currentUser?.membershipId || 'LIB-STU-2024-8841');
  const [memberType] = useState(currentUser?.memberType || 'Student (Undergraduate)');
  const [address, setAddress] = useState(currentUser?.address?.street || '452 University Avenue, Apt 3B, Cambridge, MA 02138');
  const [maxLoanLimit] = useState(currentUser?.maxLoanLimit || 5);
  const [expiryDate] = useState(currentUser?.expiryDate || '2027-08-31');
  const [rfidTag] = useState(currentUser?.rfidTag || 'RFID-STU-8841-SEC');

  // Reading Goals & Preferences
  const [dailyMinutes, setDailyMinutes] = useState(currentUser?.preferences?.dailyGoalMinutes || 30);
  const [monthlyBooks, setMonthlyBooks] = useState(currentUser?.preferences?.monthlyBookGoal || 3);
  const [selectedDisciplines, setSelectedDisciplines] = useState<string[]>(
    currentUser?.preferences?.favoriteGenres || [
      'Computer Science & AI',
      'Distributed Systems',
      'Cognitive Psychology'
    ]
  );
  const [preferredFormat, setPreferredFormat] = useState(
    currentUser?.preferences?.preferredFormat?.[0] || 'ebook'
  );

  // Digital Reader Settings
  const [readerFontFamily, setReaderFontFamily] = useState('sans');
  const [readerFontSize, setReaderFontSize] = useState(18);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);

  // Notification Toggles
  const [notifyDueDates, setNotifyDueDates] = useState(true);
  const [notifyHolds, setNotifyHolds] = useState(true);
  const [notifyStudyGroups, setNotifyStudyGroups] = useState(true);
  const [enableAIRecommendations, setEnableAIRecommendations] = useState(true);

  // Toggle Discipline
  const toggleDiscipline = (disc: string) => {
    if (selectedDisciplines.includes(disc)) {
      if (selectedDisciplines.length > 1) {
        setSelectedDisciplines(selectedDisciplines.filter(d => d !== disc));
      } else {
        showToast('Selection Required', 'Keep at least one academic discipline active.', 'info');
      }
    } else {
      setSelectedDisciplines([...selectedDisciplines, disc]);
    }
  };

  // Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences(selectedDisciplines, dailyMinutes, preferredFormat);
    showToast('Settings Saved', 'Your student profile, reading goals, and AI preferences have been updated.', 'success');
  };

  return (
    <DashboardWrapper currentView="settings" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Sliders className="w-3.5 h-3.5" />
              Scholar Preferences & Calibration Studio
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Account & Reading Settings
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Configure your academic profile, daily reading targets, AI librarian recommendations, and notification telemetry.
            </p>
          </div>

          <button
            onClick={handleSaveSettings}
            className="px-5 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-2 shadow-md border-2 border-black transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-8">
          {/* Theme Option: Light (Black Borders & Fonts) / Dark Black (White Borders & Fonts) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Interface Theme & Contrast Mode</h3>
                <p className="text-xs text-black font-medium">Switch between high-contrast light and deep dark black themes</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Light Theme Option Card */}
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-5 rounded-2xl text-left border-3 transition-all cursor-pointer relative ${
                  theme === 'light'
                    ? 'border-black bg-slate-50 ring-2 ring-black shadow-md'
                    : 'border-black/30 bg-white hover:border-black/60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-white border-2 border-black flex items-center justify-center text-black shadow-xs">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-black">Light Theme</h4>
                      <span className="text-[10px] font-mono font-bold text-black/70">Classic Academic Light</span>
                    </div>
                  </div>
                  {theme === 'light' && (
                    <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-xs">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-white border-2 border-black mb-2 space-y-1">
                  <div className="flex items-center justify-between text-xs font-black text-black">
                    <span>Component Borders:</span>
                    <span className="font-mono bg-black text-white px-1.5 py-0.5 rounded text-[10px]">Solid Black</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-black text-black">
                    <span>Typography & Text:</span>
                    <span className="font-mono bg-black text-white px-1.5 py-0.5 rounded text-[10px]">Deep Black</span>
                  </div>
                </div>
                <p className="text-xs text-black font-medium">
                  Crisp black component borders with black fonts on an ambient frosted light canvas.
                </p>
              </button>

              {/* Dark Black Theme Option Card */}
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-5 rounded-2xl text-left border-3 transition-all cursor-pointer relative ${
                  theme === 'dark'
                    ? 'border-black bg-black text-white ring-2 ring-black shadow-md'
                    : 'border-black/30 bg-slate-900 text-white hover:border-black/60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-black border-2 border-white flex items-center justify-center text-white shadow-xs">
                      <Moon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">Dark Black Theme</h4>
                      <span className="text-[10px] font-mono font-bold text-white/70">Ultra Dark Black</span>
                    </div>
                  </div>
                  {theme === 'dark' && (
                    <span className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center text-xs">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-black border-2 border-white mb-2 space-y-1">
                  <div className="flex items-center justify-between text-xs font-black text-white">
                    <span>Component Borders:</span>
                    <span className="font-mono bg-white text-black px-1.5 py-0.5 rounded text-[10px]">Solid White</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-black text-white">
                    <span>Typography & Text:</span>
                    <span className="font-mono bg-white text-black px-1.5 py-0.5 rounded text-[10px]">Pure White</span>
                  </div>
                </div>
                <p className="text-xs text-white/90 font-medium">
                  Deep dark black canvas with crisp white component borders and high-contrast white fonts.
                </p>
              </button>
            </div>
          </div>

          {/* 1. Scholar Identity & Academic Profile */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Scholar Identity & Clearance</h3>
                <p className="text-xs text-black font-medium">Verified University credentials and faculty department</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Full Legal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Institutional Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Contact Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Academic Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Membership / Scholar ID</label>
                <input
                  type="text"
                  value={membershipId}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-slate-100 text-black font-mono font-black text-xs cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Member Tier & Classification</label>
                <input
                  type="text"
                  value={memberType}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-slate-100 text-black font-bold text-xs cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Max Active Loans</label>
                <input
                  type="text"
                  value={`${maxLoanLimit} Physical / Digital Loans`}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-slate-100 text-black font-bold text-xs cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-black">Card Expiry & RFID</label>
                <input
                  type="text"
                  value={`Valid thru ${expiryDate} (${rfidTag})`}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-slate-100 text-black font-mono font-bold text-xs cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="block text-xs font-black text-black">Primary Mailing & Delivery Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium text-xs focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          {/* 2. Reading Goals & Daily Habit Engine */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Reading Targets & Daily Goals</h3>
                <p className="text-xs text-black font-medium">Fine-tune your personal streak milestones and book volume goals</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Daily Minutes */}
              <div className="p-5 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-black">Daily Reading Target</span>
                  <span className="text-lg font-black font-mono text-black">{dailyMinutes} Minutes / Day</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-black text-black/60">
                  <span>10 mins (Light)</span>
                  <span>30 mins (Standard)</span>
                  <span>60 mins (Intensive)</span>
                  <span>120 mins (Mastery)</span>
                </div>
              </div>

              {/* Monthly Books */}
              <div className="p-5 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-black">Monthly Completed Books</span>
                  <span className="text-lg font-black font-mono text-black">{monthlyBooks} Volumes / Month</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={monthlyBooks}
                  onChange={(e) => setMonthlyBooks(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-black text-black/60">
                  <span>1 Volume</span>
                  <span>3 Volumes</span>
                  <span>5 Volumes</span>
                  <span>10 Volumes</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Academic Disciplines & AI Matching */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Disciplines of Interest (AI Grounding)</h3>
                <p className="text-xs text-black font-medium">Select subjects to calibrate automated recommendations and syllabus curations</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {AVAILABLE_DISCIPLINES.map(disc => {
                const isSelected = selectedDisciplines.includes(disc);
                return (
                  <button
                    type="button"
                    key={disc}
                    onClick={() => toggleDiscipline(disc)}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 border-2 border-black cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white shadow-sm'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{disc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Digital Reader & Accessibility Preferences */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Digital E-Reader & Audio Defaults</h3>
                <p className="text-xs text-black font-medium">Customize typography, font family, and Text-to-Speech synthesis</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-black text-black">Default Font Family</label>
                <select
                  value={readerFontFamily}
                  onChange={(e) => setReaderFontFamily(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="sans">Clean Modern Sans</option>
                  <option value="serif">Academic Serif (Georgia)</option>
                  <option value="mono">Monospace Engineering</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black text-black">Default Font Size ({readerFontSize}px)</label>
                <input
                  type="range"
                  min={14}
                  max={26}
                  value={readerFontSize}
                  onChange={(e) => setReaderFontSize(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer pt-2"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black text-black">Text-to-Speech Voice Rate ({ttsSpeed}x)</label>
                <input
                  type="range"
                  min={0.75}
                  max={2.0}
                  step={0.25}
                  value={ttsSpeed}
                  onChange={(e) => setTtsSpeed(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer pt-2"
                />
              </div>
            </div>
          </div>

          {/* 5. Notification Telemetry & Security */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b-2 border-black pb-4">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black">Notification Telemetry & Privacy</h3>
                <p className="text-xs text-black font-medium">Control due date dispatch alerts and AI recommendations</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="text-xs font-black text-black block">Loan Due Date Reminders</span>
                  <span className="text-[11px] text-black/70 font-medium">Get notified 3 days prior to book return deadlines</span>
                </div>
                <input
                  type="checkbox"
                  checked={notifyDueDates}
                  onChange={(e) => setNotifyDueDates(e.target.checked)}
                  className="w-5 h-5 accent-black rounded border-2 border-black"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="text-xs font-black text-black block">Hold & Reservation Ready Alerts</span>
                  <span className="text-[11px] text-black/70 font-medium">Instant SMS/email when book arrives at desk</span>
                </div>
                <input
                  type="checkbox"
                  checked={notifyHolds}
                  onChange={(e) => setNotifyHolds(e.target.checked)}
                  className="w-5 h-5 accent-black rounded border-2 border-black"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="text-xs font-black text-black block">Study Circle Mentions</span>
                  <span className="text-[11px] text-black/70 font-medium">Alerts when peers ask questions in your reading groups</span>
                </div>
                <input
                  type="checkbox"
                  checked={notifyStudyGroups}
                  onChange={(e) => setNotifyStudyGroups(e.target.checked)}
                  className="w-5 h-5 accent-black rounded border-2 border-black"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="text-xs font-black text-black block">AI Personalized Pathways</span>
                  <span className="text-[11px] text-black/70 font-medium">Enable automatic recommendations tailored to coursework</span>
                </div>
                <input
                  type="checkbox"
                  checked={enableAIRecommendations}
                  onChange={(e) => setEnableAIRecommendations(e.target.checked)}
                  className="w-5 h-5 accent-black rounded border-2 border-black"
                />
              </label>
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="px-5 py-3 rounded-xl border-2 border-black text-xs font-black text-black hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel & Back to Dashboard
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save & Apply Settings</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardWrapper>
  );
};
