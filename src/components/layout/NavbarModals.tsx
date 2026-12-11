import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Send,
  User,
  ExternalLink,
  Layers,
  FileText,
  Headphones,
  Video,
  Award,
  CheckCircle2,
  Search,
  Globe,
  Clock,
  ShieldCheck,
  BookMarked
} from 'lucide-react';
import logoImg from '../../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';
import { useNotification } from '../../context/NotificationContext';
import { useLibrary } from '../../context/LibraryContext';

interface NavbarModalsProps {
  activeModal: 'about' | 'contact' | 'authors' | 'resources' | null;
  onClose: () => void;
  navigate: (route: string, param?: string) => void;
}

interface AuthorInfo {
  name: string;
  bio: string;
  category: string;
  booksCount: number;
  sampleBooks: string[];
}

export const NavbarModals: React.FC<NavbarModalsProps> = ({
  activeModal,
  onClose,
  navigate
}) => {
  const { showToast } = useNotification();
  const { books } = useLibrary();

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactDept, setContactDept] = useState('General Inquiries');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Authors search state
  const [authorSearch, setAuthorSearch] = useState('');

  // Extract distinct authors with their book counts and sample books
  const authorsMap: Record<string, AuthorInfo> = books.reduce((acc, b) => {
    if (!acc[b.author]) {
      acc[b.author] = {
        name: b.author,
        bio: b.authorBio || `Distinguished author & scholar contributing authoritative works in ${b.category}.`,
        category: b.category,
        booksCount: 1,
        sampleBooks: [b.title]
      };
    } else {
      acc[b.author].booksCount += 1;
      if (!acc[b.author].sampleBooks.includes(b.title)) {
        acc[b.author].sampleBooks.push(b.title);
      }
    }
    return acc;
  }, {} as Record<string, AuthorInfo>);

  const authorsList: AuthorInfo[] = Object.values(authorsMap).filter((a: AuthorInfo) =>
    a.name.toLowerCase().includes(authorSearch.toLowerCase()) ||
    a.category.toLowerCase().includes(authorSearch.toLowerCase())
  );

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      showToast('Validation Error', 'Please fill in all required fields.', 'error');
      return;
    }
    setContactSent(true);
    showToast(
      'Message Dispatched',
      `Thank you ${contactName}, your message to ${contactDept} has been logged. Ticket #SL-${Math.floor(100000 + Math.random() * 900000)} generated.`,
      'success'
    );
    setTimeout(() => {
      setContactSent(false);
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      onClose();
    }, 1800);
  };

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 p-1.5 ring-1 ring-slate-200 dark:ring-slate-700 shadow-sm flex items-center justify-center overflow-hidden">
              <img src={logoImg} alt="Smart Library" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white capitalize">
                {activeModal === 'about' && 'About Smart Library'}
                {activeModal === 'contact' && 'Library Help & Contact Desk'}
                {activeModal === 'authors' && 'Distinguished Authors Directory'}
                {activeModal === 'resources' && 'Digital Resources & Media Vault'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeModal === 'about' && 'Next-Generation Academic & Digital Research Platform'}
                {activeModal === 'contact' && 'Reach out to librarians, tech support, or academic liaisons'}
                {activeModal === 'authors' && 'Explore researchers, thought leaders, and literary creators'}
                {activeModal === 'resources' && 'E-books, journals, audio lectures, and research datasets'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-600 dark:text-slate-300">
          {/* ABOUT MODAL */}
          {activeModal === 'about' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-indigo-900 dark:text-indigo-200 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-bold">Our Academic & Scholastic Vision</p>
                  <p className="leading-relaxed opacity-90">
                    Smart Library transforms traditional archival knowledge into an interactive, AI-driven reading environment with personalized pacing, distraction-free reading, and comprehensive habit analytics.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-center space-y-1">
                  <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">12,400+</div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Digital Volumes</div>
                  <div className="text-[11px] text-slate-400">Fully searchable OCR & EPUB</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-center space-y-1">
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">99.4%</div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">AI Match Accuracy</div>
                  <div className="text-[11px] text-slate-400">Neural affinity recommendations</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-center space-y-1">
                  <div className="text-2xl font-black text-purple-600 dark:text-purple-400">24/7</div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Cloud Sync</div>
                  <div className="text-[11px] text-slate-400">Universal browser reading</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Key Architectural Pillars
                </h4>
                <ul className="space-y-2 text-xs">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span><strong>Neural Semantic Search:</strong> Natural language queries mapping conceptual inquiries to exact chapters and paragraphs.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span><strong>Distraction-Free Digital Reader:</strong> Adjustable typography, dyslexia fonts, sepia/dark themes, auto-scroll, and live TTS speech.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span><strong>Cognitive Goal Tracking:</strong> Habit heatmaps, target speeds (WPM), streak milestones, and scholastic badge certifications.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  onClick={() => {
                    onClose();
                    navigate('library');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20"
                >
                  Explore Catalog
                </button>
              </div>
            </div>
          )}

          {/* CONTACT MODAL */}
          {activeModal === 'contact' && (
            <div className="space-y-5">
              {contactSent ? (
                <div className="p-8 text-center space-y-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-emerald-900 dark:text-emerald-200">Message Dispatched Successfully</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    A reference ticket has been logged with our circulation staff. Expect a reply within 24 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={e => setContactName(e.target.value)}
                        placeholder="Dr. Jane Doe / Alex Smith"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={e => setContactEmail(e.target.value)}
                        placeholder="academic@university.edu"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                      <select
                        value={contactDept}
                        onChange={e => setContactDept(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="General Inquiries">General Information</option>
                        <option value="Circulation & Loans">Circulation & Physical Loans</option>
                        <option value="Research & Interlibrary">Academic & Interlibrary Liaison</option>
                        <option value="Technical Support">Technical & Reader Support</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={e => setContactSubject(e.target.value)}
                        placeholder="Book acquisition / loan question"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Message *</label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={e => setContactMessage(e.target.value)}
                      placeholder="Please describe your inquiry, requested ISBN, or technical issue..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Response time: ~2-4 hours</span>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-500/20"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send Inquiries
                    </button>
                  </div>
                </form>
              )}

              {/* Direct Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2 text-slate-500">
                  <Mail className="w-4 h-4 text-indigo-500" />
                  <span>support@smartlibrary.org</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>+1 (800) 555-READ</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <MapPin className="w-4 h-4 text-purple-500" />
                  <span>Central Academic Atrium</span>
                </div>
              </div>
            </div>
          )}

          {/* AUTHORS DIRECTORY */}
          {activeModal === 'authors' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={authorSearch}
                  onChange={e => setAuthorSearch(e.target.value)}
                  placeholder="Search authors by name or specialization..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                {authorsList.map((author, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">{author.name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                        {author.booksCount} {author.booksCount === 1 ? 'Volume' : 'Volumes'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {author.bio}
                    </p>
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">{author.category}</span>
                      <button
                        onClick={() => {
                          onClose();
                          navigate('library', author.name);
                        }}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        View Works →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DIGITAL RESOURCES MODAL */}
          {activeModal === 'resources' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => {
                    onClose();
                    navigate('library');
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-transparent border border-indigo-200 dark:border-indigo-800/80 hover:border-indigo-500 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Interactive E-Books & EPUBs
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Over 12,000 digital editions formatted for responsive web reading with real-time word definition lookup and bookmarking.
                  </p>
                </div>

                <div
                  onClick={() => {
                    onClose();
                    navigate('library', 'Data Science');
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-500 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Peer-Reviewed Journals & Papers
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Academic manuscripts, technical whitepapers, system architectures, and IEEE/ACM indexed scholarly articles.
                  </p>
                </div>

                <div
                  onClick={() => {
                    onClose();
                    navigate('library', 'Audio');
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-200 dark:border-amber-800/80 hover:border-amber-500 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    AI Narrated Audiobooks & Speeches
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Listen on the go with integrated neural text-to-speech engine, chapter bookmarks, and adjustable audio pacing.
                  </p>
                </div>

                <div
                  onClick={() => {
                    onClose();
                    navigate('ai-recommendations');
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-200 dark:border-purple-800/80 hover:border-purple-500 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    Curated AI Knowledge Synthesizers
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Automated chapter summaries, core takeaway cards, and interactive comprehension quizzes generated dynamically.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
