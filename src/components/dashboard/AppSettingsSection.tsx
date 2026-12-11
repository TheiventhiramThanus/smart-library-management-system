import React, { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import {
  Settings,
  BookOpen,
  Bell,
  Shield,
  HardDrive,
  UserCheck,
  Globe,
  Lock,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Sliders,
  Laptop,
  KeyRound,
  AlertTriangle,
  Smartphone,
  Save
} from 'lucide-react';

interface AppSettingsSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const AppSettingsSection: React.FC<AppSettingsSectionProps> = ({ navigate }) => {
  const { showToast } = useNotification();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<'reading' | 'notifications' | 'privacy' | 'data' | 'account'>('reading');

  // Reading Settings State
  const [defaultFontSize, setDefaultFontSize] = useState('16');
  const [defaultFontFamily, setDefaultFontFamily] = useState('Serif');
  const [defaultTheme, setDefaultTheme] = useState('Light');
  const [defaultLineHeight, setDefaultLineHeight] = useState('1.6');
  const [defaultLayout, setDefaultLayout] = useState('Single');
  const [autoBookmark, setAutoBookmark] = useState(true);
  const [pageTransition, setPageTransition] = useState('Slide');

  // Notification Settings State
  const [dailyReminderTime, setDailyReminderTime] = useState('20:00');
  const [taskDueReminder, setTaskDueReminder] = useState('1_day_before');
  const [goalDeadlineReminder, setGoalDeadlineReminder] = useState('Weekly');
  const [recFrequency, setRecFrequency] = useState('Daily');
  const [availAlerts, setAvailAlerts] = useState('Instant');
  const [achievementCelebrations, setAchievementCelebrations] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);

  // Privacy Settings State
  const [profileVisibility, setProfileVisibility] = useState('Public');
  const [showActivity, setShowActivity] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Account Settings State
  const [appLanguage, setAppLanguage] = useState('English (US)');
  const [timezone, setTimezone] = useState('UTC -5 (Eastern Standard Time)');

  // Active Sessions State
  const [sessions, setSessions] = useState([
    { id: '1', device: 'Chrome on macOS (Current)', ip: '192.168.1.104', location: 'Boston, USA', active: true },
    { id: '2', device: 'Safari on iPhone 15 Pro', ip: '172.56.21.90', location: 'Cambridge, USA', active: false },
    { id: '3', device: 'Firefox on Linux ThinkPad', ip: '10.0.4.12', location: 'University Library Lab', active: false }
  ]);

  const handleSaveSettings = () => {
    showToast('Settings Saved', 'All preferences and configurations updated.', 'success');
  };

  const handleClearCache = () => {
    showToast('Cache Cleared', 'Freed 48.4 MB of temporary reader assets.', 'info');
  };

  const handleExportData = (format: string) => {
    const data = {
      user: user?.name,
      settings: { defaultFontSize, defaultFontFamily, defaultTheme },
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academic-reading-data.${format.toLowerCase()}`;
    a.click();
    showToast('Export Complete', `Downloaded reading portfolio in ${format} format.`, 'success');
  };

  const handleRevokeSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    showToast('Session Revoked', 'Logged out of remote device successfully.', 'info');
  };

  return (
    <div className="space-y-6" id="app-settings-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <Settings className="w-4 h-4 text-white" />
              28. Comprehensive System Configuration Center
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Application Preferences & Controls</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Customize typography ergonomics, telemetry alerts, privacy boundaries, and data export pipelines.
            </p>
          </div>

          <button
            onClick={handleSaveSettings}
            className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
          </button>
        </div>

        {/* Tab Navigation Strip */}
        <div className="pt-2 border-t border-neutral-800 flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'reading', label: 'Reading Ergonomics', icon: BookOpen },
            { id: 'notifications', label: 'Notification Rules', icon: Bell },
            { id: 'privacy', label: 'Privacy & 2FA', icon: Shield },
            { id: 'data', label: 'Data & Storage', icon: HardDrive },
            { id: 'account', label: 'Account & SSO', icon: UserCheck },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border cursor-pointer flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-white text-black border-white'
                    : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Reading Ergonomics */}
      {activeTab === 'reading' && (
        <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
            <BookOpen className="w-5 h-5 text-black" />
            <h3 className="font-black text-base text-black">Default Typography & Reader Ergonomics</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Default Font Size</label>
              <select
                value={defaultFontSize}
                onChange={e => setDefaultFontSize(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="14">14px (Compact)</option>
                <option value="16">16px (Standard Reading)</option>
                <option value="18">18px (Large Scholastic)</option>
                <option value="20">20px (Extra Large)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Default Font Family</label>
              <select
                value={defaultFontFamily}
                onChange={e => setDefaultFontFamily(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="Serif">Academic Serif (Georgia/Merriweather)</option>
                <option value="Sans">Modern Sans (Plus Jakarta Sans)</option>
                <option value="Mono">Technical Monospace (JetBrains)</option>
                <option value="OpenDyslexic">OpenDyslexic (Accessibility)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Default Reading Theme</label>
              <select
                value={defaultTheme}
                onChange={e => setDefaultTheme(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="Light">High-Contrast Light</option>
                <option value="Dark">OLED Night Dark</option>
                <option value="Sepia">Warm Sepia Tone</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Default Line Height</label>
              <select
                value={defaultLineHeight}
                onChange={e => setDefaultLineHeight(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="1.4">1.4 (Dense)</option>
                <option value="1.6">1.6 (Recommended)</option>
                <option value="1.8">1.8 (Spacious)</option>
                <option value="2.0">2.0 (Double Spaced)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Page Layout Mode</label>
              <select
                value={defaultLayout}
                onChange={e => setDefaultLayout(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="Single">Single Page Continuous</option>
                <option value="Double">Double Page Book Spread</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Page Transition Effect</label>
              <select
                value={pageTransition}
                onChange={e => setPageTransition(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="Slide">Horizontal Slide</option>
                <option value="Fade">Subtle Fade</option>
                <option value="None">Instant Jump (No Animation)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="auto-bookmark-toggle"
              checked={autoBookmark}
              onChange={e => setAutoBookmark(e.target.checked)}
              className="rounded border-black text-black cursor-pointer"
            />
            <label htmlFor="auto-bookmark-toggle" className="text-xs font-bold text-black cursor-pointer">
              Auto-bookmark last read position upon exiting reader
            </label>
          </div>
        </div>
      )}

      {/* Tab 2: Notifications */}
      {activeTab === 'notifications' && (
        <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
            <Bell className="w-5 h-5 text-black" />
            <h3 className="font-black text-base text-black">Notification Triggers & Channels</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Daily Reading Habit Reminder</label>
                <input
                  type="time"
                  value={dailyReminderTime}
                  onChange={e => setDailyReminderTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Task Due Reminders</label>
                <select
                  value={taskDueReminder}
                  onChange={e => setTaskDueReminder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  <option value="1_day_before">24 Hours Before Deadline</option>
                  <option value="1_hour_before">1 Hour Before Deadline</option>
                  <option value="both">Both 24h and 1h alerts</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Goal Deadline Cadence</label>
                <select
                  value={goalDeadlineReminder}
                  onChange={e => setGoalDeadlineReminder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  <option value="Weekly">Weekly Progress Digest</option>
                  <option value="Monthly">Monthly Milestone Summary</option>
                  <option value="Off">Turn Off Goal Alerts</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-neutral-50 border border-black">
              <h4 className="font-black text-xs text-black uppercase mb-2">Delivery Channels & Preferences</h4>

              <label className="flex items-center justify-between text-xs font-bold text-black cursor-pointer">
                <span>In-App Telemetry & Toast Alerts</span>
                <input type="checkbox" defaultChecked className="rounded border-black text-black" />
              </label>

              <label className="flex items-center justify-between text-xs font-bold text-black cursor-pointer">
                <span>Email Digest Updates</span>
                <input
                  type="checkbox"
                  checked={emailNotifs}
                  onChange={e => setEmailNotifs(e.target.checked)}
                  className="rounded border-black text-black"
                />
              </label>

              <label className="flex items-center justify-between text-xs font-bold text-black cursor-pointer">
                <span>Browser Push Notifications</span>
                <input
                  type="checkbox"
                  checked={pushNotifs}
                  onChange={e => setPushNotifs(e.target.checked)}
                  className="rounded border-black text-black"
                />
              </label>

              <label className="flex items-center justify-between text-xs font-bold text-black cursor-pointer">
                <span>Achievement Unlocked Celebrations</span>
                <input
                  type="checkbox"
                  checked={achievementCelebrations}
                  onChange={e => setAchievementCelebrations(e.target.checked)}
                  className="rounded border-black text-black"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Privacy & 2FA */}
      {activeTab === 'privacy' && (
        <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
            <Shield className="w-5 h-5 text-black" />
            <h3 className="font-black text-base text-black">Privacy Boundaries & Two-Factor Authentication</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Academic Profile Visibility</label>
                <select
                  value={profileVisibility}
                  onChange={e => setProfileVisibility(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  <option value="Public">Public (Visible in university student directory)</option>
                  <option value="Faculty">Faculty & Peers Only</option>
                  <option value="Private">Private (Completely Hidden)</option>
                </select>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showActivity}
                    onChange={e => setShowActivity(e.target.checked)}
                    className="rounded border-black text-black"
                  />
                  Broadcast active reading sessions to campus study groups
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showStats}
                    onChange={e => setShowStats(e.target.checked)}
                    className="rounded border-black text-black"
                  />
                  Display reading streak & badge XP on public profile
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-100 border border-black space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-black" />
                    <span className="font-black text-xs text-black">Two-Factor Authentication (2FA)</span>
                  </div>
                  <button
                    onClick={() => {
                      setTwoFactorEnabled(!twoFactorEnabled);
                      showToast(
                        !twoFactorEnabled ? '2FA Enabled' : '2FA Disabled',
                        !twoFactorEnabled ? 'TOTP Authenticator enabled.' : '2FA turned off.',
                        'success'
                      );
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer border border-black ${
                      twoFactorEnabled ? 'bg-black text-white' : 'bg-white text-black'
                    }`}
                  >
                    {twoFactorEnabled ? 'Enabled' : 'Enable 2FA'}
                  </button>
                </div>
                <p className="text-[11px] text-neutral-600">
                  Protect student credentials using Google Authenticator, YubiKey, or institutional Duo Mobile.
                </p>
              </div>
            </div>

            {/* Active Sessions List */}
            <div className="space-y-3">
              <h4 className="font-black text-xs text-black uppercase">Active Login Sessions ({sessions.length})</h4>
              <div className="space-y-2">
                {sessions.map(s => (
                  <div key={s.id} className="p-3 rounded-xl bg-neutral-50 border border-black flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-black flex items-center gap-1.5">
                        <Laptop className="w-3.5 h-3.5" />
                        <span>{s.device}</span>
                      </div>
                      <div className="text-[10px] text-neutral-500 font-mono">
                        {s.ip} • {s.location}
                      </div>
                    </div>
                    {!s.active ? (
                      <button
                        onClick={() => handleRevokeSession(s.id)}
                        className="px-2 py-1 rounded bg-white text-black border border-black text-[10px] font-bold hover:bg-neutral-200 cursor-pointer"
                      >
                        Revoke
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black text-white">Current</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Data & Storage */}
      {activeTab === 'data' && (
        <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
            <HardDrive className="w-5 h-5 text-black" />
            <h3 className="font-black text-base text-black">Local Cache & Scholastic Data Portability</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-2xl bg-neutral-50 border border-black space-y-3">
              <h4 className="font-black text-xs text-black uppercase">Storage Consumption</h4>
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span>Downloaded Volumes (4 books)</span>
                  <span className="font-mono">1.2 GB</span>
                </div>
                <div className="flex items-center justify-between font-bold">
                  <span>Offline Reader Cache</span>
                  <span className="font-mono">48.4 MB</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleClearCache}
                  className="w-full py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 transition-colors cursor-pointer border border-black"
                >
                  Clear Temporary Reader Cache
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-black space-y-3">
              <h4 className="font-black text-xs text-black uppercase">Export Full Reading History</h4>
              <p className="text-xs text-neutral-600">
                Download your complete reading logs, time telemetry, annotations, and goals in standard open formats.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleExportData('JSON')}
                  className="flex-1 py-2 rounded-xl bg-white text-black border-2 border-black text-xs font-black hover:bg-neutral-100 cursor-pointer"
                >
                  Export JSON
                </button>
                <button
                  onClick={() => handleExportData('CSV')}
                  className="flex-1 py-2 rounded-xl bg-white text-black border-2 border-black text-xs font-black hover:bg-neutral-100 cursor-pointer"
                >
                  Export CSV
                </button>
                <button
                  onClick={() => handleExportData('PDF')}
                  className="flex-1 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 cursor-pointer border border-black"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Account & SSO */}
      {activeTab === 'account' && (
        <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
            <UserCheck className="w-5 h-5 text-black" />
            <h3 className="font-black text-base text-black">University SSO & Institutional Account</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Language Preference</label>
                <select
                  value={appLanguage}
                  onChange={e => setAppLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  <option value="English (US)">English (US)</option>
                  <option value="Spanish">Español (Spanish)</option>
                  <option value="German">Deutsch (German)</option>
                  <option value="French">Français (French)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-black uppercase mb-1">Timezone</label>
                <select
                  value={timezone}
                  onChange={e => setTimezone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
                >
                  <option value="UTC -5 (Eastern Standard Time)">UTC -5 (Eastern Standard Time)</option>
                  <option value="UTC +0 (Greenwich Mean Time)">UTC +0 (Greenwich Mean Time)</option>
                  <option value="UTC +1 (Central European Time)">UTC +1 (Central European Time)</option>
                  <option value="UTC -8 (Pacific Standard Time)">UTC -8 (Pacific Standard Time)</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-neutral-50 border border-black text-xs">
              <h4 className="font-black text-xs text-black uppercase">Institutional Single Sign-On (SSO)</h4>
              <div className="p-3 rounded-xl bg-white border border-black flex items-center justify-between">
                <div>
                  <div className="font-black text-black">University Shibboleth / SAML</div>
                  <div className="text-[10px] text-neutral-500 font-mono">Connected: alex.morgan@oxford.edu</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold">Active</span>
              </div>

              <div className="pt-2">
                <button
                  onClick={logout}
                  className="w-full py-2.5 rounded-xl bg-red-600 text-white text-xs font-black hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Log Out of Academic Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
