import React, { useState } from 'react';
import {
  Bell,
  Send,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mail,
  MessageSquare,
  FileText,
  Filter,
  RotateCcw,
  Users,
  Edit2,
  X
} from 'lucide-react';

interface NotificationLog {
  id: string;
  recipient: string;
  channel: 'Email' | 'SMS' | 'Push / In-App';
  type: 'Overdue Notice' | 'Hold Ready' | 'Fine Notice' | 'Broadcast' | 'Account Alert';
  subject: string;
  status: 'Delivered' | 'Pending' | 'Failed';
  sentAt: string;
}

const INITIAL_LOGS: NotificationLog[] = [
  {
    id: 'NOTIF-101',
    recipient: 'Sarah Jenkins (sarah.jenkins@university.edu)',
    channel: 'Email',
    type: 'Hold Ready',
    subject: 'Your Reserved Book is Ready for Pickup at Hold Shelf 04',
    status: 'Delivered',
    sentAt: '2026-02-17 09:30 AM'
  },
  {
    id: 'NOTIF-102',
    recipient: 'Marcus Chen (+1 555-019-2834)',
    channel: 'SMS',
    type: 'Overdue Notice',
    subject: 'Overdue Alert: "Artificial Intelligence: Modern Approach" is 14 days late',
    status: 'Delivered',
    sentAt: '2026-02-17 08:00 AM'
  },
  {
    id: 'NOTIF-103',
    recipient: 'All Engineering Students (580 recipients)',
    channel: 'Email',
    type: 'Broadcast',
    subject: 'Library Extended Hours During Midterm Finals Week',
    status: 'Delivered',
    sentAt: '2026-02-16 04:15 PM'
  },
  {
    id: 'NOTIF-104',
    recipient: 'David Kim (david.kim@university.edu)',
    channel: 'Email',
    type: 'Fine Notice',
    subject: 'Library Account Statement: $15.00 Unpaid Fine Balance',
    status: 'Failed',
    sentAt: '2026-02-16 02:00 PM'
  }
];

interface LibrarianNotificationsProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianNotifications: React.FC<LibrarianNotificationsProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const [logs, setLogs] = useState<NotificationLog[]>(INITIAL_LOGS);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [targetAudience, setTargetAudience] = useState('All Patrons');
  const [broadcastChannel, setBroadcastChannel] = useState('Email');
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastSubject || !broadcastBody) return;
    const newLog: NotificationLog = {
      id: `NOTIF-${Date.now()}`,
      recipient: `${targetAudience}`,
      channel: broadcastChannel as any,
      type: 'Broadcast',
      subject: broadcastSubject,
      status: 'Delivered',
      sentAt: 'Just now'
    };
    setLogs([newLog, ...logs]);
    setShowBroadcastModal(false);
    onShowToast(`Broadcast notification successfully dispatched to ${targetAudience}`, 'success');
  };

  const handleRetry = (log: NotificationLog) => {
    const updated: NotificationLog = { ...log, status: 'Delivered' };
    setLogs(prev => prev.map(item => item.id === log.id ? updated : item));
    onShowToast(`Retried notification to ${log.recipient}. Delivered.`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                Patron Communications
              </span>
              <span className="text-xs text-neutral-500 font-mono">Email, SMS & Alerts</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Notifications & Communication Center
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Trigger automated circulation reminders, compose campus announcements, and monitor delivery status.
            </p>
          </div>

          <button
            onClick={() => setShowBroadcastModal(true)}
            className="px-4 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Broadcast Notice</span>
          </button>
        </div>

        {/* Quick Trigger Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="p-3 bg-neutral-50 border border-neutral-300 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-black text-black">Due in 24 Hours</p>
              <p className="text-[10px] text-neutral-500">Auto-send courtesy alerts</p>
            </div>
            <button
              onClick={() => onShowToast('Dispatched 42 courtesy return reminders', 'success')}
              className="px-2.5 py-1 bg-black text-white text-[10px] font-bold rounded-lg hover:bg-neutral-800"
            >
              Run Job
            </button>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-300 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-black text-black">Overdue Notices</p>
              <p className="text-[10px] text-neutral-500">Batch process late loans</p>
            </div>
            <button
              onClick={() => onShowToast('Dispatched 12 overdue late warning notices', 'success')}
              className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg hover:bg-rose-700"
            >
              Send All
            </button>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-300 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-black text-black">Hold Ready Pickups</p>
              <p className="text-[10px] text-neutral-500">Notify patrons of arrivals</p>
            </div>
            <button
              onClick={() => onShowToast('Notified 3 members with ready holds', 'success')}
              className="px-2.5 py-1 bg-amber-600 text-white text-[10px] font-bold rounded-lg hover:bg-amber-700"
            >
              Dispatch
            </button>
          </div>
        </div>
      </div>

      {/* Delivery Logs Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Dispatch History & Audit</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {logs.length} Sent
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Recipient</th>
                <th className="p-3.5">Channel</th>
                <th className="p-3.5">Type & Subject</th>
                <th className="p-3.5">Sent Time</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="p-3.5 font-medium text-black">
                    {log.recipient}
                  </td>

                  <td className="p-3.5">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 border border-neutral-300 text-neutral-800">
                      {log.channel}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <p className="font-extrabold text-black">{log.type}</p>
                    <p className="text-[11px] text-neutral-600 truncate max-w-sm">{log.subject}</p>
                  </td>

                  <td className="p-3.5 font-mono text-[11px] text-neutral-500">{log.sentAt}</td>

                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                      log.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}>
                      {log.status}
                    </span>
                  </td>

                  <td className="p-3.5 text-right">
                    {log.status === 'Failed' && (
                      <button
                        onClick={() => handleRetry(log)}
                        className="px-2 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg hover:bg-neutral-800"
                      >
                        Retry Send
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* BROADCAST MODAL */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowBroadcastModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Compose Broadcast Announcement</h3>
            <p className="text-xs text-neutral-600 mb-4">Send mass communication to patrons, faculty, or class groups.</p>

            <form onSubmit={handleSendBroadcast} className="space-y-3 text-xs font-medium">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Target Group</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="All Patrons (Campus Wide)">All Patrons (Campus Wide)</option>
                    <option value="Undergraduate Students">Undergraduate Students</option>
                    <option value="Faculty & Staff">Faculty & Staff</option>
                    <option value="Researchers & Postdocs">Researchers & Postdocs</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Channel</label>
                  <select
                    value={broadcastChannel}
                    onChange={(e) => setBroadcastChannel(e.target.value)}
                    className="w-full p-2 border border-black rounded-xl bg-white"
                  >
                    <option value="Email">Email Digest</option>
                    <option value="SMS">SMS Alert</option>
                    <option value="In-App">In-App Banner</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Headline / Subject *</label>
                <input
                  type="text"
                  required
                  value={broadcastSubject}
                  onChange={(e) => setBroadcastSubject(e.target.value)}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="e.g. Library Closure for Holiday Observance"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Message Body *</label>
                <textarea
                  rows={4}
                  required
                  value={broadcastBody}
                  onChange={(e) => setBroadcastBody(e.target.value)}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="Enter details..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Dispatch Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
