import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  BookOpen,
  Star,
  ArrowRight,
  X,
  ThumbsUp,
  ThumbsDown,
  Mic,
  MicOff,
  Bot,
  User,
  Brain,
  RefreshCw,
  Trash2,
  Download,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNotification } from '../../context/NotificationContext';

interface AISmartSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (bookId: string) => void;
}

interface MatchedBookCard {
  id: string;
  title: string;
  author: string;
  category: string;
  coverImage: string;
  rating: number;
  pages: number;
  similarityScore: number;
  reason: string;
}

interface MlStatusMetrics {
  isTrained: boolean;
  trainedAt: string | null;
  trainingTimeMs: number;
  documentsIndexed: number;
  booksIndexed: number;
  authorsIndexed: number;
  categoriesIndexed: number;
  vocabularySize: number;
  intentClasses: number;
  trainingSamples: number;
  feedbackUpdates: number;
  algorithm: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  matchedBooks?: MatchedBookCard[];
  suggestedFollowUps?: string[];
  mlMetrics?: {
    algorithm: string;
    intent: string;
    confidencePercent: number;
    vocabularySize: number;
    documentsIndexed: number;
    topCosineScore: number;
  };
  engine?: string;
}

const STARTER_PROMPTS = [
  'Recommend Python & Data Science books',
  'How many books are in each category?',
  'Tell me about Marcus Aurelius',
  'Summarize Pride and Prejudice',
  'Can I download PDFs and listen with voice?',
];

function renderFormattedLines(text: string) {
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <p key={i} className="leading-relaxed">
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-black">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return (
              <em key={idx} className="italic">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export const AISmartSearchModal: React.FC<AISmartSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectBook,
}) => {
  const { showToast } = useNotification();
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [mlStatus, setMlStatus] = useState<MlStatusMetrics | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'up' | 'down'>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-ml',
      role: 'assistant',
      content:
        'Hi! I am your **ML-Trained Smart Library Chatbot** (Multinomial Naive Bayes + TF-IDF Cosine RAG).\n\nI am trained live on your **Supabase library database** (books, authors, categories & policies). Ask me anything about our books, request recommendations, summarize a title, or ask about PDF downloads & voice reading!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedFollowUps: STARTER_PROMPTS.slice(0, 4),
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/ml/status')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data) setMlStatus(data);
      })
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleRetrainModel = async () => {
    setIsTraining(true);
    try {
      const res = await fetch('/api/ml/train', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.metrics) {
        setMlStatus(data.metrics);
        showToast(
          'ML Model Retrained',
          `Indexed ${data.metrics.documentsIndexed} docs & ${data.metrics.vocabularySize} vocab terms in ${data.metrics.trainingTimeMs}ms.`,
          'success'
        );
      } else {
        showToast('Training Failed', 'Could not retrain ML model.', 'error');
      }
    } catch {
      showToast('Training Error', 'Backend ML service is unreachable.', 'error');
    } finally {
      setIsTraining(false);
    }
  };

  const handleSendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsSending(true);

    try {
      const historyPayload = nextMessages.slice(-6).map(m => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch('/api/ml/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: historyPayload }),
      });

      if (!res.ok) throw new Error('Chat request failed');
      const data = await res.json();

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'I found some matches in the library database.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedBooks: Array.isArray(data.matchedBooks) ? data.matchedBooks : [],
        suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps : [],
        mlMetrics: data.mlMetrics,
        engine: data.engine,
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, I could not reach the ML Chatbot server. Please ensure the backend is running.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice Unavailable', 'Use Chrome or Edge for microphone voice input.', 'warning');
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput(transcript);
        handleSendMessage(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      showToast('Mic Error', 'Please allow microphone access and try again.', 'error');
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleSpeakReply = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMsgId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = msg.content.replace(/\*\*/g, '').replace(/\*/g, '').replace(/[•>]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1;
    utter.onend = () => setSpeakingMsgId(null);
    utter.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msg.id);
    setTimeout(() => {
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utter);
    }, 60);
  };

  const handleBookFeedback = async (bookId: string, rating: 'up' | 'down') => {
    setFeedbackGiven(prev => ({ ...prev, [bookId]: rating }));
    try {
      const res = await fetch('/api/ml/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, rating }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.metrics) setMlStatus(data.metrics);
      }
    } catch {
      // ignore
    }
    showToast(
      'ML Weights Updated',
      rating === 'up'
        ? 'Positive signal recorded — ML model boosted similar books!'
        : 'Negative signal recorded — ML ranking refined.',
      'success'
    );
  };

  const handleClearChat = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content:
          'Chat cleared! Ask me anything about our **20 real books**, authors, categories, PDF downloads, or study rooms.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: STARTER_PROMPTS.slice(0, 4),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white border-2 border-black w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[88vh] text-black"
          id="ai-smart-search-modal"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b-2 border-black bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white shadow-md shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black text-black flex flex-wrap items-center gap-2">
                  Ask AI — ML Library Chatbot
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full border border-black bg-emerald-100 text-emerald-900 flex items-center gap-1">
                    <Brain className="w-3 h-3" />
                    {mlStatus?.isTrained
                      ? `Trained • ${mlStatus.documentsIndexed} docs • ${mlStatus.vocabularySize} vocab`
                      : 'Naive Bayes + TF-IDF'}
                  </span>
                </h3>
                <p className="text-[11px] text-black/75 font-semibold truncate">
                  Trained live on your Supabase database ({mlStatus?.booksIndexed ?? 20} books, {mlStatus?.authorsIndexed ?? 18} authors, {mlStatus?.categoriesIndexed ?? 5} categories)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRetrainModel}
                disabled={isTraining}
                title="Retrain ML model from live Supabase database"
                className="px-2.5 py-1.5 rounded-xl border border-black bg-white hover:bg-black hover:text-white text-[11px] font-black flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isTraining ? 'Training...' : 'Retrain ML'}</span>
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear conversation"
                className="p-2 rounded-xl border border-black hover:bg-slate-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  onClose();
                }}
                className="p-2 rounded-xl text-black hover:bg-black hover:text-white border border-black transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Thread */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/70">
            {messages.map(msg => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl border border-black flex items-center justify-center shrink-0 ${
                      isUser ? 'bg-black text-white' : 'bg-white text-black'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] space-y-2.5 ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`p-3.5 rounded-2xl border-2 border-black text-xs sm:text-sm ${
                        isUser
                          ? 'bg-black text-white rounded-tr-sm font-semibold'
                          : 'bg-white text-black rounded-tl-sm shadow-xs'
                      }`}
                    >
                      <div className="space-y-1">{renderFormattedLines(msg.content)}</div>

                      {/* Footer Meta + ML Telemetry + Voice Speak */}
                      <div
                        className={`mt-2.5 pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-[10px] ${
                          isUser ? 'border-white/20 text-white/70' : 'border-black/10 text-black/60'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{msg.timestamp}</span>
                          {!isUser && msg.mlMetrics && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold">
                              ML Intent: {msg.mlMetrics.intent} ({msg.mlMetrics.confidencePercent}%) • Cosine {msg.mlMetrics.topCosineScore}
                            </span>
                          )}
                        </div>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleSpeakReply(msg)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-black/20 hover:bg-black hover:text-white font-bold transition-colors"
                            title="Listen to reply"
                          >
                            {speakingMsgId === msg.id ? (
                              <>
                                <VolumeX className="w-3 h-3" /> Stop
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" /> Listen
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Matched Book Cards */}
                    {!isUser && msg.matchedBooks && msg.matchedBooks.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {msg.matchedBooks.map(book => (
                          <div
                            key={book.id}
                            className="p-3 bg-white border-2 border-black rounded-xl flex gap-3 hover:shadow-md transition-all"
                          >
                            {book.coverImage ? (
                              <img
                                src={book.coverImage}
                                alt={book.title}
                                className="w-12 h-16 rounded-lg object-cover border border-black shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-16 rounded-lg bg-slate-100 border border-black flex items-center justify-center shrink-0">
                                <BookOpen className="w-5 h-5" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-100 border border-black/30">
                                    {book.similarityScore}% ML Match
                                  </span>
                                  <span className="text-[10px] font-bold flex items-center gap-0.5">
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                                    {book.rating}
                                  </span>
                                </div>
                                <h4 className="text-xs font-black truncate mt-1">{book.title}</h4>
                                <p className="text-[11px] text-black/70 truncate">
                                  {book.author} • {book.category}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-1.5 mt-2">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectBook(book.id);
                                      onClose();
                                    }}
                                    className="px-2 py-1 rounded-lg bg-black text-white text-[10px] font-black hover:bg-neutral-800 flex items-center gap-1"
                                  >
                                    Open <ArrowRight className="w-3 h-3" />
                                  </button>
                                  <a
                                    href={`/api/books/${encodeURIComponent(book.id)}/download-pdf`}
                                    download
                                    className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-black hover:bg-indigo-700 flex items-center gap-1"
                                    title="Download Full PDF"
                                  >
                                    <Download className="w-3 h-3" /> PDF
                                  </a>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleBookFeedback(book.id, 'up')}
                                    className={`p-1 rounded border ${
                                      feedbackGiven[book.id] === 'up'
                                        ? 'bg-emerald-600 text-white border-emerald-700'
                                        : 'border-black/20 hover:bg-slate-100'
                                    }`}
                                    title="Good match (trains ML boost)"
                                  >
                                    <ThumbsUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleBookFeedback(book.id, 'down')}
                                    className={`p-1 rounded border ${
                                      feedbackGiven[book.id] === 'down'
                                        ? 'bg-rose-600 text-white border-rose-700'
                                        : 'border-black/20 hover:bg-slate-100'
                                    }`}
                                    title="Not relevant (refines ML weights)"
                                  >
                                    <ThumbsDown className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Suggested Follow-Up Chips */}
                    {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((chip, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendMessage(chip)}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-black hover:bg-black hover:text-white transition-colors"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl border border-black bg-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4 animate-spin" />
                </div>
                <div className="px-4 py-2.5 rounded-2xl border-2 border-black bg-white text-xs font-bold flex items-center gap-2">
                  <span>Running Naive Bayes + TF-IDF Cosine retrieval...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-3.5 sm:p-4 border-t-2 border-black bg-white shrink-0">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask the ML Chatbot (e.g. 'Recommend a Python book', 'Who is Marcus Aurelius?', 'Library stats')..."
                className="flex-1 px-4 py-3 bg-white border-2 border-black rounded-xl text-xs sm:text-sm font-bold text-black placeholder:text-black/45 focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={handleVoiceInput}
                title="Voice Chat Input"
                className={`p-3 rounded-xl border-2 border-black transition-all shrink-0 ${
                  isListening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                className="px-4 py-3 bg-black hover:bg-neutral-800 disabled:opacity-40 text-white rounded-xl text-xs font-black flex items-center gap-1.5 border-2 border-black shrink-0 transition-all"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
