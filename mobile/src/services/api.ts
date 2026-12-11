import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Book, BorrowRecord } from '../types';

const API_URL_STORAGE_KEY = 'smart_library_mobile_api_url';

export const DEFAULT_API_URL =
  Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.136:3000';

let cachedApiUrl = DEFAULT_API_URL;

export async function getApiBaseUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(API_URL_STORAGE_KEY);
    if (saved) {
      cachedApiUrl = saved.replace(/\/$/, '');
    }
  } catch {
    // ignore storage read failure
  }
  return cachedApiUrl;
}

export async function setApiBaseUrl(url: string): Promise<string> {
  const normalized = url.trim().replace(/\/$/, '') || DEFAULT_API_URL;
  cachedApiUrl = normalized;
  await AsyncStorage.setItem(API_URL_STORAGE_KEY, normalized);
  return normalized;
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkServerHealth(overrideUrl?: string): Promise<{
  reachable: boolean;
  databaseConnected: boolean;
  url: string;
}> {
  const baseUrl = (overrideUrl || (await getApiBaseUrl())).replace(/\/$/, '');
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/health`, {}, 3500);
    if (!res.ok) {
      return { reachable: false, databaseConnected: false, url: baseUrl };
    }
    let dbOk = false;
    try {
      const booksCheck = await fetchWithTimeout(`${baseUrl}/api/books`, {}, 3500);
      dbOk = booksCheck.ok;
    } catch {
      dbOk = false;
    }
    return { reachable: true, databaseConnected: dbOk, url: baseUrl };
  } catch {
    return { reachable: false, databaseConnected: false, url: baseUrl };
  }
}

export async function fetchBooksFromApi(): Promise<Book[] | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/books`);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

export async function createBookApi(book: Book): Promise<Book | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(book),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function updateBookApi(id: string, updates: Partial<Book>): Promise<Book | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/books/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function deleteBookApi(id: string): Promise<boolean> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/books/${id}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchBorrowRecordsFromApi(): Promise<BorrowRecord[] | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/borrow-records`);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export async function createBorrowRecordApi(record: Partial<BorrowRecord>): Promise<BorrowRecord | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/borrow-records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function updateBorrowRecordApi(
  id: string,
  updates: Partial<BorrowRecord>
): Promise<BorrowRecord | null> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/borrow-records/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// --- Smart Features APIs (with offline/direct fallback) ---

export interface FetchedIsbnBook {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishYear: number;
  pages: number;
  category: string;
  description: string;
  coverUrl: string;
  source: string;
}

export async function lookupIsbnApi(rawIsbn: string): Promise<FetchedIsbnBook | null> {
  const cleanIsbn = rawIsbn.replace(/[^0-9Xx]/g, '');
  if (cleanIsbn.length < 10) return null;

  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/isbn/${cleanIsbn}`, {}, 5500);
    if (res.ok) return await res.json();
  } catch {
    // Fall back directly to OpenLibrary if local server isn't reachable
  }

  try {
    const olRes = await fetchWithTimeout(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${cleanIsbn}&jscmd=data&format=json`,
      {},
      5500
    );
    if (olRes.ok) {
      const json = await olRes.json();
      const entry = json[`ISBN:${cleanIsbn}`];
      if (entry) {
        const yearMatch = String(entry.publish_date || '').match(/\d{4}/);
        return {
          isbn: cleanIsbn,
          title: entry.title || 'Untitled Book',
          author: entry.authors?.map((a: any) => a.name).join(', ') || 'Unknown Author',
          publisher: entry.publishers?.map((p: any) => p.name).join(', ') || 'Library Press',
          publishYear: yearMatch ? parseInt(yearMatch[0], 10) : 2023,
          pages: entry.number_of_pages || 320,
          category: entry.subjects?.[0]?.name || 'Academic',
          description: entry.subtitle || `Fetched via OpenLibrary ISBN ${cleanIsbn}.`,
          coverUrl:
            entry.cover?.large ||
            entry.cover?.medium ||
            'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
          source: 'openlibrary-direct',
        };
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export async function aiReaderAssistApi(params: {
  bookTitle: string;
  chapterTitle: string;
  content: string;
  mode: 'summarize' | 'explain' | 'quiz' | 'flashcards';
}): Promise<{ mode: string; data: any }> {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/api/ai/reader-assist`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      },
      7500
    );
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // offline study fallback below
  }

  if (params.mode === 'summarize') {
    return {
      mode: 'offline-study-engine',
      data: {
        summary: `${params.chapterTitle} in "${params.bookTitle}" covers foundational architecture and practical engineering trade-offs.`,
        takeaways: [
          `Core concepts introduced in ${params.chapterTitle}`,
          'Focus on reliability, clarity, and modular boundaries',
          'Apply key lessons to real-world academic projects',
        ],
      },
    };
  }
  if (params.mode === 'explain') {
    return {
      mode: 'offline-study-engine',
      data: {
        explanation: `"${params.chapterTitle}" explains how complex ideas fit together step by step so you can reason clearly about trade-offs.`,
        analogy:
          'Like a well-indexed library floor map: clear labels save time even as the collection grows.',
      },
    };
  }
  if (params.mode === 'quiz') {
    return {
      mode: 'offline-study-engine',
      data: {
        questions: [
          {
            question: `What is the main focus of ${params.chapterTitle}?`,
            options: [
              'Core design principles & trade-offs',
              'Random trivia',
              'Unrelated UI colors',
              'None of the above',
            ],
            correctIndex: 0,
            explanation: 'It focuses on core principles and structured reasoning.',
          },
          {
            question: 'Which habit improves exam & viva retention?',
            options: ['Passive skimming', 'Active recall with quizzes & flashcards', 'Skipping chapters', 'Ignoring notes'],
            correctIndex: 1,
            explanation: 'Active recall strengthens long-term memory.',
          },
        ],
      },
    };
  }
  return {
    mode: 'offline-study-engine',
    data: {
      flashcards: [
        { front: `Core Theme: ${params.chapterTitle}`, back: params.content.slice(0, 140) || 'Foundational principles.' },
        { front: 'Key Engineering Trade-off', back: 'Simplicity vs scalability & long-term maintainability.' },
      ],
    },
  };
}

export async function aiSemanticSearchApi(query: string, books: Book[]) {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/api/ai/search`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, books }),
      },
      7500
    );
    if (res.ok) return await res.json();
  } catch {
    // ignore
  }
  return null;
}

export async function checkInStudyRoomApi(qrCode: string) {
  const baseUrl = await getApiBaseUrl();
  const res = await fetchWithTimeout(`${baseUrl}/api/study-rooms/checkin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ qrCode }),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

export async function bookStudyRoomApi(memberName: string, memberId: string) {
  const baseUrl = await getApiBaseUrl();
  const res = await fetchWithTimeout(`${baseUrl}/api/study-rooms/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      roomCode: 'SLM-ROOM-3B',
      roomName: 'Collaborative Pod 3B (4-Seat)',
      zone: 'Collaborative Hub (Floor 1)',
      memberName,
      memberId,
    }),
  });
  return res.ok ? await res.json() : null;
}

export async function paySandboxFineApi(payload: {
  gateway: 'Stripe Test Mode' | 'PayHere Sandbox';
  memberName: string;
  memberId: string;
  amount: number;
  cardNumber: string;
  reason: string;
}) {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/fines/pay-sandbox`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback receipt if offline
  }
  return {
    receiptNumber: `RCP-${Math.floor(100000 + Math.random() * 900000)}`,
    transactionId: `TXN-OFFLINE-${Date.now().toString().slice(-6)}`,
    gateway: payload.gateway,
    memberName: payload.memberName,
    memberId: payload.memberId,
    amount: payload.amount,
    currency: 'USD',
    cardLast4: payload.cardNumber.replace(/\D/g, '').slice(-4) || '4242',
    paidAt: new Date().toISOString(),
    reason: payload.reason,
    status: 'PAID',
  };
}

export async function runAutomationChecksApi(borrowRecords: BorrowRecord[]) {
  const baseUrl = await getApiBaseUrl();
  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/automation/run-checks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ borrowRecords }),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback
  }
  return null;
}
