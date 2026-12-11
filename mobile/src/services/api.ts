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
