import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  MousePointerClick,
  TrendingUp,
  Brain,
  BookOpen,
  Star,
  Activity,
  Layers
} from 'lucide-react';
import { Book } from '../../types';

export interface AiRecommendationMetrics {
  recommendationsGenerated: number;
  recommendationClicks: number;
  acceptedRecommendations: number;
  rejectedRecommendations: number;
  aiEngagementRate: number; // percentage
}

interface AdminAiRecommendationOverviewProps {
  books: Book[];
  onSelectBook?: (bookId: string) => void;
}

export const AdminAiRecommendationOverview: React.FC<AdminAiRecommendationOverviewProps> = ({
  books,
  onSelectBook
}) => {
  // AI Metrics
  const metrics: AiRecommendationMetrics = {
    recommendationsGenerated: 48250,
    recommendationClicks: 21940,
    acceptedRecommendations: 17420,
    rejectedRecommendations: 4520,
    aiEngagementRate: 79.4
  };

  const clickThroughRate = ((metrics.recommendationClicks / metrics.recommendationsGenerated) * 100).toFixed(1);
  const acceptRatio = ((metrics.acceptedRecommendations / metrics.recommendationClicks) * 100).toFixed(1);

  // Most Recommended Books with AI affinity metrics
  const topAiBooks = books.slice(0, 5).map((b, idx) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    category: b.category,
    coverUrl: b.coverUrl,
    rating: b.rating || 4.9,
    timesRecommended: 6840 - idx * 720,
    acceptRate: 92 - idx * 3,
    affinityScore: 98 - idx * 2
  }));

  return (
    <div className="p-5 sm:p-7 rounded-3xl bg-white border-2 border-black shadow-xs space-y-6" id="admin-ai-recommendation-section">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b-2 border-black">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-xl font-black text-black">AI Recommendation Overview & Algorithmic Telemetry</h3>
          </div>
          <p className="text-xs text-black font-semibold mt-0.5">
            Vector similarity effectiveness, semantic suggestions, scholar acceptance ratios, and engagement benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-black bg-slate-50 text-xs font-black text-black font-mono">
          <Brain className="w-4 h-4 text-black" />
          <span>Vector Index: 99.8% Online</span>
        </div>
      </div>

      {/* Primary 5 AI KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl border-2 border-black bg-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-black">
            <span className="text-[11px] font-black uppercase tracking-wider text-black">Generated</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-black text-black font-mono">
            {metrics.recommendationsGenerated.toLocaleString()}
          </div>
          <p className="text-[10px] text-black font-bold">Dynamic algorithmic prompts</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-black">
            <span className="text-[11px] font-black uppercase tracking-wider text-black">Clicks</span>
            <MousePointerClick className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-black text-black font-mono">
            {metrics.recommendationClicks.toLocaleString()}
          </div>
          <p className="text-[10px] text-black font-bold">{clickThroughRate}% Click-through rate</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-black">
            <span className="text-[11px] font-black uppercase tracking-wider text-black">Accepted</span>
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-black text-black font-mono">
            {metrics.acceptedRecommendations.toLocaleString()}
          </div>
          <p className="text-[10px] text-black font-bold">{acceptRatio}% of clicks added to shelf</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-black">
            <span className="text-[11px] font-black uppercase tracking-wider text-black">Dismissed</span>
            <XCircle className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-black text-black font-mono">
            {metrics.rejectedRecommendations.toLocaleString()}
          </div>
          <p className="text-[10px] text-black font-bold">Feedback loop reranked</p>
        </div>

        <div className="p-4 rounded-2xl border-2 border-black bg-white shadow-2xs space-y-1 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-black">
            <span className="text-[11px] font-black uppercase tracking-wider text-black">Engagement</span>
            <Activity className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-black text-black font-mono">
            {metrics.aiEngagementRate}%
          </div>
          <p className="text-[10px] text-black font-bold">+6.2% increase this semester</p>
        </div>
      </div>

      {/* Most Recommended Books Table */}
      <div className="p-4 sm:p-5 rounded-2xl border-2 border-black bg-slate-50 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h4 className="font-black text-base text-black">Most Recommended Books by AI Model</h4>
            <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-black text-white">
              Affinity Leaderboard
            </span>
          </div>
          <span className="text-xs font-bold text-black font-mono">Semantic Reranker v2.4</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {topAiBooks.map((book, rank) => (
            <div
              key={book.id}
              onClick={() => onSelectBook && onSelectBook(book.id)}
              className="p-3.5 rounded-2xl bg-white border-2 border-black shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              id={`ai-book-${book.id}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-black text-white">
                    #{rank + 1}
                  </span>
                  <span className="text-[10px] font-black uppercase bg-slate-100 px-2 py-0.5 rounded border border-black/20 truncate">
                    {book.category}
                  </span>
                </div>

                <div className="flex gap-2.5 items-center my-1.5">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-10 h-14 rounded-lg object-cover border border-black shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-black text-xs text-black line-clamp-2 leading-tight">
                      {book.title}
                    </p>
                    <p className="text-[10px] font-bold text-black/70 truncate mt-0.5">
                      {book.author}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-black/15 space-y-1 text-[11px]">
                <div className="flex items-center justify-between font-mono font-bold">
                  <span>Affinity:</span>
                  <span className="font-black">{book.affinityScore}%</span>
                </div>
                <div className="flex items-center justify-between font-mono font-bold">
                  <span>Accept Rate:</span>
                  <span className="font-black">{book.acceptRate}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full border border-black overflow-hidden mt-1">
                  <div
                    className="h-full bg-black rounded-full"
                    style={{ width: `${book.acceptRate}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
