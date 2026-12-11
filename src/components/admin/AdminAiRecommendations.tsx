import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Sliders,
  CheckCircle2,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Star,
  RefreshCw,
  Search,
  Filter,
  BarChart2,
  Shield,
  Zap,
  Target,
  BookOpen,
  ArrowUpRight,
  Trash2,
  SlidersHorizontal,
  Flame,
  MinusCircle
} from 'lucide-react';
import { AdminAiRecommendationBook, MOCK_AI_RECOMMENDED_BOOKS } from '../../data/mockAdminModulesData';

interface AdminAiRecommendationsProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminAiRecommendations: React.FC<AdminAiRecommendationsProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [books, setBooks] = useState<AdminAiRecommendationBook[]>(MOCK_AI_RECOMMENDED_BOOKS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // AI Controls State
  const [algorithmMode, setAlgorithmMode] = useState<'hybrid' | 'semantic' | 'collaborative'>('hybrid');
  const [recommendationFrequency, setRecommendationFrequency] = useState('realtime');
  const [categoryWeight, setCategoryWeight] = useState(40);
  const [popularityWeight, setPopularityWeight] = useState(25);
  const [userHistoryWeight, setUserHistoryWeight] = useState(35);
  const [explorationFactor, setExplorationFactor] = useState(15);
  const [feedbackCollectionEnabled, setFeedbackCollectionEnabled] = useState(true);

  // Overview metrics
  const totalRecommendations = books.reduce((acc, b) => acc + b.recommendedCount, 0);
  const totalClicks = books.reduce((acc, b) => acc + b.clicksCount, 0);
  const totalAccepts = books.reduce((acc, b) => acc + b.acceptCount, 0);
  const totalRejects = books.reduce((acc, b) => acc + b.rejectCount, 0);
  const totalConversions = books.reduce((acc, b) => acc + b.conversionToReadCount, 0);

  const avgCTR = totalRecommendations > 0 ? ((totalClicks / totalRecommendations) * 100).toFixed(1) : '0.0';
  const avgAcceptanceRate = totalClicks > 0 ? ((totalAccepts / totalClicks) * 100).toFixed(1) : '0.0';
  const avgRejectionRate = totalClicks > 0 ? ((totalRejects / totalClicks) * 100).toFixed(1) : '0.0';
  const avgConversionRate = totalAccepts > 0 ? ((totalConversions / totalAccepts) * 100).toFixed(1) : '0.0';

  const filteredBooks = books.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAction = (bookId: string, action: 'featured' | 'promoted' | 'excluded' | 'active') => {
    setBooks(prev =>
      prev.map(b => (b.id === bookId ? { ...b, status: action } : b))
    );
    const targetBook = books.find(b => b.id === bookId);
    onShowToast('AI Status Updated', `"${targetBook?.title}" marked as ${action.toUpperCase()}.`, 'success');
    if (onAddAuditLog && targetBook) {
      onAddAuditLog('AI Recommendation Status Modification', `${targetBook.title} -> ${action}`);
    }
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to flush recommendation cache and re-train neural vector weights?')) {
      onShowToast('AI Cache Reset', 'Re-indexing semantic embeddings across entire catalog...', 'info');
      if (onAddAuditLog) {
        onAddAuditLog('AI Recommendation Cache Flush', 'Re-indexed catalog embedding matrix', 'warning');
      }
    }
  };

  const handleSaveControls = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('AI Controls Applied', 'Updated algorithm weights and exploration hyperparameters.', 'success');
    if (onAddAuditLog) {
      onAddAuditLog('AI Algorithmic Calibration', `Mode: ${algorithmMode}, Cat: ${categoryWeight}%, Pop: ${popularityWeight}%, Hist: ${userHistoryWeight}%`);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI AI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Total Served</p>
          <h4 className="text-xl font-black text-black mt-1">{totalRecommendations.toLocaleString()}</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <Sparkles className="w-3 h-3" /> +1,840 today
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Click-Through (CTR)</p>
          <h4 className="text-xl font-black text-black mt-1">{avgCTR}%</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <TrendingUp className="w-3 h-3" /> Industry benchmark: 28%
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Acceptance Rate</p>
          <h4 className="text-xl font-black text-black mt-1">{avgAcceptanceRate}%</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <CheckCircle2 className="w-3 h-3" /> High relevance
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Rejection Rate</p>
          <h4 className="text-xl font-black text-black mt-1">{avgRejectionRate}%</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <XCircle className="w-3 h-3" /> Dismissed suggestions
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Reading Conversion</p>
          <h4 className="text-xl font-black text-black mt-1">{avgConversionRate}%</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <Zap className="w-3 h-3" /> Converted to active loan
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-sm">
          <p className="text-[10px] font-black uppercase text-black/60">Model Health</p>
          <h4 className="text-xl font-black text-black mt-1">99.4%</h4>
          <span className="text-[10px] font-bold text-black flex items-center gap-0.5 mt-0.5">
            <Shield className="w-3 h-3" /> Neural latency &lt;8ms
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recommendations Analytics & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
              <div>
                <h3 className="text-lg font-black text-black flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Recommendation Matrix & Discovery Catalog
                </h3>
                <p className="text-xs text-black font-medium">
                  Feature high-yield research papers, promote syllabi, or exclude outdated editions.
                </p>
              </div>

              <button
                onClick={handleResetData}
                className="px-3.5 py-1.5 rounded-xl border-2 border-black text-xs font-black hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Flush Model Cache</span>
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search AI recommendations by title, author, category..."
                  className="w-full pl-10 pr-3.5 py-2 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
              >
                <option value="all">All AI Statuses</option>
                <option value="featured">Featured AI Picks</option>
                <option value="promoted">Promoted (+Boost)</option>
                <option value="active">Active Standard</option>
                <option value="excluded">Excluded / Blacklisted</option>
              </select>
            </div>

            {/* List */}
            <div className="space-y-3">
              {filteredBooks.map(item => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border-2 border-black transition-all ${
                    item.status === 'featured'
                      ? 'bg-slate-50'
                      : item.status === 'excluded'
                      ? 'bg-slate-100 opacity-60'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        className="w-12 h-16 rounded-xl object-cover border-2 border-black flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-black text-sm">{item.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border border-black ${
                              item.status === 'featured'
                                ? 'bg-black text-white'
                                : item.status === 'promoted'
                                ? 'bg-slate-200 text-black'
                                : item.status === 'excluded'
                                ? 'bg-black text-white line-through'
                                : 'bg-white text-black'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-black/70">{item.author} • {item.category}</p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-black">
                          <span>Recom: <strong>{item.recommendedCount}</strong></span>
                          <span>Clicks: <strong>{item.clicksCount}</strong> ({item.ctr}%)</span>
                          <span>Accept: <strong>{item.acceptCount}</strong> ({item.acceptanceRate}%)</span>
                          <span>Score: <strong>{item.algorithmScore}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <button
                        onClick={() => handleAction(item.id, 'featured')}
                        title="Feature on Homepage AI Carousel"
                        className={`px-2.5 py-1.5 rounded-lg border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                          item.status === 'featured' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 inline mr-1" /> Feature
                      </button>

                      <button
                        onClick={() => handleAction(item.id, 'promoted')}
                        title="Promote with +25% Weight Boost"
                        className={`px-2.5 py-1.5 rounded-lg border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                          item.status === 'promoted' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5 inline mr-1" /> Promote
                      </button>

                      <button
                        onClick={() => handleAction(item.id, item.status === 'excluded' ? 'active' : 'excluded')}
                        title="Exclude from Recommendation Vectors"
                        className={`px-2.5 py-1.5 rounded-lg border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                          item.status === 'excluded' ? 'bg-black text-white' : 'hover:bg-slate-100 text-black'
                        }`}
                      >
                        <MinusCircle className="w-3.5 h-3.5 inline mr-1" /> {item.status === 'excluded' ? 'Unban' : 'Exclude'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: AI Hyperparameter Controls & Feedback Telemetry */}
        <div className="space-y-6">
          {/* AI Controls */}
          <div className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
              <SlidersHorizontal className="w-5 h-5 text-black" />
              <h3 className="text-base font-black text-black">AI Algorithmic Hyperparameters</h3>
            </div>

            <form onSubmit={handleSaveControls} className="space-y-4 text-xs font-black">
              <div className="space-y-1">
                <label className="block text-black">Recommendation Core Engine</label>
                <select
                  value={algorithmMode}
                  onChange={e => setAlgorithmMode(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value="hybrid">Hybrid (Neural Embeddings + Collaborative)</option>
                  <option value="semantic">Pure Semantic Vector Similarity</option>
                  <option value="collaborative">Scholar Collaborative Filtering</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-black">Calculation Trigger Frequency</label>
                <select
                  value={recommendationFrequency}
                  onChange={e => setRecommendationFrequency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white font-bold"
                >
                  <option value="realtime">Real-Time On Catalog Navigation</option>
                  <option value="daily">Daily Batch Pre-computation</option>
                  <option value="login">On Scholar Session Login</option>
                </select>
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-black">
                <div className="flex justify-between">
                  <span>Category Affinity Weight</span>
                  <span className="font-mono">{categoryWeight}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={70}
                  value={categoryWeight}
                  onChange={e => setCategoryWeight(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-black">
                <div className="flex justify-between">
                  <span>Community Popularity Weight</span>
                  <span className="font-mono">{popularityWeight}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={popularityWeight}
                  onChange={e => setPopularityWeight(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-black">
                <div className="flex justify-between">
                  <span>Personal Reading History Weight</span>
                  <span className="font-mono">{userHistoryWeight}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  value={userHistoryWeight}
                  onChange={e => setUserHistoryWeight(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-black">
                <div className="flex justify-between">
                  <span>Serendipity / Exploration Factor</span>
                  <span className="font-mono">{explorationFactor}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={explorationFactor}
                  onChange={e => setExplorationFactor(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-black cursor-pointer">
                <div>
                  <span className="block text-black">Collect Explicit Scholar Feedback</span>
                  <span className="text-[10px] text-black/60 font-medium">Thumbs up/down feedback on suggestions</span>
                </div>
                <input
                  type="checkbox"
                  checked={feedbackCollectionEnabled}
                  onChange={e => setFeedbackCollectionEnabled(e.target.checked)}
                  className="w-4 h-4 accent-black rounded"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-black text-white font-black text-xs hover:bg-slate-800 border-2 border-black cursor-pointer"
              >
                Apply Model Hyperparameters
              </button>
            </form>
          </div>

          {/* AI Feedback Telemetry */}
          <div className="p-6 rounded-3xl bg-white border-2 border-black shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
              <BarChart2 className="w-5 h-5 text-black" />
              <h3 className="text-base font-black text-black">Scholar Feedback Pulse</h3>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-black flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-black/60">Positive</span>
                  <p className="text-lg font-black text-black mt-0.5">88.4%</p>
                </div>
                <ThumbsUp className="w-5 h-5 text-black" />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-black flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-black/60">Negative</span>
                  <p className="text-lg font-black text-black mt-0.5">11.6%</p>
                </div>
                <ThumbsDown className="w-5 h-5 text-black" />
              </div>
            </div>

            <div className="space-y-2 text-xs font-bold text-black">
              <div className="flex justify-between text-[11px]">
                <span>"Highly relevant to thesis"</span>
                <span className="font-mono">64%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-black">
                <div className="h-full bg-black" style={{ width: '64%' }} />
              </div>

              <div className="flex justify-between text-[11px] pt-1">
                <span>"Discovered new sub-field"</span>
                <span className="font-mono">24%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-black">
                <div className="h-full bg-black" style={{ width: '24%' }} />
              </div>

              <div className="flex justify-between text-[11px] pt-1">
                <span>"Already read or not interested"</span>
                <span className="font-mono">12%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-black">
                <div className="h-full bg-black" style={{ width: '12%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
