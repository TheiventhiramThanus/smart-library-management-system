import { GoogleGenAI } from "@google/genai";

export interface CatalogSummaryItem {
  id: string;
  title: string;
  author: string;
  category: string;
  tags?: string[];
  difficulty?: string;
  pages?: number;
  rating?: number;
  description?: string;
}

export interface StudyRoomReservationRecord {
  id: string;
  roomCode: string;
  roomName: string;
  zone: string;
  memberName: string;
  memberId: string;
  bookedAt: string;
  checkInDeadline: string;
  checkedInAt?: string;
  status: 'pending_checkin' | 'checked_in' | 'auto_cancelled' | 'completed';
}

export interface AutomationReminder {
  id: string;
  bookTitle: string;
  userName: string;
  userEmail: string;
  dueDate: string;
  daysLeft: number;
  type: 'due_soon' | 'overdue';
  calculatedFine: number;
  channel: 'email_and_push';
  dispatchedAt: string;
}

export interface SandboxPaymentReceipt {
  receiptNumber: string;
  transactionId: string;
  gateway: 'Stripe Test Mode' | 'PayHere Sandbox';
  memberName: string;
  memberId: string;
  amount: number;
  currency: string;
  cardLast4: string;
  paidAt: string;
  reason: string;
  status: 'PAID';
}

// Server-side in-memory store for study room QR check-ins & automation logs
const initialNow = Date.now();
export const studyRoomStore: StudyRoomReservationRecord[] = [
  {
    id: 'SR-101',
    roomCode: 'SLM-ROOM-3B',
    roomName: 'Collaborative Pod 3B (4-Seat)',
    zone: 'Collaborative Hub (Floor 1)',
    memberName: 'Alex Morgan',
    memberId: 'LIB-STU-2024-8841',
    bookedAt: new Date(initialNow - 4 * 60000).toISOString(),
    checkInDeadline: new Date(initialNow + 11 * 60000).toISOString(),
    status: 'pending_checkin',
  },
  {
    id: 'SR-102',
    roomCode: 'SLM-ROOM-1A',
    roomName: 'Quiet Study Carrel 1A',
    zone: 'Quiet Study Zone (Floor 2)',
    memberName: 'Suwathi Esoft',
    memberId: 'LIB-STU-2026-1190',
    bookedAt: new Date(initialNow - 20 * 60000).toISOString(),
    checkInDeadline: new Date(initialNow - 5 * 60000).toISOString(),
    status: 'pending_checkin',
  },
];

export const paymentReceiptsStore: SandboxPaymentReceipt[] = [];
export let lastAutomationRun: {
  checkedAt: string;
  reminders: AutomationReminder[];
  autoCancelledRooms: string[];
} = {
  checkedAt: new Date().toISOString(),
  reminders: [],
  autoCancelledRooms: [],
};

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key.length < 10) {
    return null;
  }
  return new GoogleGenAI({ apiKey: key });
}

function safeExtractJson<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

export async function runAiSemanticSearch(
  query: string,
  catalog: CatalogSummaryItem[]
): Promise<{
  mode: 'gemini' | 'local-semantic';
  results: { bookId: string; score: number; reason: string }[];
}> {
  const ai = getGeminiClient();
  const compactCatalog = catalog.slice(0, 30).map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    category: b.category,
    tags: (b.tags || []).slice(0, 5),
    difficulty: b.difficulty || 'Intermediate',
    pages: b.pages || 300,
    rating: b.rating || 4.5,
  }));

  if (ai) {
    try {
      const prompt = `You are a university library semantic search engine.
User query: "${query}"
Catalog JSON: ${JSON.stringify(compactCatalog)}
Return ONLY valid JSON array of the top 5 matching books sorted by relevance:
[{"bookId":"...","score":95,"reason":"Short 1-sentence reason why it matches"}]`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const text = response.text || '[]';
      const parsed = safeExtractJson<{ bookId: string; score: number; reason: string }[]>(
        text,
        []
      );
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { mode: 'gemini', results: parsed };
      }
    } catch (err) {
      console.warn('Gemini semantic search fallback triggered:', err);
    }
  }

  // Deterministic semantic fallback
  const lower = query.toLowerCase();
  const words = lower.split(/\s+/).filter((w) => w.length > 2);
  const scored = catalog
    .map((book) => {
      let score = 52;
      const reasons: string[] = [];
      const cat = (book.category || '').toLowerCase();
      if (lower.includes(cat) || cat.includes(lower)) {
        score += 28;
        reasons.push(`Direct subject alignment in ${book.category}`);
      }
      (book.tags || []).forEach((tag) => {
        if (lower.includes(tag.toLowerCase())) {
          score += 16;
          reasons.push(`Matches topic #${tag}`);
        }
      });
      words.forEach((w) => {
        if ((book.title || '').toLowerCase().includes(w)) {
          score += 14;
          reasons.push(`Title match "${w}"`);
        }
        if ((book.description || '').toLowerCase().includes(w)) {
          score += 8;
        }
      });
      if (lower.includes('beginner') && book.difficulty === 'Beginner') {
        score += 20;
        reasons.push('Beginner-friendly pacing');
      } else if ((lower.includes('deep') || lower.includes('advanced')) && book.difficulty === 'Advanced') {
        score += 20;
        reasons.push('Advanced architectural depth');
      }
      if (lower.includes('short') && (book.pages || 999) < 360) {
        score += 18;
        reasons.push(`Concise length (${book.pages} pages)`);
      }
      return {
        bookId: book.id,
        score: Math.min(99, score),
        reason:
          reasons.slice(0, 2).join(' • ') ||
          `Strong topical relevance (${book.rating || 4.8}★ rated)`,
      };
    })
    .filter((r) => r.score > 58)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return { mode: 'local-semantic', results: scored };
}

export async function runAiReaderAssist(params: {
  bookTitle: string;
  chapterTitle: string;
  content: string;
  mode: 'summarize' | 'explain' | 'quiz' | 'flashcards';
}) {
  const { bookTitle, chapterTitle, content, mode } = params;
  const ai = getGeminiClient();
  const excerpt = (content || '').slice(0, 4500);

  if (ai) {
    try {
      let prompt = '';
      if (mode === 'summarize') {
        prompt = `Summarize "${chapterTitle}" from "${bookTitle}" for a university student.
Return ONLY valid JSON: {"summary":"2-3 sentence summary","takeaways":["bullet 1","bullet 2","bullet 3","bullet 4"]}
Text:\n${excerpt}`;
      } else if (mode === 'explain') {
        prompt = `Explain "${chapterTitle}" from "${bookTitle}" in simple intuitive terms with one practical real-world analogy.
Return ONLY valid JSON: {"explanation":"clear 2-paragraph explanation","analogy":"one concrete analogy"}
Text:\n${excerpt}`;
      } else if (mode === 'quiz') {
        prompt = `Generate 5 multiple-choice exam review questions based on "${chapterTitle}" from "${bookTitle}".
Return ONLY valid JSON: {"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}
Text:\n${excerpt}`;
      } else {
        prompt = `Generate 5 concise study flashcards from "${chapterTitle}" in "${bookTitle}".
Return ONLY valid JSON: {"flashcards":[{"front":"Concept or Question","back":"Clear concise answer"}]}
Text:\n${excerpt}`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const parsed = safeExtractJson<Record<string, any> | null>(response.text || '', null);
      if (parsed) {
        return { mode: 'gemini', assistType: mode, data: parsed };
      }
    } catch (err) {
      console.warn('Gemini reader assist fallback triggered:', err);
    }
  }

  // Real extractive NLP summarization when GEMINI_API_KEY is not configured
  const STOP_WORDS = new Set([
    'the','and','for','that','this','with','are','from','your','have','will','been','were','they',
    'their','them','into','about','more','than','then','when','what','which','while','where','also',
    'just','over','only','some','such','most','very','each','many','much','both','does','must','even',
    'other','could','would','should','there','these','those','because','through','between','before','after',
  ]);

  const rawWords = (excerpt.toLowerCase().match(/[a-z]{3,}/g) || []).filter((w) => !STOP_WORDS.has(w));
  const freq: Record<string, number> = {};
  for (const w of rawWords) freq[w] = (freq[w] || 0) + 1;
  const keywords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word);

  const sentences = excerpt
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 22);

  if (mode === 'summarize') {
    const scored = sentences.map((text, idx) => {
      const tokens = (text.toLowerCase().match(/[a-z]{3,}/g) || []).filter((w) => !STOP_WORDS.has(w));
      const score =
        tokens.reduce((sum, w) => sum + (freq[w] || 0), 0) / Math.max(4, tokens.length) +
        (idx === 0 ? 0.6 : 0);
      return { text, idx, score };
    });

    const topSentences = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(3, Math.max(1, scored.length)))
      .sort((a, b) => a.idx - b.idx)
      .map((s) => s.text);

    const summaryText =
      topSentences.join(' ') ||
      `${chapterTitle} introduces foundational principles and design trade-offs covered in ${bookTitle}.`;

    const originalWords = excerpt.split(/\s+/).filter(Boolean).length;
    const summaryWords = summaryText.split(/\s+/).filter(Boolean).length;
    const compressionPercent =
      originalWords > summaryWords
        ? Math.round(((originalWords - summaryWords) / originalWords) * 100)
        : 0;

    return {
      mode: 'local-nlp-summary',
      assistType: mode,
      data: {
        summary: summaryText,
        takeaways:
          scored.slice(0, 4).map((s) => s.text).length > 0
            ? scored
                .sort((a, b) => b.score - a.score)
                .slice(0, 4)
                .sort((a, b) => a.idx - b.idx)
                .map((s) => s.text)
            : [
                `Core concepts introduced in ${chapterTitle}`,
                'Practical trade-offs between reliability, clarity, and performance',
                'Key terminology useful for midterm & viva preparation',
              ],
        keywords,
        stats: {
          originalWords,
          summaryWords,
          compressionPercent,
          readTimeSec: Math.max(10, Math.round((summaryWords / 3.2))),
        },
      },
    };
  }

  if (mode === 'explain') {
    return {
      mode: 'local-study-engine',
      assistType: mode,
      data: {
        explanation: `In simple terms, "${chapterTitle}" breaks down how complex ideas in ${bookTitle} work step by step without getting lost in jargon. Focus on the main building blocks first, then trace how each decision impacts long-term maintainability and accuracy.`,
        analogy: `Think of it like organizing a university library: clear shelf labels and reliable check-in rules let thousands of students find what they need quickly even as the collection grows.`,
      },
    };
  }

  if (mode === 'quiz') {
    return {
      mode: 'local-study-engine',
      assistType: mode,
      data: {
        questions: [
          {
            question: `What is the primary focus of "${chapterTitle}" in ${bookTitle}?`,
            options: [
              'Core principles, structure, and practical trade-offs',
              'Unrelated historical trivia',
              'Hardware manufacturing tolerances only',
              'Marketing budget allocation',
            ],
            correctIndex: 0,
            explanation: `${chapterTitle} centers on core principles and architectural trade-offs.`,
          },
          {
            question: 'Which approach improves long-term maintainability and clarity?',
            options: [
              'Tightly coupling every module together',
              'Using clean abstractions and clear separation of concerns',
              'Skipping documentation and tests',
              'Hardcoding temporary workarounds',
            ],
            correctIndex: 1,
            explanation: 'Clean abstractions and modular boundaries make systems easier to reason about.',
          },
          {
            question: 'Why do modern systems evaluate trade-offs before implementation?',
            options: [
              'To pick the heaviest possible framework',
              'To align reliability, scalability, and usability with requirements',
              'To avoid testing edge cases',
              'To eliminate user feedback',
            ],
            correctIndex: 1,
            explanation: 'Understanding requirements ensures balanced reliability and scalability.',
          },
          {
            question: 'What is the recommended way to retain concepts from this chapter?',
            options: [
              'Memorize page numbers only',
              'Practice active recall with summaries and self-testing',
              'Skip chapter examples',
              'Read without taking notes',
            ],
            correctIndex: 1,
            explanation: 'Active recall and structured summaries significantly boost comprehension.',
          },
          {
            question: `When applying ideas from "${chapterTitle}" in a project, what comes first?`,
            options: [
              'Clarifying the core problem and constraints',
              'Adding unnecessary complexity early',
              'Ignoring error handling',
              'Disabling validation checks',
            ],
            correctIndex: 0,
            explanation: 'Defining the problem and constraints guides every technical choice.',
          },
        ],
      },
    };
  }

  return {
    mode: 'local-study-engine',
    assistType: mode,
    data: {
      flashcards: [
        {
          front: `Core Theme of ${chapterTitle}`,
          back: sentences[0] || `Foundational concepts and frameworks taught in ${bookTitle}.`,
        },
        {
          front: 'Why Clear Abstractions Matter',
          back: 'They hide lower-level complexity and let teams evolve components independently.',
        },
        {
          front: 'Key Engineering Trade-off',
          back: 'Balancing immediate simplicity against long-term scalability and reliability.',
        },
        {
          front: 'Verification Best Practice',
          back: 'Test edge cases, handle failures gracefully, and validate inputs early.',
        },
        {
          front: 'Viva Quick Takeaway',
          back: `Connect ${chapterTitle} concepts directly to real system design decisions.`,
        },
      ],
    },
  };
}

export async function lookupBookByIsbn(rawIsbn: string) {
  const cleanIsbn = rawIsbn.replace(/[^0-9Xx]/g, '');
  if (!cleanIsbn || cleanIsbn.length < 10) {
    throw new Error('Please provide a valid 10 or 13 digit ISBN.');
  }

  // 1. Try OpenLibrary API
  try {
    const olRes = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${cleanIsbn}&jscmd=data&format=json`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (olRes.ok) {
      const olJson = (await olRes.json()) as Record<string, any>;
      const entry = olJson[`ISBN:${cleanIsbn}`];
      // Require author metadata; OpenLibrary occasionally holds junk records without authors
      if (entry && Array.isArray(entry.authors) && entry.authors.length > 0) {
        const yearMatch = String(entry.publish_date || '').match(/\d{4}/);
        return {
          isbn: cleanIsbn,
          title: entry.title || 'Untitled Book',
          author:
            entry.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
          publisher:
            entry.publishers?.map((p: any) => p.name).join(', ') || 'Library Press',
          publishYear: yearMatch ? parseInt(yearMatch[0], 10) : 2023,
          pages: entry.number_of_pages || 320,
          category: entry.subjects?.[0]?.name || 'Academic',
          description:
            typeof entry.notes === 'string'
              ? entry.notes
              : entry.subtitle || `Cataloged via OpenLibrary ISBN ${cleanIsbn}.`,
          coverUrl:
            entry.cover?.large ||
            entry.cover?.medium ||
            'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
          source: 'openlibrary',
        };
      }
    }
  } catch (err) {
    console.warn('OpenLibrary lookup error:', err);
  }

  // 2. Fallback to Google Books API
  try {
    const gbRes = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${cleanIsbn}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (gbRes.ok) {
      const gbJson = (await gbRes.json()) as { items?: any[] };
      const info = gbJson.items?.[0]?.volumeInfo;
      if (info) {
        const yearMatch = String(info.publishedDate || '').match(/\d{4}/);
        return {
          isbn: cleanIsbn,
          title: info.title || 'Untitled Book',
          author: (info.authors || []).join(', ') || 'Unknown Author',
          publisher: info.publisher || 'Library Press',
          publishYear: yearMatch ? parseInt(yearMatch[0], 10) : 2023,
          pages: info.pageCount || 320,
          category: info.categories?.[0] || 'Academic',
          description:
            info.description || `Cataloged via Google Books ISBN ${cleanIsbn}.`,
          coverUrl:
            info.imageLinks?.thumbnail?.replace('http://', 'https://') ||
            'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
          source: 'googlebooks',
        };
      }
    }
  } catch (err) {
    console.warn('Google Books lookup error:', err);
  }

  return null;
}

export function runAutomationSweep(
  borrowList: {
    id: string;
    bookTitle: string;
    userName: string;
    userEmail: string;
    dueDate: string;
    status: string;
  }[] = []
) {
  const now = Date.now();
  const reminders: AutomationReminder[] = [];

  for (const rec of borrowList) {
    if (rec.status === 'returned') continue;
    const dueMs = new Date(rec.dueDate).getTime();
    const diffDays = Math.ceil((dueMs - now) / 86400000);

    if (diffDays < 0) {
      const daysOverdue = Math.abs(diffDays);
      reminders.push({
        id: `REM-${rec.id}`,
        bookTitle: rec.bookTitle,
        userName: rec.userName,
        userEmail: rec.userEmail,
        dueDate: rec.dueDate,
        daysLeft: diffDays,
        type: 'overdue',
        calculatedFine: Number((daysOverdue * 0.5).toFixed(2)),
        channel: 'email_and_push',
        dispatchedAt: new Date().toISOString(),
      });
    } else if (diffDays <= 2) {
      reminders.push({
        id: `REM-${rec.id}`,
        bookTitle: rec.bookTitle,
        userName: rec.userName,
        userEmail: rec.userEmail,
        dueDate: rec.dueDate,
        daysLeft: diffDays,
        type: 'due_soon',
        calculatedFine: 0,
        channel: 'email_and_push',
        dispatchedAt: new Date().toISOString(),
      });
    }
  }

  // Auto-cancel study rooms past their 15-minute QR check-in window
  const autoCancelledRooms: string[] = [];
  for (const room of studyRoomStore) {
    if (
      room.status === 'pending_checkin' &&
      now > new Date(room.checkInDeadline).getTime()
    ) {
      room.status = 'auto_cancelled';
      autoCancelledRooms.push(room.id);
    }
  }

  lastAutomationRun = {
    checkedAt: new Date().toISOString(),
    reminders,
    autoCancelledRooms,
  };

  return lastAutomationRun;
}
