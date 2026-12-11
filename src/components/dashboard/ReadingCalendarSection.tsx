import React, { useState } from 'react';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useLibrary } from '../../context/LibraryContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Flame,
  Clock,
  BookOpen,
  CheckCircle2,
  ListTodo,
  Target,
  Bell,
  X,
  FileText,
  Sparkles
} from 'lucide-react';

interface ReadingCalendarSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const ReadingCalendarSection: React.FC<ReadingCalendarSectionProps> = ({ navigate }) => {
  const { userStats, tasks, goals } = useTaskGoal();
  const { myLibrary, books } = useLibrary();

  const [calendarView, setCalendarView] = useState<'monthly' | 'weekly' | 'daily'>('monthly');
  const [selectedDay, setSelectedDay] = useState<number | null>(16); // default to current day 16
  const [selectedMonth, setSelectedMonth] = useState('August 2026');

  // Days in month simulation
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  // Mock activity map for August
  const activityMap: Record<number, {
    readingTime: number;
    pages: number;
    booksRead: string[];
    tasksCompleted: string[];
    notes: string;
    hasGoalDeadline: boolean;
    hasReminder: boolean;
  }> = {
    1: { readingTime: 45, pages: 35, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: ['Chapter 1 review'], notes: 'Studied reliability metrics', hasGoalDeadline: false, hasReminder: false },
    2: { readingTime: 60, pages: 50, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: [], notes: 'Scalability equations', hasGoalDeadline: false, hasReminder: false },
    3: { readingTime: 30, pages: 20, booksRead: ['Clean Architecture'], tasksCompleted: ['DIP principle'], notes: 'Dependency inversion exercises', hasGoalDeadline: false, hasReminder: true },
    4: { readingTime: 0, pages: 0, booksRead: [], tasksCompleted: [], notes: 'Break day', hasGoalDeadline: false, hasReminder: false },
    5: { readingTime: 75, pages: 65, booksRead: ['Introduction to Algorithms'], tasksCompleted: ['Merge sort proofs'], notes: 'Recurrence relations', hasGoalDeadline: true, hasReminder: false },
    6: { readingTime: 50, pages: 40, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: [], notes: 'SLA guarantees', hasGoalDeadline: false, hasReminder: false },
    7: { readingTime: 90, pages: 80, booksRead: ['Computer Networks'], tasksCompleted: ['TCP handshake'], notes: 'Packet trace analysis', hasGoalDeadline: false, hasReminder: false },
    8: { readingTime: 40, pages: 30, booksRead: ['Clean Architecture'], tasksCompleted: [], notes: 'Hexagonal patterns', hasGoalDeadline: false, hasReminder: false },
    9: { readingTime: 55, pages: 45, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: ['Chapter 3 test'], notes: 'LSM trees vs B-trees', hasGoalDeadline: false, hasReminder: false },
    10: { readingTime: 45, pages: 32, booksRead: ['Artificial Intelligence'], tasksCompleted: [], notes: 'Search heuristics', hasGoalDeadline: false, hasReminder: true },
    11: { readingTime: 60, pages: 48, booksRead: ['Clean Architecture'], tasksCompleted: ['Clean code exercise'], notes: 'Solid refactor', hasGoalDeadline: false, hasReminder: false },
    12: { readingTime: 30, pages: 22, booksRead: ['Computer Networks'], tasksCompleted: [], notes: 'DNS resolution', hasGoalDeadline: false, hasReminder: false },
    13: { readingTime: 75, pages: 64, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: ['Storage engines'], notes: 'Bitcask implementation', hasGoalDeadline: true, hasReminder: false },
    14: { readingTime: 50, pages: 40, booksRead: ['Introduction to Algorithms'], tasksCompleted: [], notes: 'Dynamic programming', hasGoalDeadline: false, hasReminder: false },
    15: { readingTime: 90, pages: 85, booksRead: ['Designing Data-Intensive Applications'], tasksCompleted: ['Ch 4 encoding'], notes: 'Avro vs Protobuf schemas', hasGoalDeadline: false, hasReminder: false },
    16: { readingTime: 80, pages: 70, booksRead: ['Designing Data-Intensive Applications', 'Deep Learning'], tasksCompleted: ['Read Chapter 5', 'Submit quiz'], notes: 'Replication lag and consensus', hasGoalDeadline: true, hasReminder: true },
  };

  const selectedDayData = selectedDay ? activityMap[selectedDay] : null;

  return (
    <div className="space-y-6" id="reading-calendar-module">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-neutral-300">
              <CalendarIcon className="w-4 h-4 text-white" />
              20. Interactive Reading Activity Calendar
            </div>
            <h2 className="text-2xl font-black text-white mt-1">Calendar & Daily Study Sessions</h2>
            <p className="text-xs text-neutral-300 mt-0.5">
              Track daily sessions, syllabus deadlines, completed milestones, and streak continuity.
            </p>
          </div>

          {/* Views switcher */}
          <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-700 rounded-2xl">
            {(['monthly', 'weekly', 'daily'] as const).map(v => (
              <button
                key={v}
                onClick={() => setCalendarView(v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition-all cursor-pointer ${
                  calendarView === v ? 'bg-white text-black' : 'text-neutral-300 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Streak Display Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-neutral-800">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-white" />
              Current Streak
            </div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.currentStreak || 14} Days</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              Longest Streak
            </div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{userStats.longestStreak || 28} Days</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-white" />
              Reading Days
            </div>
            <div className="text-xl font-black text-white font-mono mt-0.5">24 Days</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-white" />
              Missed Days
            </div>
            <div className="text-xl font-black text-white font-mono mt-0.5">4 Days</div>
          </div>
        </div>
      </div>

      {/* Calendar Navigation & Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid Container */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <div className="flex items-center gap-3">
              <h3 className="font-black text-base text-black">{selectedMonth}</h3>
              <span className="text-xs font-mono font-bold text-neutral-600">Active Term</span>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-1.5 rounded-lg border border-black hover:bg-neutral-100 cursor-pointer">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="p-1.5 rounded-lg border border-black hover:bg-neutral-100 cursor-pointer">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono font-black text-xs text-neutral-600 pb-1">
            <span>MON</span>
            <span>TUE</span>
            <span>WED</span>
            <span>THU</span>
            <span>FRI</span>
            <span>SAT</span>
            <span>SUN</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Leading empty days for month offset */}
            <div className="h-16 rounded-xl border border-dashed border-neutral-200 bg-neutral-50" />
            <div className="h-16 rounded-xl border border-dashed border-neutral-200 bg-neutral-50" />

            {daysInMonth.map(day => {
              const act = activityMap[day];
              const isSelected = selectedDay === day;
              const hasRead = act && act.readingTime > 0;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`h-16 p-1.5 rounded-xl border-2 transition-all flex flex-col justify-between text-left cursor-pointer ${
                    isSelected
                      ? 'border-black bg-black text-white shadow-md'
                      : hasRead
                      ? 'border-black bg-neutral-50 text-black hover:bg-neutral-100'
                      : 'border-neutral-200 bg-white text-neutral-400 hover:border-black'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-black">
                    <span>{day}</span>
                    {act?.hasGoalDeadline && (
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-black'}`} />
                    )}
                  </div>

                  {act && act.readingTime > 0 ? (
                    <div className="space-y-0.5">
                      <div className={`text-[10px] font-bold font-mono truncate ${isSelected ? 'text-neutral-200' : 'text-black'}`}>
                        {act.readingTime}m • {act.pages}p
                      </div>
                    </div>
                  ) : (
                    <span className="text-[9px] text-neutral-400">-</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Details Popup / Sidebar */}
        <div className="p-5 rounded-2xl bg-white border-2 border-black space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-black" />
              <h3 className="font-black text-sm text-black">
                Day Details: August {selectedDay || 16}, 2026
              </h3>
            </div>
          </div>

          {selectedDayData ? (
            <div className="space-y-3.5 text-xs text-black">
              {/* Reading Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                  <div className="text-[10px] text-neutral-600 font-bold uppercase">Reading Time</div>
                  <div className="font-black text-base text-black font-mono">{selectedDayData.readingTime} Mins</div>
                </div>
                <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                  <div className="text-[10px] text-neutral-600 font-bold uppercase">Pages Completed</div>
                  <div className="font-black text-base text-black font-mono">{selectedDayData.pages} Pages</div>
                </div>
              </div>

              {/* Books read on this day */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  Books Read:
                </div>
                {selectedDayData.booksRead.length > 0 ? (
                  <div className="space-y-1">
                    {selectedDayData.booksRead.map((b, i) => (
                      <div key={i} className="p-2 rounded-lg bg-neutral-100 border border-black font-bold text-xs truncate">
                        📖 {b}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-neutral-50 border border-dashed border-neutral-300 text-neutral-500">
                    No books logged
                  </div>
                )}
              </div>

              {/* Tasks Completed */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                  <ListTodo className="w-3.5 h-3.5" />
                  Tasks Completed:
                </div>
                {selectedDayData.tasksCompleted.length > 0 ? (
                  <div className="space-y-1">
                    {selectedDayData.tasksCompleted.map((t, i) => (
                      <div key={i} className="p-2 rounded-lg bg-neutral-100 border border-black font-bold text-xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-neutral-50 border border-dashed border-neutral-300 text-neutral-500">
                    No tasks checked off
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Study Notes Logged:
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-50 border border-black font-medium leading-relaxed italic">
                  "{selectedDayData.notes}"
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-neutral-500 border border-dashed border-neutral-300 rounded-xl">
              Select a day on the calendar to inspect reading details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
