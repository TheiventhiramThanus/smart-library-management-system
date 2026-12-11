import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTaskGoal } from '../../context/TaskGoalContext';
import { useLibrary } from '../../context/LibraryContext';
import { useNotification } from '../../context/NotificationContext';
import {
  User,
  GraduationCap,
  Building,
  BadgeCheck,
  Calendar,
  BookOpen,
  Camera,
  Edit2,
  Share2,
  Download,
  Globe,
  Lock,
  Sparkles,
  Award,
  CheckCircle2,
  Save
} from 'lucide-react';

interface UserProfileSectionProps {
  navigate: (route: string, param?: string) => void;
}

export const UserProfileSection: React.FC<UserProfileSectionProps> = ({ navigate }) => {
  const { user, updateProfile } = useAuth();
  const { userStats } = useTaskGoal();
  const { myLibrary } = useLibrary();
  const { showToast } = useNotification();

  const [isEditing, setIsEditing] = useState(false);

  // Profile Fields
  const [fullName, setFullName] = useState(user?.name || 'Alex Morgan');
  const [username, setUsername] = useState('@alexmorgan_scholar');
  const [bio, setBio] = useState('Senior Computer Science undergrad researching distributed consensus algorithms and data-intensive system architectures.');
  const [roleBadge, setRoleBadge] = useState('Undergraduate Researcher');
  const [university, setUniversity] = useState('Oxford Institute of Advanced Technology');
  const [department, setDepartment] = useState('Department of Computer Science & Systems');
  const [studentId, setStudentId] = useState('STU-88294-CS');
  const [degree, setDegree] = useState('B.S. in Computer Science & AI Systems');
  const [semesterYear, setSemesterYear] = useState('Semester 7 (Final Year)');
  const [isPublic, setIsPublic] = useState(true);

  // Reading Identity
  const [favoriteGenres, setFavoriteGenres] = useState(['Distributed Systems', 'Software Engineering', 'Artificial Intelligence', 'Algorithms']);
  const [favoriteAuthors, setFavoriteAuthors] = useState(['Martin Kleppmann', 'Robert C. Martin', 'Alex Xu', 'Stuart Russell']);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: fullName });
    setIsEditing(false);
    showToast('Profile Updated', 'Academic identity and details saved.', 'success');
  };

  const handleShareProfile = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`Academic Scholar Portfolio for ${fullName} (${roleBadge} at ${university})`);
      showToast('Profile Shared', 'Academic profile link copied to clipboard.', 'success');
    }
  };

  const handleDownloadPortfolio = () => {
    showToast('Exporting Portfolio', 'Generated reading transcript & telemetry report.', 'info');
  };

  return (
    <div className="space-y-6" id="user-profile-module">
      {/* Header Profile Identity Card */}
      <div className="p-6 rounded-3xl bg-black text-white border-2 border-black space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative group">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                alt={fullName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-xl"
              />
              <button
                onClick={() => showToast('Avatar Upload', 'Image selector opened.', 'info')}
                className="absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-white text-black hover:bg-neutral-200 cursor-pointer shadow-md"
                title="Change Avatar"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white">{fullName}</h2>
                <BadgeCheck className="w-5 h-5 text-white fill-neutral-900" />
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-300 font-mono">
                <span>{username}</span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-700 text-white font-bold">
                  {roleBadge}
                </span>
              </div>
              <p className="text-xs text-neutral-300 max-w-xl leading-relaxed pt-1 font-medium">{bio}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-end">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-black hover:bg-neutral-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Edit2 className="w-4 h-4" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
            <button
              onClick={handleShareProfile}
              className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Share Public Profile"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownloadPortfolio}
              className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Download Scholastic Portfolio"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-neutral-800 text-xs">
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Member Since</div>
            <div className="font-mono font-black text-white mt-0.5">September 2024</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Books Completed</div>
            <div className="font-mono font-black text-white mt-0.5">{userStats.booksCompleted || 12} Volumes</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Pages Read</div>
            <div className="font-mono font-black text-white mt-0.5">{userStats.pagesRead || 3420} Pages</div>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-700">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Reading Velocity</div>
            <div className="font-mono font-black text-white mt-0.5">240 WPM</div>
          </div>
        </div>
      </div>

      {/* Edit Form or Display Layout */}
      {isEditing ? (
        <form onSubmit={handleSave} className="p-6 rounded-3xl bg-white border-2 border-black space-y-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b-2 border-black">
            <h3 className="font-black text-base text-black">Edit Academic & Personal Information</h3>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Full Legal Name</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Academic Role / Badge</label>
              <select
                value={roleBadge}
                onChange={e => setRoleBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black bg-white focus:outline-hidden"
              >
                <option value="Undergraduate Researcher">Undergraduate Researcher</option>
                <option value="Graduate Student (M.S./Ph.D.)">Graduate Student (M.S./Ph.D.)</option>
                <option value="Faculty / Professor">Faculty / Professor</option>
                <option value="University Scholar">University Scholar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-black uppercase mb-1">Scholarly Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-medium text-black focus:outline-hidden resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">University / Institution</label>
              <input
                type="text"
                value={university}
                onChange={e => setUniversity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-black uppercase mb-1">Student / Employee ID</label>
              <input
                type="text"
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black text-xs font-bold text-black focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="public-toggle"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
              className="rounded border-black text-black cursor-pointer"
            />
            <label htmlFor="public-toggle" className="text-xs font-bold text-black cursor-pointer">
              Make academic profile publicly visible on university student directory
            </label>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Academic Credentials Box */}
          <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-4 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
              <GraduationCap className="w-5 h-5 text-black" />
              <h3 className="font-black text-base text-black">Academic Credentials & Institution</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                <div className="text-[10px] text-neutral-600 font-bold uppercase">Institution</div>
                <div className="font-black text-sm text-black">{university}</div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                <div className="text-[10px] text-neutral-600 font-bold uppercase">Department & Degree</div>
                <div className="font-black text-sm text-black">{department}</div>
                <div className="text-xs text-neutral-700 font-medium">{degree}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                  <div className="text-[10px] text-neutral-600 font-bold uppercase">Student ID</div>
                  <div className="font-mono font-black text-xs text-black">{studentId}</div>
                </div>
                <div className="p-3 rounded-xl bg-neutral-50 border border-black space-y-0.5">
                  <div className="text-[10px] text-neutral-600 font-bold uppercase">Term Status</div>
                  <div className="font-black text-xs text-black">{semesterYear}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Reading Identity Box */}
          <div className="p-6 rounded-3xl bg-white border-2 border-black space-y-4 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
              <BookOpen className="w-5 h-5 text-black" />
              <h3 className="font-black text-base text-black">Scholastic Reading Identity</h3>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <div className="text-[10px] font-black uppercase text-black mb-1.5">Primary Research Disciplines:</div>
                <div className="flex flex-wrap gap-1.5">
                  {favoriteGenres.map((g, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-neutral-100 border border-black font-bold text-black text-xs">
                      #{g}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-black uppercase text-black mb-1.5">Favorite Academic Authors:</div>
                <div className="flex flex-wrap gap-1.5">
                  {favoriteAuthors.map((a, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-black text-white font-bold text-xs">
                      ✍️ {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 border border-black flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isPublic ? <Globe className="w-4 h-4 text-black" /> : <Lock className="w-4 h-4 text-black" />}
                  <span className="font-bold text-black">Profile Privacy:</span>
                </div>
                <span className="font-mono font-black text-black">
                  {isPublic ? 'Public Academic Directory' : 'Private (Self Only)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
