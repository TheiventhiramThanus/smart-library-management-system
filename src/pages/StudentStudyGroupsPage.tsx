import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { DashboardWrapper } from '../components/layout/DashboardWrapper';
import {
  Users,
  BookOpen,
  Calendar,
  MessageSquare,
  Sparkles,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Send,
  Building,
  Video,
  Share2,
  Layers,
  ArrowRight,
  TrendingUp,
  UserPlus,
  UserCheck
} from 'lucide-react';

interface StudentStudyGroupsPageProps {
  navigate: (route: string, param?: string) => void;
}

interface StudyGroup {
  id: string;
  name: string;
  category: string;
  currentBook: string;
  currentAuthor: string;
  coverUrl: string;
  description: string;
  leader: string;
  membersCount: number;
  isJoined: boolean;
  meetingSchedule: string;
  meetingLocation: string;
  isVirtual: boolean;
  currentMilestone: string;
  progressPercent: number;
  discussions: {
    id: string;
    author: string;
    avatar: string;
    date: string;
    text: string;
    chapterRef: string;
    repliesCount: number;
  }[];
}

const INITIAL_GROUPS: StudyGroup[] = [
  {
    id: 'group-1',
    name: 'Distributed Systems & DB Architecture Circle',
    category: 'Computer Science',
    currentBook: 'Designing Data-Intensive Applications',
    currentAuthor: 'Martin Kleppmann',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    description: 'Weekly peer reading circle analyzing replication protocols, Raft consensus, and stream processing architectures.',
    leader: 'Alex Morgan (Graduate TA)',
    membersCount: 24,
    isJoined: true,
    meetingSchedule: 'Every Thursday @ 4:00 PM EST',
    meetingLocation: 'Study Room 3B & Zoom',
    isVirtual: true,
    currentMilestone: 'Chapter 5: Single-Leader vs Multi-Leader Replication',
    progressPercent: 65,
    discussions: [
      {
        id: 'disc-1',
        author: 'Sarah Chen',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
        date: 'Yesterday at 3:15 PM',
        text: 'How are you all approaching the trade-off between read-after-write consistency and cross-region replication latency on page 162?',
        chapterRef: 'Chapter 5',
        repliesCount: 6
      },
      {
        id: 'disc-2',
        author: 'Liam Patel',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
        date: '2 days ago',
        text: 'The explanation of monotonic reads with sticky sessions was super clear. Prepared 3 demo slides for Thursday session!',
        chapterRef: 'Chapter 5 (p. 165)',
        repliesCount: 3
      }
    ]
  },
  {
    id: 'group-2',
    name: 'Clean Code & Software Craftsmanship Lab',
    category: 'Software Engineering',
    currentBook: 'Clean Architecture: A Craftsman\'s Guide',
    currentAuthor: 'Robert C. Martin',
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=400&q=80',
    description: 'Practical code refactoring reviews and architectural boundary debates based on Uncle Bob\'s foundational literature.',
    leader: 'Devon Vance',
    membersCount: 38,
    isJoined: true,
    meetingSchedule: 'Tuesdays & Fridays @ 5:30 PM EST',
    meetingLocation: 'Computer Science Atrium - Pod 4',
    isVirtual: false,
    currentMilestone: 'Chapter 22: Clean Architecture Boundaries',
    progressPercent: 80,
    discussions: [
      {
        id: 'disc-3',
        author: 'Marcus Brody',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
        date: 'Aug 14, 2026',
        text: 'Let us bring our TypeScript codebase examples to critique how controllers interface with use-case interactors without leaking ORM details.',
        chapterRef: 'Chapter 22',
        repliesCount: 8
      }
    ]
  },
  {
    id: 'group-3',
    name: 'Cognitive Science & Decision Making Society',
    category: 'Psychology',
    currentBook: 'Thinking, Fast and Slow',
    currentAuthor: 'Daniel Kahneman',
    coverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=400&q=80',
    description: 'Interdisciplinary reading group exploring heuristics, behavioral economics, and cognitive biases.',
    leader: 'Prof. Julia Ramos',
    membersCount: 52,
    isJoined: false,
    meetingSchedule: 'Every Monday @ 6:00 PM EST',
    meetingLocation: 'Psychology Hall - Room 102',
    isVirtual: true,
    currentMilestone: 'Part 2: Heuristics & Biases (Chapters 10-14)',
    progressPercent: 40,
    discussions: []
  },
  {
    id: 'group-4',
    name: 'Algorithms & Competitive Problem Solving',
    category: 'Computer Science',
    currentBook: 'Introduction to Algorithms (CLRS)',
    currentAuthor: 'Thomas H. Cormen et al.',
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80',
    description: 'Weekly algorithm dissection sessions solving dynamic programming, graph theory, and greedy algorithmic challenges.',
    leader: 'Kavita Rao',
    membersCount: 45,
    isJoined: false,
    meetingSchedule: 'Wednesdays @ 7:00 PM EST',
    meetingLocation: 'Engineering Center - Lab 10',
    isVirtual: true,
    currentMilestone: 'Chapter 15: Dynamic Programming & Optimal Substructure',
    progressPercent: 50,
    discussions: []
  }
];

export const StudentStudyGroupsPage: React.FC<StudentStudyGroupsPageProps> = ({ navigate }) => {
  const { currentUser } = useAuth();
  const { showToast } = useNotification();

  const [groups, setGroups] = useState<StudyGroup[]>(INITIAL_GROUPS);
  const [selectedGroup, setSelectedGroup] = useState<StudyGroup>(INITIAL_GROUPS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyInput, setReplyInput] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Group Form State
  const [newGroupName, setNewGroupName] = useState('');
  const [newCategory, setNewCategory] = useState('Computer Science');
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSchedule, setNewSchedule] = useState('Thursdays @ 4:00 PM');
  const [newLocation, setNewLocation] = useState('Study Room 2B / Zoom');

  // Toggle Join Group
  const handleToggleJoin = (groupId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        const nextState = !g.isJoined;
        showToast(
          nextState ? 'Joined Study Circle!' : 'Left Study Circle',
          nextState ? `You are now enrolled in "${g.name}".` : `Unenrolled from "${g.name}".`,
          nextState ? 'success' : 'info'
        );
        const updated = {
          ...g,
          isJoined: nextState,
          membersCount: nextState ? g.membersCount + 1 : g.membersCount - 1
        };
        if (selectedGroup.id === groupId) {
          setSelectedGroup(updated);
        }
        return updated;
      }
      return g;
    }));
  };

  // Post Discussion Comment
  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim()) return;

    const newDisc = {
      id: `disc-${Date.now()}`,
      author: currentUser?.name || 'Alex Morgan',
      avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      date: 'Just now',
      text: replyInput.trim(),
      chapterRef: selectedGroup.currentMilestone.split(':')[0] || 'Current Chapter',
      repliesCount: 0
    };

    const updatedGroup = {
      ...selectedGroup,
      discussions: [newDisc, ...selectedGroup.discussions]
    };

    setSelectedGroup(updatedGroup);
    setGroups(groups.map(g => g.id === selectedGroup.id ? updatedGroup : g));
    setReplyInput('');
    showToast('Discussion Posted', 'Your message has been shared with the study circle.', 'success');
  };

  // Handle Create Group
  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newBookTitle.trim()) {
      showToast('Fields Required', 'Please provide a group name and textbook title.', 'error');
      return;
    }

    const newGrp: StudyGroup = {
      id: `group-${Date.now()}`,
      name: newGroupName.trim(),
      category: newCategory,
      currentBook: newBookTitle.trim(),
      currentAuthor: 'Faculty Selected',
      coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
      description: newDescription.trim() || 'Collaborative student reading group.',
      leader: `${currentUser?.name || 'Alex Morgan'} (Founder)`,
      membersCount: 1,
      isJoined: true,
      meetingSchedule: newSchedule,
      meetingLocation: newLocation,
      isVirtual: true,
      currentMilestone: 'Chapter 1: Foundations',
      progressPercent: 10,
      discussions: []
    };

    setGroups([newGrp, ...groups]);
    setSelectedGroup(newGrp);
    setIsCreateModalOpen(false);
    showToast('Study Circle Created', `"${newGrp.name}" is now live!`, 'success');
  };

  // Filter groups
  const filteredGroups = groups.filter(g => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        g.name.toLowerCase().includes(q) ||
        g.currentBook.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardWrapper currentView="study-groups" navigate={navigate}>
      <div className="w-full space-y-8 bg-white text-black">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-black mb-2">
              <Users className="w-3.5 h-3.5" />
              Scholastic Cohorts & Reading Circles
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
              Study Groups & Book Clubs
            </h1>
            <p className="text-xs sm:text-sm text-black font-medium mt-1">
              Collaborate with fellow scholars, debate textbook chapters, track group milestones, and join peer review sessions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-black hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-md border-2 border-black transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Study Circle
            </button>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="relative">
          <Search className="w-4 h-4 text-black absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search study circles by title, book, or subject department..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-black text-xs sm:text-sm text-black font-bold placeholder:text-black/50 focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Study Groups List (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-black flex items-center justify-between">
              <span>Active Campus Circles ({filteredGroups.length})</span>
            </h3>

            <div className="space-y-4">
              {filteredGroups.map(group => {
                const isSelected = selectedGroup.id === group.id;
                return (
                  <div
                    key={group.id}
                    onClick={() => setSelectedGroup(group)}
                    className={`p-5 rounded-3xl border-2 border-black transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-black text-white shadow-md'
                        : 'bg-white text-black hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={group.coverUrl}
                        alt={group.currentBook}
                        className="w-12 h-18 object-cover rounded-lg border-2 border-black shadow-xs shrink-0"
                      />
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                            isSelected ? 'bg-white text-black' : 'bg-black text-white'
                          }`}>
                            {group.category}
                          </span>
                          {group.isJoined && (
                            <span className={`text-[10px] font-black flex items-center gap-1 ${
                              isSelected ? 'text-white' : 'text-black font-mono'
                            }`}>
                              <CheckCircle2 className="w-3 h-3" /> Enrolled
                            </span>
                          )}
                        </div>

                        <h4 className="font-black text-sm leading-tight truncate">
                          {group.name}
                        </h4>
                        <p className={`text-xs truncate ${isSelected ? 'text-white/80' : 'text-black/70'}`}>
                          Reading: {group.currentBook}
                        </p>
                      </div>
                    </div>

                    <div className={`pt-2 border-t flex items-center justify-between text-xs font-bold ${
                      isSelected ? 'border-white/20 text-white/90' : 'border-black/10 text-black'
                    }`}>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {group.membersCount} Scholars
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {group.progressPercent}% Completed
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Group Workspace & Discussions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Group Detail Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-black pb-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded bg-black text-white">
                      {selectedGroup.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-1 rounded border border-black text-black">
                      Cohort Leader: {selectedGroup.leader}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-black">
                    {selectedGroup.name}
                  </h2>
                  <p className="text-xs text-black font-medium leading-relaxed">
                    {selectedGroup.description}
                  </p>
                </div>

                <button
                  onClick={() => handleToggleJoin(selectedGroup.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 whitespace-nowrap transition-all border-2 border-black cursor-pointer shadow-sm ${
                    selectedGroup.isJoined
                      ? 'bg-white text-black hover:bg-slate-100'
                      : 'bg-black text-white hover:bg-slate-800'
                  }`}
                >
                  {selectedGroup.isJoined ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Enrolled (Leave)</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Join Study Circle</span>
                    </>
                  )}
                </button>
              </div>

              {/* Syllabus & Meeting Info Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-black">
                    <Calendar className="w-4 h-4" /> Session Schedule
                  </div>
                  <p className="text-xs font-black text-black">{selectedGroup.meetingSchedule}</p>
                  <p className="text-xs text-black font-medium flex items-center gap-1">
                    <Building className="w-3.5 h-3.5" /> {selectedGroup.meetingLocation}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-black">
                    <BookOpen className="w-4 h-4" /> Current Reading Target
                  </div>
                  <p className="text-xs font-black text-black">{selectedGroup.currentMilestone}</p>
                  <div className="space-y-1 pt-0.5">
                    <div className="flex justify-between text-[11px] font-black text-black">
                      <span>Cohort Progress</span>
                      <span>{selectedGroup.progressPercent}%</span>
                    </div>
                    <div className="h-2 bg-white rounded-full border border-black overflow-hidden">
                      <div
                        className="h-full bg-black rounded-full"
                        style={{ width: `${selectedGroup.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Chapter Discussion Board */}
              <div className="space-y-4 pt-4 border-t-2 border-black">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base text-black flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Chapter Discussions & Questions ({selectedGroup.discussions.length})
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-black">Live Peer Forum</span>
                </div>

                {/* Post New Comment Box */}
                {selectedGroup.isJoined ? (
                  <form onSubmit={handlePostComment} className="flex gap-2">
                    <input
                      type="text"
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                      placeholder={`Ask a question or share reflection on ${selectedGroup.currentMilestone.split(':')[0]}...`}
                      className="flex-1 px-4 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Post</span>
                    </button>
                  </form>
                ) : (
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-black text-xs font-black text-center text-black">
                    Join this study circle to participate in chapter discussions and post questions.
                  </div>
                )}

                {/* Discussion Thread Items */}
                <div className="space-y-3 pt-2">
                  {selectedGroup.discussions.length === 0 ? (
                    <div className="p-8 text-center border-2 border-dashed border-black/30 rounded-2xl text-xs font-medium text-black">
                      No questions posted yet for this milestone. Be the first to start the discussion!
                    </div>
                  ) : (
                    selectedGroup.discussions.map(disc => (
                      <div
                        key={disc.id}
                        className="p-4 rounded-2xl bg-white border-2 border-black space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={disc.avatar}
                              alt={disc.author}
                              className="w-7 h-7 rounded-full object-cover border border-black"
                            />
                            <div>
                              <span className="font-black text-xs text-black block leading-none">{disc.author}</span>
                              <span className="text-[10px] text-black/60 font-bold">{disc.date}</span>
                            </div>
                          </div>

                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 border border-black text-black">
                            {disc.chapterRef}
                          </span>
                        </div>

                        <p className="text-xs text-black font-medium leading-relaxed pt-1">
                          {disc.text}
                        </p>

                        <div className="flex items-center gap-3 pt-1 border-t border-black/10 text-[11px] font-bold text-black">
                          <button
                            onClick={() => showToast('Reply Thread', 'Thread replies expanded.', 'info')}
                            className="hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{disc.repliesCount} Replies</span>
                          </button>
                          <span>•</span>
                          <button
                            onClick={() => showToast('Upvoted', 'Discussion point endorsed.', 'success')}
                            className="hover:underline cursor-pointer"
                          >
                            ▲ Helpful (4)
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Create Group Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-black max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b-2 border-black pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <h4 className="text-xl font-black">Found a New Study Circle</h4>
                </div>
              </div>

              <form onSubmit={handleCreateGroup} className="space-y-4 text-xs font-bold">
                <div className="space-y-1">
                  <label className="block text-black font-black">Study Circle Name</label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="e.g. Distributed Database Research Cohort"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-black font-black">Academic Discipline</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Software Engineering">Software Engineering</option>
                      <option value="Psychology">Psychology</option>
                      <option value="Artificial Intelligence">Artificial Intelligence</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Data Science">Data Science</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-black font-black">Primary Textbook</label>
                    <input
                      type="text"
                      value={newBookTitle}
                      onChange={(e) => setNewBookTitle(e.target.value)}
                      placeholder="e.g. Designing Data-Intensive Applications"
                      required
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-black font-black">Purpose & Syllabus Description</label>
                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    rows={3}
                    placeholder="Outline the weekly meeting format, goals, and target chapters..."
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-black font-black">Meeting Schedule</label>
                    <input
                      type="text"
                      value={newSchedule}
                      onChange={(e) => setNewSchedule(e.target.value)}
                      placeholder="e.g. Every Thursday @ 4:00 PM"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-black font-black">Location / Link</label>
                    <input
                      type="text"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="e.g. Library Room 3B / Zoom"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Circle</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardWrapper>
  );
};
