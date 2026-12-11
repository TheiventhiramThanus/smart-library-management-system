import React, { useState, useEffect } from 'react';
import { Author } from '../../types';
import {
  X,
  UserPlus,
  Edit2,
  CheckCircle2,
  Globe,
  Upload,
  Sparkles,
  BookOpen,
  Star,
  Quote,
  Building,
  Mail,
  Award,
  Link,
  Plus,
  Trash2,
  Check
} from 'lucide-react';

interface AdminAuthorModalProps {
  isOpen: boolean;
  editingAuthor: Author | null;
  onClose: () => void;
  onSave: (authorData: Partial<Author>) => void;
}

const COUNTRY_PRESETS = [
  'United States',
  'United Kingdom',
  'Canada',
  'Israel',
  'Germany',
  'France',
  'Japan',
  'India',
  'Australia',
  'Italy',
  'Spain',
  'Sweden',
  'Netherlands',
  'Switzerland',
  'Singapore',
  'Brazil',
  'South Korea',
  'International'
];

const GENRE_SUGGESTIONS = [
  'Computer Science',
  'Distributed Systems',
  'Software Architecture',
  'Artificial Intelligence',
  'Machine Learning',
  'Behavioral Psychology',
  'Cognitive Science',
  'Productivity',
  'World History',
  'Philosophy',
  'Science Fiction',
  'Astrophysics',
  'Human-Computer Interaction',
  'Business & Startups',
  'Data Engineering',
  'Cyber Security'
];

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=400&q=80'
];

export const AdminAuthorModal: React.FC<AdminAuthorModalProps> = ({
  isOpen,
  editingAuthor,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Partial<Author>>({
    name: '',
    role: '',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
    bio: '',
    country: 'United States',
    nationality: 'United States',
    affiliation: 'University Research Faculty',
    genres: ['Computer Science', 'Distributed Systems'],
    categories: ['Technology', 'Engineering'],
    notableWorks: ['Foundational Concepts'],
    awards: ['Faculty Excellence Award'],
    rating: 4.90,
    totalRatingsCount: 12000,
    followersCount: 35000,
    totalBooks: 4,
    totalReads: 85000,
    popularityScore: 95,
    mostPopularBook: '',
    quote: '',
    website: '',
    email: '',
    born: '1980',
    isActive: true
  });

  const [newGenreInput, setNewGenreInput] = useState('');
  const [newWorkInput, setNewWorkInput] = useState('');
  const [newAwardInput, setNewAwardInput] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'bio' | 'media' | 'analytics'>('details');

  useEffect(() => {
    if (editingAuthor) {
      setFormData({
        ...editingAuthor,
        country: editingAuthor.country || editingAuthor.nationality || 'United States',
        isActive: editingAuthor.isActive !== undefined ? editingAuthor.isActive : true
      });
    } else {
      setFormData({
        name: '',
        role: 'Professor of Computer Science & Author',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
        bio: 'Distinguished researcher and author known for foundational contributions to software engineering and empirical system design.',
        country: 'United States',
        nationality: 'United States',
        affiliation: 'Institute of Advanced Science',
        genres: ['Computer Science', 'Software Engineering'],
        categories: ['Technology', 'Programming'],
        notableWorks: ['Principles of System Craftsmanship'],
        awards: ['Academic Author Award 2025'],
        rating: 4.90,
        totalRatingsCount: 8400,
        followersCount: 24000,
        totalBooks: 3,
        totalReads: 56000,
        popularityScore: 92,
        mostPopularBook: 'Principles of System Craftsmanship',
        quote: 'Craft in software is measured by the clarity it leaves behind.',
        website: 'https://scholar.university.edu',
        email: '',
        born: '1982',
        isActive: true
      });
    }
  }, [editingAuthor, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    onSave({
      ...formData,
      nationality: formData.country || formData.nationality,
      mostPopularBook: formData.mostPopularBook || (formData.notableWorks && formData.notableWorks[0]) || 'Featured Publication'
    });
  };

  const handleAddGenre = (genre: string) => {
    if (!genre.trim()) return;
    const current = formData.genres || [];
    if (!current.includes(genre.trim())) {
      setFormData({ ...formData, genres: [...current, genre.trim()] });
    }
    setNewGenreInput('');
  };

  const handleRemoveGenre = (genre: string) => {
    setFormData({
      ...formData,
      genres: (formData.genres || []).filter(g => g !== genre)
    });
  };

  const handleAddWork = () => {
    if (!newWorkInput.trim()) return;
    const current = formData.notableWorks || [];
    setFormData({
      ...formData,
      notableWorks: [...current, newWorkInput.trim()],
      totalBooks: (formData.totalBooks || current.length) + 1
    });
    setNewWorkInput('');
  };

  const handleRemoveWork = (idx: number) => {
    const current = formData.notableWorks || [];
    const next = current.filter((_, i) => i !== idx);
    setFormData({
      ...formData,
      notableWorks: next,
      totalBooks: Math.max(1, next.length)
    });
  };

  const handleAddAward = () => {
    if (!newAwardInput.trim()) return;
    const current = formData.awards || [];
    setFormData({
      ...formData,
      awards: [...current, newAwardInput.trim()]
    });
    setNewAwardInput('');
  };

  const handleRemoveAward = (idx: number) => {
    const current = formData.awards || [];
    setFormData({
      ...formData,
      awards: current.filter((_, i) => i !== idx)
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl space-y-5 text-black max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black">
              {editingAuthor ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-xl font-black text-black">
                {editingAuthor ? `Edit Author: ${editingAuthor.name}` : 'Register New Faculty Author'}
              </h3>
              <p className="text-xs text-black font-semibold">
                Manage bibliographic credentials, country origin, and discovery metadata.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border-2 border-transparent hover:border-black hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-black" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b-2 border-black pb-2 overflow-x-auto">
          {[
            { id: 'details', label: '1. Credentials & Identity' },
            { id: 'bio', label: '2. Biography & Works' },
            { id: 'media', label: '3. Image & Media' },
            { id: 'analytics', label: '4. Analytics & Reach' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border-2 ${
                activeTab === tab.id
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-transparent hover:border-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-1 space-y-5 text-xs font-black">
          {/* TAB 1: DETAILS & CREDENTIALS */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">
                    Author Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Martin Kleppmann"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">
                    Academic Title / Role <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.role || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. Professor of Computer Science & Researcher"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Country / Nationality */}
                <div className="space-y-1">
                  <label className="block text-black">
                    Country / Origin <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.country || 'United States'}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value, nationality: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    {COUNTRY_PRESETS.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Institutional Affiliation */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-black">Academic Affiliation / Lab</label>
                  <input
                    type="text"
                    value={formData.affiliation || ''}
                    onChange={(e) => setFormData({ ...formData, affiliation: e.target.value })}
                    placeholder="e.g. University of Cambridge / Turing Institute"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Birth Year / Era</label>
                  <input
                    type="text"
                    value={formData.born || ''}
                    onChange={(e) => setFormData({ ...formData, born: e.target.value })}
                    placeholder="e.g. 1983 or 121 AD"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Academic Email Contact</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. author@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Website / Homepage</label>
                  <input
                    type="url"
                    value={formData.website || ''}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-black block">Author Catalog Status</span>
                  <span className="text-[11px] text-black/70 font-semibold">
                    {formData.isActive !== false ? 'Active & visible across reader discovery and catalog search' : 'Deactivated / Hidden from public directories'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isActive: !(formData.isActive !== false) })}
                  className={`px-4 py-2 rounded-xl text-xs font-black border-2 border-black transition-all cursor-pointer ${
                    formData.isActive !== false
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 text-black'
                  }`}
                >
                  {formData.isActive !== false ? 'Active' : 'Deactivated'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BIOGRAPHY & WORKS */}
          {activeTab === 'bio' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-black">
                  Detailed Author Biography & Academic Overview <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formData.bio || ''}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Write comprehensive biography, academic contributions, research domains..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-medium text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Personal Quote / Guiding Philosophy</label>
                <input
                  type="text"
                  value={formData.quote || ''}
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  placeholder="e.g. Data is at the center of many challenges in system design today."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Notable Works */}
              <div className="space-y-2">
                <label className="block text-black">Notable Works & Book Bibliography</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newWorkInput}
                    onChange={(e) => setNewWorkInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddWork();
                      }
                    }}
                    placeholder="Enter book title or major publication..."
                    className="flex-1 px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    type="button"
                    onClick={handleAddWork}
                    className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black border-2 border-black hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Add Work
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(formData.notableWorks || []).map((work, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border-2 border-black text-xs font-bold"
                    >
                      <span>📖 {work}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveWork(idx)}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Research Genres & Disciplines */}
              <div className="space-y-2">
                <label className="block text-black">Disciplines & Academic Genres</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newGenreInput}
                    onChange={(e) => setNewGenreInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGenre(newGenreInput);
                      }
                    }}
                    placeholder="Add genre or research tag..."
                    className="flex-1 px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddGenre(newGenreInput)}
                    className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black border-2 border-black hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Add Genre
                  </button>
                </div>

                {/* Quick suggestions */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] text-black/60 font-black self-center mr-1">Suggestions:</span>
                  {GENRE_SUGGESTIONS.slice(0, 6).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleAddGenre(g)}
                      className="px-2 py-0.5 rounded-lg border border-black/40 text-[10px] hover:border-black hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      + {g}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(formData.genres || []).map((genre) => (
                    <span
                      key={genre}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black text-white border-2 border-black text-xs font-bold"
                    >
                      <span>{genre}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveGenre(genre)}
                        className="hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MEDIA & ARTWORK */}
          {activeTab === 'media' && (
            <div className="space-y-5">
              {/* Avatar section */}
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-black">Author Portrait Avatar</span>
                  <span className="text-[10px] text-black/60 font-mono">Square 1:1 format</span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={formData.avatar || AVATAR_PRESETS[0]}
                    alt="Author Preview"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-black shadow-sm shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={formData.avatar || ''}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      placeholder="https://... image URL"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-mono text-xs focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <div className="flex items-center gap-2">
                      <label className="px-3 py-1.5 rounded-xl border-2 border-black hover:bg-white text-[11px] font-black cursor-pointer flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      <span className="text-[10px] text-black/60 font-semibold">or select a preset below</span>
                    </div>
                  </div>
                </div>

                {/* Preset Avatar Gallery */}
                <div className="space-y-1.5 pt-2 border-t border-black/20">
                  <span className="text-[10px] font-black text-black">Curated Scholar Avatars</span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {AVATAR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, avatar: preset })}
                        className={`relative w-10 h-10 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                          formData.avatar === preset ? 'border-black ring-2 ring-black scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={preset} alt={`Preset ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        {formData.avatar === preset && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cover Banner */}
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-black block">Author Profile Banner Artwork</span>
                <input
                  type="text"
                  value={formData.coverImage || ''}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="https://... Banner image URL"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-mono text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
                {formData.coverImage && (
                  <div className="w-full h-24 rounded-xl overflow-hidden border-2 border-black">
                    <img
                      src={formData.coverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ANALYTICS & REACH */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Total Authored Books Count</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.totalBooks || (formData.notableWorks ? formData.notableWorks.length : 1)}
                    onChange={(e) => setFormData({ ...formData, totalBooks: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Total Reads / Impressions</label>
                  <input
                    type="number"
                    step={500}
                    value={formData.totalReads || 45000}
                    onChange={(e) => setFormData({ ...formData, totalReads: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Average Academic Rating (0-5.0)</label>
                  <input
                    type="number"
                    step={0.01}
                    min={1.0}
                    max={5.0}
                    value={formData.rating || 4.9}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-black">Followers / Scholar Network</label>
                  <input
                    type="number"
                    step={100}
                    value={formData.followersCount || 25000}
                    onChange={(e) => setFormData({ ...formData, followersCount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-black">Most Popular / Flagship Book</label>
                  <input
                    type="text"
                    value={formData.mostPopularBook || ''}
                    onChange={(e) => setFormData({ ...formData, mostPopularBook: e.target.value })}
                    placeholder="e.g. Designing Data-Intensive Applications"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white text-black font-bold focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              {/* Awards and honors */}
              <div className="space-y-2 pt-2">
                <label className="block text-black">Academic Awards & Distinctions</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newAwardInput}
                    onChange={(e) => setNewAwardInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAward();
                      }
                    }}
                    placeholder="e.g. ACM Fellow, Nobel Prize in Economic Sciences..."
                    className="flex-1 px-3.5 py-2 rounded-xl border-2 border-black bg-white text-black font-bold text-xs focus:outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    type="button"
                    onClick={handleAddAward}
                    className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black border-2 border-black hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Add Honor
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(formData.awards || []).map((award, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border-2 border-black text-xs font-bold text-amber-950"
                    >
                      <Award className="w-3.5 h-3.5 text-amber-700" />
                      <span>{award}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAward(idx)}
                        className="hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t-2 border-black">
            <div className="text-[11px] text-black/60 font-semibold">
              Fields marked with <span className="text-red-500 font-black">*</span> are required.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{editingAuthor ? 'Save Author Metadata' : 'Register Author'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
