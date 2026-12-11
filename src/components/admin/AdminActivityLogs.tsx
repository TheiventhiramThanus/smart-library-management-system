import React, { useState } from 'react';
import {
  Shield,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Globe,
  Laptop,
  Clock,
  Key,
  Database,
  ExternalLink,
  ChevronDown,
  Eye,
  FileText
} from 'lucide-react';
import { AdminAuditRecord, MOCK_AUDIT_TRAIL } from '../../data/mockAdminModulesData';

interface AdminActivityLogsProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
}

export const AdminActivityLogs: React.FC<AdminActivityLogsProps> = ({ onShowToast }) => {
  const [logs, setLogs] = useState<AdminAuditRecord[]>(MOCK_AUDIT_TRAIL);
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<AdminAuditRecord | null>(null);

  const filteredLogs = logs.filter(l => {
    const matchesSearch =
      l.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.actorEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.targetRecord.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.ipAddress.includes(searchQuery) ||
      l.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesModule = moduleFilter === 'all' || l.module === moduleFilter;
    const matchesAction = actionFilter === 'all' || l.action === actionFilter;
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;

    return matchesSearch && matchesModule && matchesAction && matchesStatus;
  });

  const handleExportCSV = () => {
    const headers = 'Log ID,Timestamp,Actor Name,Actor Email,Role,Module,Action,Target Record,IP Address,Device,Browser,Status,Integrity Hash\n';
    const rows = filteredLogs
      .map(l =>
        `"${l.id}","${l.timestamp}","${l.actorName}","${l.actorEmail}","${l.actorRole}","${l.module}","${l.action}","${l.targetRecord}","${l.ipAddress}","${l.device}","${l.browser}","${l.status}","${l.integrityHash}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Institutional_Audit_Ledger_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    onShowToast('Audit Export Ready', 'Exported encrypted immutable audit ledger to CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top Security Banner */}
      <div className="p-6 rounded-3xl bg-slate-50 border-2 border-black flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center flex-shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-black">Immutable Cryptographic Audit Ledger</h3>
              <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-black uppercase">
                SHA-256 Verified
              </span>
            </div>
            <p className="text-xs text-black/70 font-medium">
              Every catalog modification, permission elevation, and authentication session is timestamped and cryptographically signed.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export Audit Trail</span>
          </button>
        </div>
      </div>

      {/* Main Ledger Container */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-black">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search actor, target entity, IP address, or Log ID..."
                className="w-full pl-10 pr-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={e => setModuleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Subsystems</option>
              <option value="Catalog">Catalog Inventory</option>
              <option value="Resources">Digital Resources</option>
              <option value="Roles">Roles & RBAC</option>
              <option value="Settings">System Settings</option>
              <option value="Auth">Authentication</option>
              <option value="Circulation">Circulation</option>
            </select>

            <select
              value={actionFilter}
              onChange={e => setActionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Action Types</option>
              <option value="login">Login Sessions</option>
              <option value="book_create">Book Creation</option>
              <option value="book_edit">Book Metadata Edit</option>
              <option value="resource_upload">Resource Ingest</option>
              <option value="role_change">Role Elevation</option>
              <option value="settings_change">Settings Update</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="warning">Warning / Anomalies</option>
              <option value="error">Failed Attempts</option>
            </select>
          </div>

          <span className="text-xs font-mono font-black text-black">
            {filteredLogs.length} Verified Entries
          </span>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                <th className="pb-3 pl-2">Log Reference</th>
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">Actor / Principal</th>
                <th className="pb-3">Subsystem</th>
                <th className="pb-3">Event & Target</th>
                <th className="pb-3">Client Environment</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10">
              {filteredLogs.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 pl-2 font-mono font-black text-black">{item.id}</td>
                  <td className="py-3.5 font-mono text-black text-[11px]">{item.timestamp}</td>
                  <td className="py-3.5">
                    <div className="space-y-0.5">
                      <div className="font-black text-black">{item.actorName}</div>
                      <div className="text-[10px] font-mono text-black/60">{item.actorEmail} ({item.actorRole})</div>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-white">
                      {item.module}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <div className="space-y-0.5 max-w-xs">
                      <div className="font-black text-black capitalize">{item.action.replace('_', ' ')}</div>
                      <div className="text-[11px] text-black/70 font-bold truncate">{item.targetRecord}</div>
                    </div>
                  </td>
                  <td className="py-3.5 font-mono text-[10px] text-black space-y-0.5">
                    <div>IP: <strong className="text-black">{item.ipAddress}</strong></div>
                    <div>{item.device}</div>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black ${
                        item.status === 'success'
                          ? 'bg-white text-black'
                          : item.status === 'warning'
                          ? 'bg-black text-white'
                          : 'bg-slate-300 text-black'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <button
                      onClick={() => setSelectedRecord(item)}
                      className="p-1.5 rounded-lg border-2 border-black hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Inspect SHA-256 Audit Certificate"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT AUDIT ENTRY MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <h3 className="text-lg font-black text-black">Audit Certificate & Checksum</h3>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <Lock className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-black space-y-1">
                <span className="text-[10px] font-black uppercase text-black/60">SHA-256 Checksum Hash</span>
                <p className="font-mono text-[11px] font-bold text-black break-all">{selectedRecord.integrityHash}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div>Record ID: <strong>{selectedRecord.id}</strong></div>
                <div>Timestamp: <strong>{selectedRecord.timestamp}</strong></div>
                <div>Actor: <strong>{selectedRecord.actorName}</strong></div>
                <div>IP Address: <strong>{selectedRecord.ipAddress}</strong></div>
                <div>Subsystem: <strong>{selectedRecord.module}</strong></div>
                <div>Action: <strong>{selectedRecord.action}</strong></div>
              </div>

              <div className="space-y-1 pt-1">
                <span className="font-black text-black block">Payload & Change Directives</span>
                <div className="p-3 rounded-xl bg-slate-50 border border-black font-mono text-[11px] text-black">
                  {selectedRecord.details}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t-2 border-black">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black cursor-pointer"
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
