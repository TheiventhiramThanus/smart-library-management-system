import React, { useState } from 'react';
import {
  Bell,
  Send,
  Calendar,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  RefreshCw,
  Mail,
  Smartphone,
  AppWindow,
  Search,
  Filter,
  X,
  Sparkles,
  BookOpen,
  Target
} from 'lucide-react';
import { AdminNotificationLog, MOCK_NOTIFICATION_LOGS } from '../../data/mockAdminModulesData';

interface AdminNotificationsCenterProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminNotificationsCenter: React.FC<AdminNotificationsCenterProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [logs, setLogs] = useState<AdminNotificationLog[]>(MOCK_NOTIFICATION_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [notifType, setNotifType] = useState<'system' | 'new_book' | 'reading_reminder' | 'goal_reminder' | 'maintenance' | 'recommendation'>('system');
  const [targetAudience, setTargetAudience] = useState<'all' | 'students' | 'faculty' | 'librarians' | 'selected'>('all');
  const [channels, setChannels] = useState<{ inApp: boolean; email: boolean; push: boolean }>({
    inApp: true,
    email: true,
    push: false
  });
  const [scheduleType, setScheduleType] = useState<'now' | 'scheduled' | 'recurring'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState('2026-08-18T10:00');
  const [recurringFrequency, setRecurringFrequency] = useState('weekly');

  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || l.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || l.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;

    const deliveryChannels: ('in-app' | 'email' | 'push')[] = [];
    if (channels.inApp) deliveryChannels.push('in-app');
    if (channels.email) deliveryChannels.push('email');
    if (channels.push) deliveryChannels.push('push');

    const recipientCountMap = {
      all: 1530,
      students: 840,
      faculty: 180,
      librarians: 12,
      selected: 45
    };

    const count = recipientCountMap[targetAudience];

    const newLog: AdminNotificationLog = {
      id: `NOTIF-LOG-${Date.now().toString().slice(-2)}`,
      title,
      message,
      type: notifType,
      targetAudience,
      recipientsCount: count,
      deliveryChannels,
      scheduleType,
      status: scheduleType === 'now' ? 'delivered' : 'scheduled',
      sentAt: scheduleType === 'now' ? 'Just now' : scheduledDateTime.replace('T', ' '),
      readRate: scheduleType === 'now' ? 0 : 0,
      deliveredCount: scheduleType === 'now' ? count : 0,
      failedCount: 0
    };

    setLogs(prev => [newLog, ...prev]);
    onShowToast(
      scheduleType === 'now' ? 'Notification Dispatched' : 'Notification Scheduled',
      `"${title}" queued for ${count} recipients across ${deliveryChannels.join(', ')}.`,
      'success'
    );

    if (onAddAuditLog) {
      onAddAuditLog('Notification Broadcast', `"${title}" -> ${targetAudience} (${deliveryChannels.join(', ')})`);
    }

    // Reset Form
    setTitle('');
    setMessage('');
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
    onShowToast('Log Removed', 'Notification record deleted from history.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Compose & Dispatch Notification */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b-2 border-black">
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-black">Compose & Broadcast</h3>
              <p className="text-xs text-black font-medium">Multi-channel institutional messaging</p>
            </div>
          </div>

          <form onSubmit={handleSendNotification} className="space-y-4 text-xs font-black">
            <div className="space-y-1">
              <label className="block text-black">Notification Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Campus Library Orientation & System Update"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-black">Notification Message Body</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={3}
                placeholder="Compose clear instructions, book announcements, or goal reminders..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-black">Notification Category</label>
                <select
                  value={notifType}
                  onChange={e => setNotifType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value="system">System Announcement</option>
                  <option value="new_book">New Monograph Arrival</option>
                  <option value="reading_reminder">Reading Habit Reminder</option>
                  <option value="goal_reminder">Goal / Milestone Alert</option>
                  <option value="maintenance">Maintenance Notice</option>
                  <option value="recommendation">AI Pick Highlight</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Target Audience</label>
                <select
                  value={targetAudience}
                  onChange={e => setTargetAudience(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value="all">All Library Members (1,530)</option>
                  <option value="students">Undergraduate Scholars (840)</option>
                  <option value="faculty">Faculty & Researchers (180)</option>
                  <option value="librarians">Librarians & Staff (12)</option>
                  <option value="selected">Selected Cohort List (45)</option>
                </select>
              </div>
            </div>

            {/* Delivery Channels */}
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 border-2 border-black">
              <span className="text-[11px] font-black uppercase text-black/60 block">Delivery Channels</span>
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={channels.inApp}
                    onChange={e => setChannels({ ...channels, inApp: e.target.checked })}
                    className="w-4 h-4 accent-black rounded"
                  />
                  <span className="flex items-center gap-1"><AppWindow className="w-3.5 h-3.5" /> In-App</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={channels.email}
                    onChange={e => setChannels({ ...channels, email: e.target.checked })}
                    className="w-4 h-4 accent-black rounded"
                  />
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={channels.push}
                    onChange={e => setChannels({ ...channels, push: e.target.checked })}
                    className="w-4 h-4 accent-black rounded"
                  />
                  <span className="flex items-center gap-1"><Smartphone className="w-3.5 h-3.5" /> Push</span>
                </label>
              </div>
            </div>

            {/* Scheduling */}
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 border-2 border-black">
              <span className="text-[11px] font-black uppercase text-black/60 block">Timing & Scheduling</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setScheduleType('now')}
                  className={`flex-1 py-1.5 rounded-lg border border-black font-black text-xs ${
                    scheduleType === 'now' ? 'bg-black text-white' : 'bg-white text-black'
                  }`}
                >
                  Send Immediately
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleType('scheduled')}
                  className={`flex-1 py-1.5 rounded-lg border border-black font-black text-xs ${
                    scheduleType === 'scheduled' ? 'bg-black text-white' : 'bg-white text-black'
                  }`}
                >
                  Schedule Date
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleType('recurring')}
                  className={`flex-1 py-1.5 rounded-lg border border-black font-black text-xs ${
                    scheduleType === 'recurring' ? 'bg-black text-white' : 'bg-white text-black'
                  }`}
                >
                  Recurring
                </button>
              </div>

              {scheduleType === 'scheduled' && (
                <div className="pt-2">
                  <input
                    type="datetime-local"
                    value={scheduledDateTime}
                    onChange={e => setScheduledDateTime(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-black bg-white font-mono text-xs"
                  />
                </div>
              )}

              {scheduleType === 'recurring' && (
                <div className="pt-2">
                  <select
                    value={recurringFrequency}
                    onChange={e => setRecurringFrequency(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-black bg-white font-bold text-xs"
                  >
                    <option value="daily">Daily Morning Digest (08:00 AM)</option>
                    <option value="weekly">Weekly Monday Sprint (09:00 AM)</option>
                    <option value="monthly">Monthly Reading Wrap-up</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Notification</span>
            </button>
          </form>
        </div>

        {/* Right 2 Cols: Broadcast History & Telemetry */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
              <div>
                <h3 className="text-lg font-black text-black flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Dispatch Logs & Delivery Telemetry
                </h3>
                <p className="text-xs text-black font-medium">
                  Monitor delivery status, scholar open rates, and channel delivery reliability.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={typeFilter}
                  onChange={e => setTypeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border-2 border-black bg-white text-xs font-black"
                >
                  <option value="all">All Types</option>
                  <option value="system">System</option>
                  <option value="new_book">New Book</option>
                  <option value="reading_reminder">Reading</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            {/* List */}
            <div className="space-y-3">
              {filteredLogs.map(log => (
                <div key={log.id} className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-slate-100">
                          {log.type.replace('_', ' ')}
                        </span>
                        <h4 className="font-black text-black text-sm">{log.title}</h4>
                      </div>
                      <p className="text-xs text-black/80 font-medium">{log.message}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="p-1 rounded-lg hover:bg-slate-100 text-black/60 hover:text-black"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Telemetry row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10 text-xs font-mono">
                    <div className="flex items-center gap-3">
                      <span>Audience: <strong>{log.targetAudience}</strong> ({log.recipientsCount})</span>
                      <span>Channels: <strong>{log.deliveryChannels.join(', ')}</strong></span>
                      <span>Sent: <strong>{log.sentAt}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-black text-black">
                        Open Rate: {log.readRate}%
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black ${
                        log.status === 'delivered' ? 'bg-slate-100 text-black' : 'bg-black text-white'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
