import React, { useState } from 'react';
import {
  Settings,
  Save,
  Shield,
  Database,
  Sliders,
  Sparkles,
  Lock,
  Globe,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  SlidersHorizontal,
  Clock,
  HardDrive,
  Cpu,
  Key,
  Sun,
  Moon,
  Palette,
  Check
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface AdminSystemSettingsProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminSystemSettings: React.FC<AdminSystemSettingsProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'general' | 'policies' | 'reading' | 'ai' | 'storage' | 'security' | 'backup'>('general');

  // General settings state
  const [libraryName, setLibraryName] = useState('Athena Scholars Digital Library');
  const [description, setDescription] = useState('Institutional scholarly repository and collaborative e-reading ecosystem.');
  const [contactEmail, setContactEmail] = useState('library-administration@athena-academy.edu');
  const [supportPhone, setSupportPhone] = useState('+1 (555) 492-8010');
  const [defaultLanguage, setDefaultLanguage] = useState('en');
  const [timezone, setTimezone] = useState('America/New_York');

  // Policy state
  const [maxBorrowLimit, setMaxBorrowLimit] = useState(6);
  const [maxBorrowDays, setMaxBorrowDays] = useState(21);
  const [renewalLimit, setRenewalLimit] = useState(2);
  const [overdueFinePerDay, setOverdueFinePerDay] = useState(0.50);
  const [allowReservations, setAllowReservations] = useState(true);
  const [allowDigitalDownloads, setAllowDigitalDownloads] = useState(true);

  // Reading gamification state
  const [readingGoalsEnabled, setReadingGoalsEnabled] = useState(true);
  const [dailyRemindersEnabled, setDailyRemindersEnabled] = useState(true);
  const [streaksEnabled, setStreaksEnabled] = useState(true);
  const [achievementsEnabled, setAchievementsEnabled] = useState(true);
  const [pointsMultiplier, setPointsMultiplier] = useState(1.5);

  // AI settings state
  const [aiEngineEnabled, setAiEngineEnabled] = useState(true);
  const [aiUpdateInterval, setAiUpdateInterval] = useState('hourly');
  const [semanticSensitivity, setSemanticSensitivity] = useState(85);
  const [anonymizeScholarData, setAnonymizeScholarData] = useState(true);

  // Storage settings state
  const [maxUploadSizeMB, setMaxUploadSizeMB] = useState(250);
  const [allowedFormats, setAllowedFormats] = useState('PDF, EPUB, MOBI, DJVU, DOCX');
  const [storageProvider, setStorageProvider] = useState('gcs');
  const [backupSchedule, setBackupSchedule] = useState('daily');

  // Security state
  const [twoFactorEnforced, setTwoFactorEnforced] = useState(false);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(60);
  const [maxLoginAttempts, setMaxLoginAttempts] = useState(5);
  const [ipWhitelist, setIpWhitelist] = useState('10.0.0.0/8, 172.16.0.0/12, 192.168.1.0/24');

  // Maintenance state
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Settings Saved', 'System configuration parameters committed and propagated across all nodes.', 'success');
    if (onAddAuditLog) {
      onAddAuditLog('System Configuration Saved', `Updated ${activeTab.toUpperCase()} directives`);
    }
  };

  const handleBackupNow = () => {
    onShowToast('Backup Dispatched', 'Snapshotting database state and object stores to cold archive...', 'info');
    if (onAddAuditLog) {
      onAddAuditLog('Manual Database Backup Created', 'Full snapshot (Postgres + Object Store)');
    }
  };

  const handleFlushCache = () => {
    onShowToast('Cache Flushed', 'Purged in-memory Redis queries and CDN edge cache.', 'success');
    if (onAddAuditLog) {
      onAddAuditLog('System Cache Purged', 'Redis + CDN edge');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Institutional System Master Settings & Orchestration
            </h3>
            <p className="text-xs text-black font-medium">
              Configure library policies, reading gamification, AI neural sensitivities, security parameters, and backups.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFlushCache}
              className="px-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Flush Cache</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Commit Changes</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {[
            { id: 'general', label: 'General Info', icon: Globe },
            { id: 'policies', label: 'Loan Policies', icon: FileText },
            { id: 'reading', label: 'Gamification', icon: Clock },
            { id: 'ai', label: 'AI Parameters', icon: Sparkles },
            { id: 'storage', label: 'Storage & I/O', icon: HardDrive },
            { id: 'security', label: 'Security & 2FA', icon: Shield },
            { id: 'backup', label: 'Backups', icon: Database }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`p-3 rounded-xl border-2 border-black font-black text-xs flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === tab.id ? 'bg-black text-white shadow-md' : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <form onSubmit={handleSaveAll} className="space-y-6">
          {/* GENERAL TAB */}
          {activeTab === 'general' && (
            <div className="space-y-4 text-xs font-black">
              {/* Interface Theme Option */}
              <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b-2 border-black">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    <span className="text-sm font-black">Institutional Interface Theme & Contrast Calibration</span>
                  </div>
                  <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded-full bg-black text-white">
                    Active: {theme === 'dark' ? 'Dark Black Mode' : 'Light Mode'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all ${
                      theme === 'light'
                        ? 'border-black bg-white ring-2 ring-black shadow-sm font-black'
                        : 'border-black/30 bg-white/70 hover:border-black/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Sun className="w-4 h-4 text-black" />
                        <span className="text-xs font-black text-black">Light Theme</span>
                      </div>
                      {theme === 'light' && <Check className="w-4 h-4 text-black" />}
                    </div>
                    <p className="text-[11px] text-black font-medium">
                      Components border and fonts are solid black on high-contrast crisp light surfaces.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all ${
                      theme === 'dark'
                        ? 'border-white bg-black text-white ring-2 ring-white shadow-sm font-black'
                        : 'border-black/30 bg-slate-900 text-white hover:border-black/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Moon className="w-4 h-4 text-white" />
                        <span className="text-xs font-black text-white">Dark Black Theme</span>
                      </div>
                      {theme === 'dark' && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <p className="text-[11px] text-white font-medium">
                      Components border and fonts are pure white on a deep dark black frosted canvas.
                    </p>
                  </button>
                </div>
              </div>

              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Library Identity & Localization</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Institution / Library Brand Name</label>
                  <input
                    type="text"
                    value={libraryName}
                    onChange={e => setLibraryName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Official Contact Email</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Repository Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Support Hotline Phone</label>
                  <input
                    type="text"
                    value={supportPhone}
                    onChange={e => setSupportPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Primary Interface Language</label>
                  <select
                    value={defaultLanguage}
                    onChange={e => setDefaultLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  >
                    <option value="en">English (US / UK Academic)</option>
                    <option value="fr">Français (French)</option>
                    <option value="de">Deutsch (German)</option>
                    <option value="es">Español (Spanish)</option>
                    <option value="ja">日本語 (Japanese)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black">System Timezone</label>
                  <select
                    value={timezone}
                    onChange={e => setTimezone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  >
                    <option value="America/New_York">Eastern Time (US / Canada)</option>
                    <option value="America/Chicago">Central Time (US / Canada)</option>
                    <option value="America/Los_Angeles">Pacific Time (US / Canada)</option>
                    <option value="UTC">Coordinated Universal Time (UTC)</option>
                    <option value="Europe/London">Greenwich Mean Time (London)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* POLICIES TAB */}
          {activeTab === 'policies' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Circulation & Borrowing Policy Directives</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Max Simultaneous Loans</label>
                  <input
                    type="number"
                    value={maxBorrowLimit}
                    onChange={e => setMaxBorrowLimit(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Standard Loan Duration (Days)</label>
                  <input
                    type="number"
                    value={maxBorrowDays}
                    onChange={e => setMaxBorrowDays(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Max Allowed Extensions</label>
                  <input
                    type="number"
                    value={renewalLimit}
                    onChange={e => setRenewalLimit(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Overdue Fine ($ per Day)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={overdueFinePerDay}
                    onChange={e => setOverdueFinePerDay(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Allow Physical Book Reservations</span>
                    <span className="text-[10px] text-black/60 font-medium">Scholars can place hold on currently checked-out volumes</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowReservations}
                    onChange={e => setAllowReservations(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Allow Offline Digital Downloads</span>
                    <span className="text-[10px] text-black/60 font-medium">Permit EPUB/PDF offline caching in reader</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowDigitalDownloads}
                    onChange={e => setAllowDigitalDownloads(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* READING GAMIFICATION TAB */}
          {activeTab === 'reading' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Scholar Motivation, Streaks & Gamification</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Reading Goals & Target Engine</span>
                    <span className="text-[10px] text-black/60 font-medium">Allow scholars to set yearly page and book milestones</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={readingGoalsEnabled}
                    onChange={e => setReadingGoalsEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Daily Reading Habit Streaks</span>
                    <span className="text-[10px] text-black/60 font-medium">Calculate unbroken daily study days</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={streaksEnabled}
                    onChange={e => setStreaksEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Academic Achievement Badges</span>
                    <span className="text-[10px] text-black/60 font-medium">Award verified badges for syllabus milestones</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={achievementsEnabled}
                    onChange={e => setAchievementsEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                  <div>
                    <span className="block text-black">Automated In-App Study Reminders</span>
                    <span className="text-[10px] text-black/60 font-medium">Gentle nudge at scholar's preferred reading time</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={dailyRemindersEnabled}
                    onChange={e => setDailyRemindersEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black rounded"
                  />
                </label>
              </div>

              <div className="space-y-1 pt-2 max-w-xs">
                <label className="block text-black">XP Multiplier for Research Monograph Reading</label>
                <input
                  type="number"
                  step="0.1"
                  value={pointsMultiplier}
                  onChange={e => setPointsMultiplier(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-black bg-white font-bold"
                />
              </div>
            </div>
          )}

          {/* AI SETTINGS TAB */}
          {activeTab === 'ai' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Neural Discovery & Vector Search Control</h4>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="block text-black">Master AI Recommendation Pipeline</span>
                  <span className="text-[10px] text-black/60 font-medium">Serve hybrid semantic and collaborative research suggestions</span>
                </div>
                <input
                  type="checkbox"
                  checked={aiEngineEnabled}
                  onChange={e => setAiEngineEnabled(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Embedding Recalculation Trigger</label>
                  <select
                    value={aiUpdateInterval}
                    onChange={e => setAiUpdateInterval(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  >
                    <option value="realtime">Real-time Incremental Update</option>
                    <option value="hourly">Hourly Batch Synchronization</option>
                    <option value="daily">Nightly Full Vector Re-indexing</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Semantic Match Sensitivity Threshold ({semanticSensitivity}%)</label>
                  <input
                    type="range"
                    min={50}
                    max={99}
                    value={semanticSensitivity}
                    onChange={e => setSemanticSensitivity(Number(e.target.value))}
                    className="w-full mt-2 accent-black cursor-pointer"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="block text-black">Anonymize Scholar Reading Telemetry for AI Training</span>
                  <span className="text-[10px] text-black/60 font-medium">Strip PII before generating institutional vector embeddings</span>
                </div>
                <input
                  type="checkbox"
                  checked={anonymizeScholarData}
                  onChange={e => setAnonymizeScholarData(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
              </label>
            </div>
          )}

          {/* STORAGE TAB */}
          {activeTab === 'storage' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">File Ingestion & Object Store Configuration</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Max Ingestion File Size (MB)</label>
                  <input
                    type="number"
                    value={maxUploadSizeMB}
                    onChange={e => setMaxUploadSizeMB(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Cloud Storage Provider Endpoint</label>
                  <select
                    value={storageProvider}
                    onChange={e => setStorageProvider(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  >
                    <option value="gcs">Google Cloud Storage (GCS Multi-Region)</option>
                    <option value="s3">Amazon Web Services (AWS S3 Glacier)</option>
                    <option value="local">Institutional On-Premise Storage Cluster</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Allowed Digital Extensions</label>
                <input
                  type="text"
                  value={allowedFormats}
                  onChange={e => setAllowedFormats(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-mono"
                />
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Authentication Shield & Access Restrictions</h4>

              <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border-2 border-black cursor-pointer">
                <div>
                  <span className="block text-black">Mandatory Two-Factor Authentication (2FA)</span>
                  <span className="text-[10px] text-black/60 font-medium">Require TOTP authenticator app for staff and faculty accounts</span>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactorEnforced}
                  onChange={e => setTwoFactorEnforced(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Session Idle Timeout (Minutes)</label>
                  <input
                    type="number"
                    value={sessionTimeoutMinutes}
                    onChange={e => setSessionTimeoutMinutes(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Max Consecutive Failed Logins</label>
                  <input
                    type="number"
                    value={maxLoginAttempts}
                    onChange={e => setMaxLoginAttempts(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Admin Access IP CIDR Whitelist</label>
                <input
                  type="text"
                  value={ipWhitelist}
                  onChange={e => setIpWhitelist(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-mono"
                />
              </div>
            </div>
          )}

          {/* BACKUP & MAINTENANCE TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-4 text-xs font-black">
              <h4 className="text-sm font-black text-black pb-2 border-b-2 border-black">Cold Backups & Disaster Recovery</h4>

              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black flex items-center justify-between">
                <div>
                  <h5 className="text-sm font-black text-black">Trigger Immediate Cold Backup</h5>
                  <p className="text-xs text-black/70 font-medium">Export full catalog, borrow ledger, and scholar profiles to immutable encrypted archive.</p>
                </div>
                <button
                  type="button"
                  onClick={handleBackupNow}
                  className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Database className="w-4 h-4" />
                  <span>Snapshot Now</span>
                </button>
              </div>

              <label className="flex items-center justify-between p-4 rounded-2xl border-2 border-black bg-slate-100 cursor-pointer">
                <div>
                  <span className="block text-black">Emergency Maintenance Mode</span>
                  <span className="text-[10px] text-black font-medium">Pause catalog modifications and lock e-reader checkouts for database maintenance</span>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={e => setMaintenanceMode(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
              </label>
            </div>
          )}

          <div className="flex justify-end pt-4 border-t-2 border-black">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>Save & Apply Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
