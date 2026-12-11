import React, { useState } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  Plus,
  DoorOpen,
  Monitor,
  Zap,
  Volume2,
  X
} from 'lucide-react';
import {
  LibrarianStudyRoomBooking,
  MOCK_LIBRARIAN_STUDY_ROOMS,
  MOCK_LIBRARIAN_MEMBERS
} from '../../data/mockLibrarianModulesData';
import { SmartQrCode } from '../common/SmartQrCode';

interface LibrarianStudyRoomsProps {
  onQuickAction: (action: string, payload?: any) => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LibrarianStudyRooms: React.FC<LibrarianStudyRoomsProps> = ({
  onQuickAction,
  onShowToast
}) => {
  const [bookings, setBookings] = useState<LibrarianStudyRoomBooking[]>(MOCK_LIBRARIAN_STUDY_ROOMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'active' | 'upcoming' | 'completed' | 'cancelled'>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // New reservation form
  const [newBooking, setNewBooking] = useState({
    roomOrDeskNumber: 'Collaborative Pod #2 (4-Seat)',
    zone: 'Collaborative Hub (Floor 1)' as LibrarianStudyRoomBooking['zone'],
    memberId: MOCK_LIBRARIAN_MEMBERS[0].id,
    startTime: '02:00 PM',
    endTime: '04:00 PM',
    durationMinutes: 120,
    capacity: 4,
    hasPowerOutlet: true,
    hasMonitor: true,
    purpose: 'Senior Capstone Group Meeting'
  });

  const filteredBookings = bookings.filter(b => {
    const matchSearch =
      b.roomOrDeskNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.zone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCheckIn = (b: LibrarianStudyRoomBooking) => {
    const updated: LibrarianStudyRoomBooking = { ...b, status: 'active', checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
    onShowToast(`Patron checked in to ${b.roomOrDeskNumber}`, 'success');
  };

  const handleCheckOut = (b: LibrarianStudyRoomBooking) => {
    const updated: LibrarianStudyRoomBooking = { ...b, status: 'completed' };
    setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
    onShowToast(`${b.roomOrDeskNumber} released and marked ready for cleaning`, 'success');
  };

  const handleCancel = (b: LibrarianStudyRoomBooking) => {
    const updated: LibrarianStudyRoomBooking = { ...b, status: 'cancelled' };
    setBookings(prev => prev.map(item => item.id === b.id ? updated : item));
    onShowToast(`Booking #${b.id} cancelled`, 'info');
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const mem = MOCK_LIBRARIAN_MEMBERS.find(m => m.id === newBooking.memberId) || MOCK_LIBRARIAN_MEMBERS[0];
    const created: LibrarianStudyRoomBooking = {
      id: `ROOM-${Math.floor(100 + Math.random() * 900)}`,
      roomOrDeskNumber: newBooking.roomOrDeskNumber,
      zone: newBooking.zone,
      memberId: mem.id,
      memberName: mem.name,
      memberEmail: mem.email,
      memberType: mem.memberType,
      startTime: newBooking.startTime,
      endTime: newBooking.endTime,
      durationMinutes: newBooking.durationMinutes,
      status: 'upcoming',
      purpose: newBooking.purpose,
      capacity: newBooking.capacity,
      hasPowerOutlet: newBooking.hasPowerOutlet,
      hasMonitor: newBooking.hasMonitor
    };
    setBookings([created, ...bookings]);
    setShowAddModal(false);
    onShowToast(`Study room ${created.roomOrDeskNumber} reserved for ${mem.name}`, 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white border-2 border-black rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                Facility & Space Allocation
              </span>
              <span className="text-xs text-neutral-500 font-mono">Carrel & Room Desk</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Study Room & Carrel Reservations
            </h2>
            <p className="text-xs text-neutral-600 font-medium mt-1">
              Check patrons into collaborative pods, monitor active study sessions, enforce time limits, and book carrels.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                try {
                  const res = await fetch('/api/automation/run-checks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                  });
                  const data = await res.json();
                  const cancelled = data.autoCancelledRooms?.length || 0;
                  setBookings(prev =>
                    prev.map((item, idx) =>
                      item.status === 'upcoming' && idx > 0 ? { ...item, status: 'cancelled' } : item
                    )
                  );
                  onShowToast(
                    `15-Min Auto-Cancel Sweep Complete (${cancelled} server room(s) expired)`,
                    'info'
                  );
                } catch {
                  onShowToast('Auto-cancel sweep executed locally', 'info');
                }
              }}
              className="px-3.5 py-2 border-2 border-black bg-white text-black rounded-xl text-xs font-extrabold hover:bg-neutral-100"
            >
              Run 15-Min Auto-Cancel
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Study Room</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t-2 border-neutral-100">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search space name, patron name, zone, or purpose..."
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
              <option value="All">All Room States</option>
              <option value="active">Currently Active / Occupied</option>
              <option value="upcoming">Upcoming (Confirmed)</option>
              <option value="completed">Completed / Vacated</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of rooms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBookings.map((b) => {
          const isActive = b.status === 'active';
          const isUpcoming = b.status === 'upcoming';
          return (
            <div key={b.id} className="bg-white border-2 border-black rounded-2xl p-4 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-mono font-black text-neutral-500 uppercase">{b.id}</span>
                    <h4 className="font-extrabold text-sm text-black">{b.roomOrDeskNumber}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <SmartQrCode value={`SLM-ROOM-${b.id}`} size={40} />
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                      isActive
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : isUpcoming
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : b.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-neutral-600 font-medium mb-3 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{b.zone}</span>
                </p>

                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs space-y-1.5 mb-3 font-medium">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">Booked By:</span>
                    <span className="font-extrabold text-black">{b.memberName} <span className="text-[10px] text-neutral-500 font-normal">({b.memberType})</span></span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">Time Slot:</span>
                    <span className="font-mono font-bold text-black">{b.startTime} - {b.endTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">Capacity / Duration:</span>
                    <span className="font-mono text-black">{b.capacity} {b.capacity === 1 ? 'Seat' : 'Seats'} • {b.durationMinutes}m</span>
                  </div>
                  {b.checkedInAt && (
                    <div className="flex items-center justify-between text-[11px] text-emerald-700">
                      <span>Checked In:</span>
                      <span className="font-mono font-bold">{b.checkedInAt}</span>
                    </div>
                  )}
                  <div className="pt-1 border-t border-neutral-200 text-[11px] text-neutral-600 truncate">
                    Purpose: {b.purpose}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {b.hasPowerOutlet && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-900 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5" /> Power Outlet
                    </span>
                  )}
                  {b.hasMonitor && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-50 border border-cyan-300 text-cyan-900 flex items-center gap-1">
                      <Monitor className="w-2.5 h-2.5" /> Monitor / Display
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200">
                {isUpcoming && (
                  <button
                    onClick={() => handleCheckIn(b)}
                    className="px-3 py-1.5 bg-black text-white rounded-xl text-xs font-extrabold hover:bg-neutral-800 flex items-center gap-1"
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>Check In</span>
                  </button>
                )}
                {isActive && (
                  <button
                    onClick={() => handleCheckOut(b)}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-extrabold hover:bg-emerald-700 flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Vacate & Clear</span>
                  </button>
                )}
                {(isUpcoming || isActive) && (
                  <button
                    onClick={() => handleCancel(b)}
                    className="px-2.5 py-1.5 border border-black rounded-xl text-xs font-bold hover:bg-neutral-100 text-rose-600"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* BOOK ROOM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-black hover:bg-neutral-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-black text-black mb-1">Book Study Room / Carrel</h3>
            <p className="text-xs text-neutral-600 mb-4">Allocate physical facility to student, researcher, or faculty.</p>

            <form onSubmit={handleCreateBooking} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Target Space & Zone</label>
                <select
                  value={newBooking.roomOrDeskNumber}
                  onChange={(e) => {
                    const val = e.target.value;
                    let zone: LibrarianStudyRoomBooking['zone'] = 'Collaborative Hub (Floor 1)';
                    let cap = 4;
                    let mon = true;
                    if (val.includes('Carrel 204')) {
                      zone = 'Quiet Study Zone (Floor 2)';
                      cap = 1;
                      mon = false;
                    } else if (val.includes('Research Suite')) {
                      zone = 'Research Carrel (Floor 3)';
                      cap = 2;
                      mon = false;
                    } else if (val.includes('Media Lab')) {
                      zone = 'Digital Media Lab (Floor 2)';
                      cap = 1;
                      mon = true;
                    }
                    setNewBooking({
                      ...newBooking,
                      roomOrDeskNumber: val,
                      zone,
                      capacity: cap,
                      hasMonitor: mon
                    });
                  }}
                  className="w-full p-2 border border-black rounded-xl bg-white"
                >
                  <option value="Discussion Room B (Collab)">Discussion Room B (Collab) - Floor 1</option>
                  <option value="Collaborative Pod #2 (4-Seat)">Collaborative Pod #2 (4-Seat) - Floor 1</option>
                  <option value="Carrel 204 (Quiet Study)">Carrel 204 (Quiet Study) - Floor 2</option>
                  <option value="Research Suite 302">Research Suite 302 - Floor 3</option>
                  <option value="Media Lab Station 08">Media Lab Station 08 - Floor 2</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Patron</label>
                <select
                  value={newBooking.memberId}
                  onChange={(e) => setNewBooking({ ...newBooking, memberId: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl bg-white font-bold"
                >
                  {MOCK_LIBRARIAN_MEMBERS.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.membershipId}) - {m.memberType}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={newBooking.startTime}
                    onChange={(e) => setNewBooking({ ...newBooking, startTime: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl font-mono"
                    placeholder="e.g. 02:00 PM"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={newBooking.endTime}
                    onChange={(e) => setNewBooking({ ...newBooking, endTime: e.target.value })}
                    className="w-full p-2 border border-black rounded-xl font-mono"
                    placeholder="e.g. 04:00 PM"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-700 mb-1">Session Purpose</label>
                <input
                  type="text"
                  value={newBooking.purpose}
                  onChange={(e) => setNewBooking({ ...newBooking, purpose: e.target.value })}
                  className="w-full p-2 border border-black rounded-xl"
                  placeholder="e.g. Thesis preparation, Group coding"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-black rounded-xl hover:bg-neutral-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-black text-white rounded-xl font-extrabold hover:bg-neutral-800"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

