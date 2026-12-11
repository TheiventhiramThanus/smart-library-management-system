import React, { useState, useMemo } from 'react';
import {
  Bookmark,
  Search,
  CheckCircle2,
  Clock,
  Send,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  X,
  Printer,
  FileText,
  User,
  BookOpen
} from 'lucide-react';
import {
  LibrarianReservation
} from '../../data/mockLibrarianModulesData';
import { useLibrary } from '../../context/LibraryContext';

interface LibrarianReservationsProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianReservations: React.FC<LibrarianReservationsProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const {
    reservations,
    fulfillReservation,
    notifyReservationReady,
    cancelReservation,
    extendReservationWindow,
    updateReservation
  } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'waiting' | 'available_for_pickup' | 'picked_up' | 'expired'>('All');

  // Filtered list
  const filteredReservations = useMemo(() => {
    return reservations.filter(r => {
      const matchSearch =
        r.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.bookBarcode.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [reservations, searchQuery, statusFilter]);

  // Actions
  const handleMarkPickedUp = (res: LibrarianReservation) => {
    fulfillReservation(res.id);
    onShowToast(`Hold fulfilled: Book "${res.bookTitle}" handed over to ${res.memberName}`, 'success');
  };

  const handleNotifyMember = (res: LibrarianReservation) => {
    notifyReservationReady(res.id);
    onShowToast(`Hold Ready pickup notice SMS/Email sent to ${res.memberName} (${res.memberPhone})`, 'success');
  };

  const handleCancelReservation = (res: LibrarianReservation) => {
    cancelReservation(res.id);
    onShowToast(`Hold reservation #${res.id} cancelled`, 'info');
  };

  const handleExtendWindow = (res: LibrarianReservation) => {
    extendReservationWindow(res.id, 7);
    onShowToast(`Pickup window extended 7 days for ${res.memberName}`, 'success');
  };

  const handleMovePriority = (index: number, direction: 'up' | 'down') => {
    const target = filteredReservations[index];
    if (!target) return;
    const newPos = direction === 'up' ? Math.max(1, target.queuePosition - 1) : target.queuePosition + 1;
    updateReservation(target.id, { queuePosition: newPos });
    onShowToast('Hold queue priority updated', 'info');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                Hold Queues & Pickups
              </span>
              <span className="text-xs text-neutral-500 font-mono">Self-Service Hold Shelf Control</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Reservations & Hold Shelf Management
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Track queued holds, notify patrons of returned book arrivals, manage 48-hour pickup deadlines, and re-order priorities.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onShowToast('All hold pickup notices dispatched to waiting members', 'success')}
              className="px-3.5 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Notify Ready Holds</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reservations by title, patron name, or barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-black focus:outline-none font-medium"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full py-2 px-3 text-xs rounded-xl border border-black focus:outline-none font-medium bg-white"
            >
              <option value="All">All Hold Statuses</option>
              <option value="waiting">Waiting in Queue</option>
              <option value="available_for_pickup">Ready for Pickup (On Shelf)</option>
              <option value="picked_up">Fulfilled / Picked Up</option>
              <option value="expired">Expired Hold</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="bg-white border-2 border-black rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-black bg-neutral-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs uppercase tracking-wider text-black">Hold Queue Registry</span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-black text-white">
              {filteredReservations.length} Holds
            </span>
          </div>
          <span className="text-xs text-neutral-500 font-mono">Standard 48-hour pickup window</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100/70 border-b border-neutral-300 text-neutral-700 font-extrabold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Reserved Book</th>
                <th className="p-3.5">Patron Info</th>
                <th className="p-3.5 text-center">Queue Pos</th>
                <th className="p-3.5">Status & Hold Shelf</th>
                <th className="p-3.5">Pickup Expiry</th>
                <th className="p-3.5 text-right">Librarian Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredReservations.map((res, idx) => {
                const isReady = res.status === 'available_for_pickup';
                return (
                  <tr key={res.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={res.bookCover}
                          alt={res.bookTitle}
                          className="w-10 h-14 object-cover rounded-lg border border-black shadow-xs shrink-0"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="font-extrabold text-black truncate">{res.bookTitle}</p>
                          <p className="text-[11px] text-neutral-600 font-medium truncate">{res.bookAuthor}</p>
                          <span className="text-[10px] text-neutral-500 font-mono block mt-0.5">{res.bookBarcode}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <p className="font-extrabold text-black">{res.memberName}</p>
                      <p className="text-[11px] text-neutral-600">{res.memberEmail}</p>
                      <span className="text-[10px] text-neutral-500 font-mono">{res.memberPhone}</span>
                    </td>

                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <span className="font-mono font-black text-sm">#{res.queuePosition}</span>
                        <div className="flex flex-col">
                          <button
                            onClick={() => handleMovePriority(idx, 'up')}
                            disabled={idx === 0}
                            className="p-0.5 hover:bg-neutral-200 rounded disabled:opacity-20"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMovePriority(idx, 'down')}
                            disabled={idx === reservations.length - 1}
                            className="p-0.5 hover:bg-neutral-200 rounded disabled:opacity-20"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                        isReady
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : res.status === 'waiting'
                          ? 'bg-blue-100 text-blue-900 border border-blue-300'
                          : res.status === 'picked_up'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-neutral-200 text-neutral-800'
                      }`}>
                        {res.status.replace(/_/g, ' ')}
                      </span>
                      {res.pickupShelfLocation && (
                        <span className="block text-[10px] font-mono text-neutral-600 mt-1">
                          📍 {res.pickupShelfLocation}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 font-mono text-[11px]">
                      <span className={res.status === 'expired' ? 'text-rose-600 font-bold' : 'text-black font-semibold'}>
                        {res.expiryDate}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isReady && (
                          <button
                            onClick={() => handleMarkPickedUp(res)}
                            className="px-2 py-1 bg-black text-white rounded-lg hover:bg-neutral-800 text-[10px] font-extrabold"
                          >
                            Mark Picked Up
                          </button>
                        )}
                        <button
                          onClick={() => handleNotifyMember(res)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black"
                          title="Send Arrival SMS / Notice"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleExtendWindow(res)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-black"
                          title="Extend Window"
                        >
                          <Clock className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCancelReservation(res)}
                          className="p-1.5 border border-black rounded-lg hover:bg-neutral-100 text-rose-600"
                          title="Cancel Hold"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
