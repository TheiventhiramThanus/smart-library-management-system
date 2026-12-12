import fs from 'fs';
import os from 'os';
import path from 'path';
import PDFDocument from 'pdfkit';

export interface PaginatedBookPage {
  pageNumber: number;
  title: string;
  text: string;
}

const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const cacheDir = isServerless
  ? path.join(os.tmpdir(), 'smartlib-book-cache')
  : path.join(process.cwd(), 'uploads', 'book-cache');

function ensureCacheDir() {
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
}

function cleanGutenbergText(raw: string): string {
  let text = raw.replace(/\r\n/g, '\n');
  const startMatch = text.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  if (startMatch && startMatch.index !== undefined) {
    text = text.slice(startMatch.index + startMatch[0].length);
  }
  const endMatch = text.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i);
  if (endMatch && endMatch.index !== undefined) {
    text = text.slice(0, endMatch.index);
  }
  return text.trim();
}

function paginateText(fullText: string, bookTitle: string, wordsPerPage = 260, maxPages = 120): PaginatedBookPage[] {
  const paragraphs = fullText
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0);

  const pages: PaginatedBookPage[] = [];
  let currentParas: string[] = [];
  let currentWords = 0;

  for (const para of paragraphs) {
    const wCount = para.split(/\s+/).length;
    if (currentWords > 0 && currentWords + wCount > wordsPerPage) {
      pages.push({
        pageNumber: pages.length + 1,
        title: `${bookTitle} — Page ${pages.length + 1}`,
        text: currentParas.join('\n\n'),
      });
      if (pages.length >= maxPages) break;
      currentParas = [para];
      currentWords = wCount;
    } else {
      currentParas.push(para);
      currentWords += wCount;
    }
  }

  if (currentParas.length > 0 && pages.length < maxPages) {
    pages.push({
      pageNumber: pages.length + 1,
      title: `${bookTitle} — Page ${pages.length + 1}`,
      text: currentParas.join('\n\n'),
    });
  }

  return pages;
}

export async function getFullBookPages(book: {
  id: string;
  title: string;
  author: string;
  description?: string | null;
  digitalFileUrl?: string | null;
  chapters?: any[];
}): Promise<{
  pages: PaginatedBookPage[];
  source: 'gutenberg-full' | 'chapters' | 'pdf-with-notes';
  isNativePdf: boolean;
}> {
  ensureCacheDir();
  const url = (book.digitalFileUrl || '').trim();
  const isNativePdf = url.toLowerCase().endsWith('.pdf');

  // 1. Fetch & cache full text for .txt books (Project Gutenberg)
  if (url.toLowerCase().endsWith('.txt') && url.startsWith('http')) {
    const cacheFile = path.join(cacheDir, `${book.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`);
    let rawText = '';
    try {
      if (fs.existsSync(cacheFile)) {
        rawText = fs.readFileSync(cacheFile, 'utf8');
      } else {
        const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (res.ok) {
          rawText = await res.text();
          fs.writeFileSync(cacheFile, rawText, 'utf8');
        }
      }
      if (rawText.length > 500) {
        const cleaned = cleanGutenbergText(rawText);
        const pages = paginateText(cleaned, book.title, 260, 120);
        if (pages.length > 0) {
          return { pages, source: 'gutenberg-full', isNativePdf: false };
        }
      }
    } catch (err) {
      console.warn(`Could not fetch full text for ${book.id}:`, err);
    }
  }

  // 2. Companion multi-page readable text for PDF or chapter books
  const chapterList = Array.isArray(book.chapters) ? book.chapters : [];
  const builtPages: PaginatedBookPage[] = [];

  if (chapterList.length > 0) {
    chapterList.forEach((ch, idx) => {
      builtPages.push({
        pageNumber: idx + 1,
        title: ch.title || `Chapter ${idx + 1}`,
        text: ch.content || book.description || '',
      });
    });
  }

  if (builtPages.length < 5) {
    const baseDesc = book.description || `${book.title} by ${book.author}.`;
    const companionTopics = [
      {
        title: 'Overview & Core Concepts',
        text: `${baseDesc}\n\nThis complete digital edition of "${book.title}" by ${book.author} supports page-by-page flip reading, animated Voice Narration, and full PDF download.`,
      },
      {
        title: 'Key Principles & Methodology',
        text: `Mastering "${book.title}" starts with understanding its foundational building blocks. Break complex concepts into clear mental models, trace worked examples step by step, and review each section after flipping pages.`,
      },
      {
        title: 'Practical Applications & Examples',
        text: `Applying ideas from "${book.title}" in real academic and engineering projects turns passive reading into deep mastery. Use the AI Study Assistant to generate 5 interactive multiple-choice questions and flashcards from any page.`,
      },
      {
        title: 'Study Review & Exam Preparation',
        text: `Listen to each page aloud using the animated Voice controls, bookmark key passages, or download the complete PDF copy for offline reference on your laptop or mobile device.`,
      },
    ];
    for (const item of companionTopics) {
      builtPages.push({
        pageNumber: builtPages.length + 1,
        title: item.title,
        text: item.text,
      });
    }
  }

  return {
    pages: builtPages,
    source: isNativePdf ? 'pdf-with-notes' : 'chapters',
    isNativePdf,
  };
}

export async function generateBookPdfBuffer(book: {
  id: string;
  title: string;
  author: string;
  isbn?: string | null;
  category?: string | null;
  publisher?: string | null;
  publishYear?: number | null;
  description?: string | null;
  digitalFileUrl?: string | null;
  chapters?: any[];
}): Promise<{ buffer: Buffer; filename: string }> {
  const safeFile =
    book.title
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 60) || book.id;
  const filename = `${safeFile}.pdf`;

  const url = (book.digitalFileUrl || '').trim();

  // If the book already has a real remote .pdf, fetch and serve it directly
  if (url.toLowerCase().endsWith('.pdf') && url.startsWith('http')) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const arr = await res.arrayBuffer();
        return { buffer: Buffer.from(arr), filename };
      }
    } catch (err) {
      console.warn(`Remote PDF fetch failed for ${book.id}, generating PDF via pdfkit:`, err);
    }
  }

  // Generate formatted multi-page PDF via pdfkit
  const { pages } = await getFullBookPages(book);
  const limitedPages = pages.slice(0, 60);

  return new Promise<{ buffer: Buffer; filename: string }>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 54 });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve({ buffer: Buffer.concat(chunks), filename }));
    doc.on('error', reject);

    // Cover Page
    doc.fontSize(11).fillColor('#555555').text('SMART LIBRARY MANAGEMENT SYSTEM — DIGITAL EDITION', {
      align: 'center',
    });
    doc.moveDown(4);
    doc.fontSize(24).fillColor('#000000').text(book.title, { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(14).fillColor('#333333').text(`by ${book.author}`, { align: 'center' });
    doc.moveDown(2);
    doc
      .fontSize(11)
      .fillColor('#555555')
      .text(
        `Category: ${book.category || 'Academic'}   |   ISBN: ${book.isbn || 'N/A'}   |   Year: ${book.publishYear ?? ''}`,
        { align: 'center' }
      );
    doc.moveDown(2);
    if (book.description) {
      doc.fontSize(11).fillColor('#222222').text(book.description, { align: 'justify', lineGap: 4 });
    }

    // Content Pages
    for (const p of limitedPages) {
      doc.addPage();
      doc.fontSize(10).fillColor('#666666').text(`${book.title}  •  Page ${p.pageNumber}`, {
        align: 'right',
      });
      doc.moveDown(0.8);
      doc.fontSize(13).fillColor('#000000').text(p.title);
      doc.moveDown(0.6);
      doc.fontSize(11).fillColor('#111111').text(p.text, {
        align: 'justify',
        lineGap: 4,
      });
    }

    doc.end();
  });
}
