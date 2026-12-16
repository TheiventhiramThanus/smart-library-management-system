import { config } from "dotenv";
config({ path: '.env', override: true }); // Load and override system environment variables

import express from "express";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { db } from "./src/db/index";
import { books, authors, categories, digitalResources, reviews, borrowRecords, userLibrary, users } from "./src/db/schema";
import { eq, desc } from "drizzle-orm";
import { seedDatabase } from "./src/db/seed";
import {
  lastAutomationRun,
  lookupBookByIsbn,
  paymentReceiptsStore,
  runAiReaderAssist,
  runAiSemanticSearch,
  runAutomationSweep,
  studyRoomStore,
} from "./src/services/smartFeaturesServer";
import { generateBookPdfBuffer, getFullBookPages } from "./src/services/bookContentServer";
import { mlChatbot } from "./src/services/mlChatbotEngine";

function safeJsonParse<T>(val: any, fallback: T): T {
  if (typeof val !== 'string') return val ?? fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

const isServerlessRuntime = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

export function createApiApp() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));

  // Normalize Netlify Function prefix so /api/* routes always match
  app.use((req, _res, next) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '') || '/';
    }
    next();
  });

  // Real local storage for Admin-uploaded book files (PDF, EPUB, TXT, cover images)
  const uploadsDir = isServerlessRuntime
    ? path.join(os.tmpdir(), 'smartlib-uploads')
    : path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Allow mobile app (Expo Go / React Native / Expo Web) to reach Express APIs
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    next();
  });

  // --- API ROUTES ---

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "connected" });
  });

  // Seed endpoint
  app.post("/api/seed", async (req, res) => {
    try {
      await seedDatabase();
      res.json({ success: true, message: "Database seeded successfully" });
    } catch (err: any) {
      console.error("Seed error:", err);
      res.status(500).json({ error: err.message || "Failed to seed database" });
    }
  });

  // 1. Books API
  app.get("/api/books", async (req, res) => {
    try {
      const rows = await db.select({
        id: books.id,
        title: books.title,
        subtitle: books.subtitle,
        author: books.author,
        authorId: books.authorId,
        authorBio: books.authorBio,
        isbn: books.isbn,
        isbn13: books.isbn13,
        callNumber: books.callNumber,
        publisher: books.publisher,
        publishYear: books.publishYear,
        edition: books.edition,
        pages: books.pages,
        language: books.language,
        category: books.category,
        categoryId: books.categoryId,
        subcategory: books.subcategory,
        tags: books.tags,
        difficulty: books.difficulty,
        readingLevel: books.readingLevel,
        coverUrl: books.coverUrl,
        description: books.description,
        shortDescription: books.shortDescription,
        excerpt: books.excerpt,
        rating: books.rating,
        reviewCount: books.reviewCount,
        isAvailable: books.isAvailable,
        totalCopies: books.totalCopies,
        availableCopies: books.availableCopies,
        format: books.format,
        isFeatured: books.isFeatured,
        isTrending: books.isTrending,
        isNewArrival: books.isNewArrival,
        locationShelf: books.locationShelf,
        tableOfContents: books.tableOfContents,
        chapters: books.chapters,
        digitalFileUrl: books.digitalFileUrl,
        authorName: authors.name,
        authorAvatar: authors.avatar,
        categoryName: categories.name,
      })
      .from(books)
      .leftJoin(authors, eq(books.authorId, authors.id))
      .leftJoin(categories, eq(books.categoryId, categories.id));

      const parsedBooks = rows.map(b => ({
        ...b,
        author: b.author || b.authorName || 'Unknown Author',
        category: b.category || b.categoryName || 'General',
        tags: safeJsonParse(b.tags, []),
        tableOfContents: safeJsonParse(b.tableOfContents, []),
        chapters: safeJsonParse(b.chapters, []),
      }));

      res.json(parsedBooks);
    } catch (error) {
      console.error("Error fetching books:", error);
      res.status(500).json({ error: "Failed to fetch books" });
    }
  });

  app.get("/api/books/:id/full-pages", async (req, res) => {
    try {
      const rows = await db.select().from(books).where(eq(books.id, req.params.id));
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "Book not found" });
      }
      const b = rows[0];
      const result = await getFullBookPages({
        id: b.id,
        title: b.title,
        author: b.author || 'Unknown Author',
        description: b.description,
        digitalFileUrl: b.digitalFileUrl,
        chapters: safeJsonParse(b.chapters, []),
      });
      res.json({
        bookId: b.id,
        title: b.title,
        author: b.author,
        totalPages: result.pages.length,
        source: result.source,
        isNativePdf: result.isNativePdf,
        pdfDownloadUrl: `/api/books/${encodeURIComponent(b.id)}/download-pdf`,
        pages: result.pages,
      });
    } catch (error) {
      console.error("Full pages error:", error);
      res.status(500).json({ error: "Failed to load full book pages" });
    }
  });

  app.get("/api/books/:id/download-pdf", async (req, res) => {
    try {
      const rows = await db.select().from(books).where(eq(books.id, req.params.id));
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "Book not found" });
      }
      const b = rows[0];
      const { buffer, filename } = await generateBookPdfBuffer({
        id: b.id,
        title: b.title,
        author: b.author || 'Unknown Author',
        isbn: b.isbn,
        category: b.category,
        publisher: b.publisher,
        publishYear: b.publishYear,
        description: b.description,
        digitalFileUrl: b.digitalFileUrl,
        chapters: safeJsonParse(b.chapters, []),
      });
      const inline = req.query.inline === '1';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${inline ? 'inline' : 'attachment'}; filename="${filename}"`
      );
      res.send(buffer);
    } catch (error) {
      console.error("PDF download error:", error);
      res.status(500).json({ error: "Failed to generate PDF download" });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const rows = await db.select().from(books).where(eq(books.id, req.params.id));
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "Book not found" });
      }
      const b = rows[0];
      res.json({
        ...b,
        tags: safeJsonParse(b.tags, []),
        tableOfContents: safeJsonParse(b.tableOfContents, []),
        chapters: safeJsonParse(b.chapters, []),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch book" });
    }
  });

  app.post("/api/books", async (req, res) => {
    try {
      const payload = { ...req.body };
      if (Array.isArray(payload.tags)) payload.tags = JSON.stringify(payload.tags);
      if (Array.isArray(payload.tableOfContents)) payload.tableOfContents = JSON.stringify(payload.tableOfContents);
      if (Array.isArray(payload.chapters)) payload.chapters = JSON.stringify(payload.chapters);

      const inserted = await db.insert(books).values(payload).returning();
      const b = inserted[0];
      res.json({
        ...b,
        tags: safeJsonParse(b.tags, []),
        tableOfContents: safeJsonParse(b.tableOfContents, []),
        chapters: safeJsonParse(b.chapters, []),
      });
    } catch (error) {
      console.error("Failed to create book:", error);
      res.status(500).json({ error: "Failed to create book" });
    }
  });

  app.put("/api/books/:id", async (req, res) => {
    try {
      const payload = { ...req.body };
      delete payload.id;
      delete payload.authorName;
      delete payload.categoryName;
      delete payload.authorAvatar;
      if (Array.isArray(payload.tags)) payload.tags = JSON.stringify(payload.tags);
      if (Array.isArray(payload.tableOfContents)) payload.tableOfContents = JSON.stringify(payload.tableOfContents);
      if (Array.isArray(payload.chapters)) payload.chapters = JSON.stringify(payload.chapters);

      const updated = await db.update(books).set(payload).where(eq(books.id, req.params.id)).returning();
      if (!updated || updated.length === 0) {
        return res.status(404).json({ error: "Book not found" });
      }
      const b = updated[0];
      res.json({
        ...b,
        tags: safeJsonParse(b.tags, []),
        tableOfContents: safeJsonParse(b.tableOfContents, []),
        chapters: safeJsonParse(b.chapters, []),
      });
    } catch (error) {
      console.error("Failed to update book:", error);
      res.status(500).json({ error: "Failed to update book" });
    }
  });

  app.delete("/api/books/:id", async (req, res) => {
    try {
      await db.delete(books).where(eq(books.id, req.params.id));
      res.json({ success: true, message: "Book deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete book" });
    }
  });

  // 2. Authors API
  app.get("/api/authors", async (req, res) => {
    try {
      const rows = await db.select().from(authors);
      const parsed = rows.map(a => ({
        id: a.authorId || `author-${a.id}`,
        dbId: a.id,
        name: a.name,
        role: a.role || 'Author & Academic',
        bio: a.bio,
        avatar: a.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
        coverImage: a.coverImage,
        nationality: a.nationality,
        country: a.country || a.nationality,
        affiliation: a.affiliation,
        genres: safeJsonParse(a.genres, []),
        categories: safeJsonParse(a.categories, []),
        notableWorks: safeJsonParse(a.notableWorks, []),
        awards: safeJsonParse(a.awards, []),
        rating: a.rating ?? 4.8,
        followersCount: a.followersCount ?? 1200,
        totalBooks: a.totalBooks ?? 1,
        totalReads: a.totalReads ?? 4500,
        popularityScore: a.popularityScore ?? 85,
        mostPopularBook: a.mostPopularBook,
        isActive: a.isActive ?? true,
        email: a.email,
        quote: a.quote,
        website: a.website,
        born: a.born,
      }));
      res.json(parsed);
    } catch (error) {
      console.error("Error fetching authors:", error);
      res.status(500).json({ error: "Failed to fetch authors" });
    }
  });

  app.post("/api/authors", async (req, res) => {
    try {
      const payload = { ...req.body };
      if (Array.isArray(payload.genres)) payload.genres = JSON.stringify(payload.genres);
      if (Array.isArray(payload.categories)) payload.categories = JSON.stringify(payload.categories);
      if (Array.isArray(payload.notableWorks)) payload.notableWorks = JSON.stringify(payload.notableWorks);
      if (Array.isArray(payload.awards)) payload.awards = JSON.stringify(payload.awards);
      const inserted = await db.insert(authors).values(payload).returning();
      res.json(inserted[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create author" });
    }
  });

  app.put("/api/authors/:id", async (req, res) => {
    try {
      const payload = { ...req.body };
      if (Array.isArray(payload.genres)) payload.genres = JSON.stringify(payload.genres);
      if (Array.isArray(payload.categories)) payload.categories = JSON.stringify(payload.categories);
      if (Array.isArray(payload.notableWorks)) payload.notableWorks = JSON.stringify(payload.notableWorks);
      if (Array.isArray(payload.awards)) payload.awards = JSON.stringify(payload.awards);
      const idNum = parseInt(req.params.id, 10);
      const updated = isNaN(idNum) 
        ? await db.update(authors).set(payload).where(eq(authors.authorId, req.params.id)).returning()
        : await db.update(authors).set(payload).where(eq(authors.id, idNum)).returning();
      res.json(updated[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update author" });
    }
  });

  app.delete("/api/authors/:id", async (req, res) => {
    try {
      const idNum = parseInt(req.params.id, 10);
      if (isNaN(idNum)) {
        await db.delete(authors).where(eq(authors.authorId, req.params.id));
      } else {
        await db.delete(authors).where(eq(authors.id, idNum));
      }
      res.json({ success: true, message: "Author deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete author" });
    }
  });

  // 3. Categories API
  app.get("/api/categories", async (req, res) => {
    try {
      const rows = await db.select().from(categories);
      const parsed = rows.map(c => ({
        id: c.slug || `cat-${c.id}`,
        dbId: c.id,
        name: c.name,
        iconName: c.iconName || 'BookOpen',
        coverImage: c.coverImage,
        shortDescription: c.shortDescription,
        description: c.description,
        bookCount: c.bookCount ?? 0,
        status: c.status || 'active',
        isActive: c.isActive ?? true,
        displayOrder: c.displayOrder ?? 1,
        subcategories: safeJsonParse(c.subcategories, []),
        featuredAuthors: safeJsonParse(c.featuredAuthors, []),
        topics: safeJsonParse(c.topics, []),
        relatedCategories: safeJsonParse(c.relatedCategories, []),
        activeLearners: c.activeLearners ?? 1000,
        avgRating: c.avgRating ?? 4.8,
        newThisMonth: c.newThisMonth ?? 0,
      }));
      res.json(parsed);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const payload = { ...req.body };
      if (Array.isArray(payload.subcategories)) payload.subcategories = JSON.stringify(payload.subcategories);
      if (Array.isArray(payload.featuredAuthors)) payload.featuredAuthors = JSON.stringify(payload.featuredAuthors);
      if (Array.isArray(payload.topics)) payload.topics = JSON.stringify(payload.topics);
      if (Array.isArray(payload.relatedCategories)) payload.relatedCategories = JSON.stringify(payload.relatedCategories);
      const inserted = await db.insert(categories).values(payload).returning();
      res.json(inserted[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  app.put("/api/categories/:id", async (req, res) => {
    try {
      const payload = { ...req.body };
      if (Array.isArray(payload.subcategories)) payload.subcategories = JSON.stringify(payload.subcategories);
      if (Array.isArray(payload.featuredAuthors)) payload.featuredAuthors = JSON.stringify(payload.featuredAuthors);
      if (Array.isArray(payload.topics)) payload.topics = JSON.stringify(payload.topics);
      if (Array.isArray(payload.relatedCategories)) payload.relatedCategories = JSON.stringify(payload.relatedCategories);
      const idNum = parseInt(req.params.id, 10);
      const updated = isNaN(idNum)
        ? await db.update(categories).set(payload).where(eq(categories.slug, req.params.id)).returning()
        : await db.update(categories).set(payload).where(eq(categories.id, idNum)).returning();
      res.json(updated[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    try {
      const idNum = parseInt(req.params.id, 10);
      if (isNaN(idNum)) {
        await db.delete(categories).where(eq(categories.slug, req.params.id));
      } else {
        await db.delete(categories).where(eq(categories.id, idNum));
      }
      res.json({ success: true, message: "Category deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // 4. Digital Resources API
  app.get("/api/digital-resources", async (req, res) => {
    try {
      const rows = await db.select().from(digitalResources);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch digital resources" });
    }
  });

  app.post("/api/digital-resources", async (req, res) => {
    try {
      const inserted = await db.insert(digitalResources).values(req.body).returning();
      res.json(inserted[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create digital resource" });
    }
  });

  app.put("/api/digital-resources/:id", async (req, res) => {
    try {
      const updated = await db.update(digitalResources).set(req.body).where(eq(digitalResources.id, req.params.id)).returning();
      res.json(updated[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update digital resource" });
    }
  });

  app.delete("/api/digital-resources/:id", async (req, res) => {
    try {
      await db.delete(digitalResources).where(eq(digitalResources.id, req.params.id));
      res.json({ success: true, message: "Resource deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete digital resource" });
    }
  });

  // 5. Reviews API
  app.get("/api/reviews", async (req, res) => {
    try {
      const rows = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
      const parsed = rows.map(r => ({
        id: `rev-${r.id}`,
        dbId: r.id,
        bookId: r.bookId,
        userId: r.userId,
        userName: r.userName || 'Library Reader',
        userAvatar: r.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        userRole: r.userRole || 'Student',
        rating: r.rating,
        title: 'Review',
        comment: r.comment || '',
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
        likes: r.likes ?? 0,
        helpfulCount: r.helpfulCount ?? 0,
        isVerifiedBorrower: true,
      }));
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const inserted = await db.insert(reviews).values({
        bookId: req.body.bookId,
        userId: req.body.userId || 'usr-alex-chen',
        userName: req.body.userName,
        userAvatar: req.body.userAvatar,
        userRole: req.body.userRole || 'Student',
        rating: req.body.rating,
        comment: req.body.comment || req.body.content || '',
        likes: req.body.likes || 0,
        helpfulCount: req.body.helpfulCount || 0,
      }).returning();
      res.json(inserted[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to add review" });
    }
  });

  // 6. Borrow Records API
  app.get("/api/borrow-records", async (req, res) => {
    try {
      const rows = await db.select().from(borrowRecords).orderBy(desc(borrowRecords.borrowDate));
      const parsed = rows.map(br => ({
        id: br.recordId || `br-${br.id}`,
        dbId: br.id,
        bookId: br.bookId,
        bookTitle: br.bookTitle,
        bookCover: br.bookCover,
        userId: br.userId,
        userName: br.userName,
        userEmail: br.userEmail,
        borrowDate: br.borrowDate ? new Date(br.borrowDate).toISOString() : new Date().toISOString(),
        dueDate: br.dueDate ? new Date(br.dueDate).toISOString() : new Date().toISOString(),
        returnDate: br.returnDate ? new Date(br.returnDate).toISOString() : undefined,
        status: br.status || 'active',
        renewalCount: br.renewalCount ?? 0,
        fineAmount: br.fineAmount ?? 0,
        finePaid: br.finePaid ?? false,
      }));
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch borrow records" });
    }
  });

  app.post("/api/borrow-records", async (req, res) => {
    try {
      const inserted = await db.insert(borrowRecords).values({
        recordId: req.body.id || `br-${Date.now()}`,
        bookId: req.body.bookId,
        bookTitle: req.body.bookTitle,
        bookCover: req.body.bookCover,
        userId: req.body.userId || 'usr-alex-chen',
        userName: req.body.userName || 'Alex Chen',
        userEmail: req.body.userEmail || 'alex.chen@university.edu',
        borrowDate: req.body.borrowDate ? new Date(req.body.borrowDate) : new Date(),
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : new Date(Date.now() + 14 * 86400000),
        status: req.body.status || 'active',
        renewalCount: req.body.renewalCount || 0,
        fineAmount: req.body.fineAmount || 0,
        finePaid: req.body.finePaid || false,
      }).returning();
      res.json(inserted[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to create borrow record" });
    }
  });

  app.put("/api/borrow-records/:id", async (req, res) => {
    try {
      const payload: any = { ...req.body };
      delete payload.id;
      delete payload.dbId;
      if (payload.borrowDate) payload.borrowDate = new Date(payload.borrowDate);
      if (payload.dueDate) payload.dueDate = new Date(payload.dueDate);
      if (payload.returnDate) payload.returnDate = new Date(payload.returnDate);

      const idNum = parseInt(req.params.id, 10);
      const updated = isNaN(idNum)
        ? await db.update(borrowRecords).set(payload).where(eq(borrowRecords.recordId, req.params.id)).returning()
        : await db.update(borrowRecords).set(payload).where(eq(borrowRecords.id, idNum)).returning();
      res.json(updated[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update borrow record" });
    }
  });

  // 7. Users API (Read, Register, and Login Lookup)
  app.get("/api/users", async (req, res) => {
    try {
      const rows = await db.select().from(users);
      const parsed = rows.map(u => ({
        ...u,
        preferences: safeJsonParse(u.preferences, {}),
      }));
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const { id, name, email, role, membershipId, department, avatarUrl, isVerified, preferences } = req.body || {};
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!cleanEmail || !name) {
        return res.status(400).json({ error: "name and email are required" });
      }
      const existingRows = await db.select().from(users);
      const existing = existingRows.find(u => (u.email || "").toLowerCase() === cleanEmail);
      if (existing) {
        return res.json({
          ...existing,
          preferences: safeJsonParse(existing.preferences, {}),
        });
      }
      const newRecord = {
        id: String(id || `user-${Date.now()}`),
        name: String(name).trim(),
        email: cleanEmail,
        role: String(role || "student"),
        membershipId: String(membershipId || `LIB-STU-${Math.floor(1000 + Math.random() * 9000)}`),
        department: String(department || "Academic Community"),
        avatarUrl: String(avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"),
        isVerified: isVerified !== false,
        preferences: typeof preferences === "string" ? preferences : JSON.stringify(preferences || {}),
      };
      const inserted = await db.insert(users).values(newRecord).returning();
      const saved = inserted[0];
      res.json({
        ...saved,
        preferences: safeJsonParse(saved.preferences, {}),
      });
    } catch (error) {
      console.error("Failed to register user:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const cleanEmail = String(req.body?.email || "").trim().toLowerCase();
      if (!cleanEmail) {
        return res.json({ found: false });
      }
      const rows = await db.select().from(users);
      const matched = rows.find(u => (u.email || "").toLowerCase() === cleanEmail);
      if (!matched) {
        return res.json({ found: false });
      }
      res.json({
        found: true,
        user: {
          ...matched,
          avatar: matched.avatarUrl,
          preferences: safeJsonParse(matched.preferences, {}),
        },
      });
    } catch (error) {
      res.json({ found: false });
    }
  });

  // 8. Real Gemini AI Semantic Search & Reader Assistant APIs
  app.post("/api/ai/search", async (req, res) => {
    try {
      const query = String(req.body?.query || "").trim();
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }
      let catalog = Array.isArray(req.body?.books) ? req.body.books : [];
      if (catalog.length === 0) {
        try {
          const rows = await db.select().from(books);
          catalog = rows.map(b => ({
            ...b,
            tags: safeJsonParse(b.tags, []),
          }));
        } catch {
          // If DB is offline, client-provided catalog is used
        }
      }
      const result = await runAiSemanticSearch(query, catalog);
      res.json(result);
    } catch (error) {
      console.error("AI search error:", error);
      res.status(500).json({ error: "Failed to execute AI search" });
    }
  });

  app.post("/api/ai/reader-assist", async (req, res) => {
    try {
      const { bookTitle, chapterTitle, content, mode } = req.body || {};
      if (!bookTitle || !mode) {
        return res.status(400).json({ error: "bookTitle and mode are required" });
      }
      const result = await runAiReaderAssist({
        bookTitle: String(bookTitle),
        chapterTitle: String(chapterTitle || "Current Chapter"),
        content: String(content || ""),
        mode: mode as any,
      });
      res.json(result);
    } catch (error) {
      console.error("AI reader assist error:", error);
      res.status(500).json({ error: "Failed to generate reading assistance" });
    }
  });

  // 8B. Real ML-Trained Library Chatbot (Multinomial Naive Bayes + TF-IDF Cosine RAG)
  const trainMlChatbotFromDb = async () => {
    const dbBooks = await db.select().from(books);
    let dbAuthors: any[] = [];
    let dbCategories: any[] = [];
    try {
      dbAuthors = await db.select().from(authors);
    } catch {
      dbAuthors = [];
    }
    try {
      dbCategories = await db.select().from(categories);
    } catch {
      dbCategories = [];
    }

    const mappedBooks = dbBooks.map(b => {
      const parsedTags = safeJsonParse<any>(b.tags, []);
      return {
        id: b.id,
        title: b.title || "Untitled Book",
        author: b.author || "Unknown Author",
        category: b.category || "General",
        description: b.description || "",
        excerpt: b.excerpt || "",
        coverImage: b.coverUrl || "",
        pages: b.pages || 240,
        rating: b.rating || 4.7,
        difficulty: b.difficulty || "Intermediate",
        availableCopies: b.availableCopies ?? 3,
        totalCopies: b.totalCopies ?? 5,
        tags: Array.isArray(parsedTags) ? parsedTags.map(String) : [],
        publishedYear: b.publishYear || 2020,
        isbn: b.isbn || "",
      };
    });

    const mappedAuthors = dbAuthors.map(a => {
      const parsedWorks = safeJsonParse<any>(a.notableWorks, []);
      return {
        id: a.authorId || `author-${a.id}`,
        name: a.name || "Unknown Author",
        bio: a.bio || "",
        nationality: a.nationality || "",
        notableWorks: Array.isArray(parsedWorks) ? parsedWorks.map(String) : [],
        quote: a.quote || "",
        rating: a.rating || 4.8,
      };
    });

    const mappedCategories = dbCategories.map(c => {
      const parsedTopics = safeJsonParse<any>(c.topics, []);
      return {
        id: c.slug || `cat-${c.id}`,
        name: c.name || "General",
        description: c.description || c.shortDescription || "",
        bookCount: c.bookCount || 0,
        topics: Array.isArray(parsedTopics) ? parsedTopics.map(String) : [],
      };
    });

    return mlChatbot.train(mappedBooks, mappedAuthors, mappedCategories);
  };

  // Auto-train ML Chatbot on startup in local server mode (in serverless, train lazily on first ML request)
  if (!isServerlessRuntime) {
    trainMlChatbotFromDb()
      .then(m => {
        console.log(
          `ML Chatbot trained: ${m.documentsIndexed} docs, ${m.vocabularySize} vocab, ${m.intentClasses} intents in ${m.trainingTimeMs}ms`
        );
      })
      .catch(err => console.warn("ML Chatbot startup training skipped:", err?.message || err));
  }

  app.get("/api/ml/status", async (req, res) => {
    try {
      if (!mlChatbot.isTrained()) {
        await trainMlChatbotFromDb();
      }
      res.json(mlChatbot.getMetrics());
    } catch (error) {
      res.json(mlChatbot.getMetrics());
    }
  });

  app.post("/api/ml/train", async (req, res) => {
    try {
      const metrics = await trainMlChatbotFromDb();
      res.json({ success: true, metrics });
    } catch (error) {
      console.error("ML train error:", error);
      res.status(500).json({ error: "Failed to train ML chatbot model from database" });
    }
  });

  app.post("/api/ml/chat", async (req, res) => {
    try {
      const message = String(req.body?.message || "").trim();
      const history = Array.isArray(req.body?.history) ? req.body.history : [];
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }
      if (!mlChatbot.isTrained()) {
        await trainMlChatbotFromDb();
      }
      const response = await mlChatbot.chat(message, history);
      res.json(response);
    } catch (error) {
      console.error("ML chat error:", error);
      res.status(500).json({ error: "Failed to process ML chatbot response" });
    }
  });

  app.post("/api/ml/feedback", (req, res) => {
    const bookId = String(req.body?.bookId || "").trim();
    const rating = req.body?.rating === "down" ? "down" : "up";
    if (!bookId) {
      return res.status(400).json({ error: "bookId is required" });
    }
    const metrics = mlChatbot.recordFeedback(bookId, rating);
    res.json({ success: true, metrics });
  });

  // 8C. Official Digital Library QR Pass Issuance & Cryptographic Verification
  const PASS_HMAC_SECRET = process.env.PASS_HMAC_SECRET || "smartlib-ai-university-pass-2026-secret";

  const signPassId = (memberId: string, role: string) => {
    const raw = crypto
      .createHmac("sha256", PASS_HMAC_SECRET)
      .update(`${memberId.toUpperCase()}:${role.toLowerCase()}`)
      .digest("hex")
      .slice(0, 12)
      .toUpperCase();
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
  };

  app.post("/api/passes/issue", (req, res) => {
    const memberId = String(req.body?.memberId || "LIB-STU-2024-8841").trim().toUpperCase();
    const role = String(req.body?.role || "student").trim().toLowerCase();
    const name = String(req.body?.name || "Library Member").trim();
    const department = String(req.body?.department || "Academic Division").trim();
    const signature = signPassId(memberId, role);

    res.json({
      valid: true,
      status: "VERIFIED ACTIVE",
      memberId,
      role,
      name,
      department,
      issuedAt: "2026-01-15",
      validThru: "12/2027",
      signature,
      accessLevel:
        role === "admin"
          ? "Full System Control + Stacks + Vault"
          : role === "librarian"
          ? "Circulation Desk + Scanner + Catalog"
          : "Stacks + Digital Reader + Study Pods",
    });
  });

  app.get("/api/passes/verify/:memberId", async (req, res) => {
    try {
      const memberId = String(req.params.memberId || "").trim().toUpperCase();
      const roleQuery = String(req.query.role || "").trim().toLowerCase();
      const nameQuery = String(req.query.name || "").trim();
      const deptQuery = String(req.query.department || "").trim();
      const sigQuery = String(req.query.sig || "").trim().toUpperCase();

      let dbUser: any = null;
      let activeLoansCount = 0;

      try {
        const allUsers = await db.select().from(users);
        dbUser = allUsers.find(
          u =>
            (u.membershipId || "").toUpperCase() === memberId ||
            (u.id || "").toUpperCase() === memberId
        );
        const allBorrows = await db.select().from(borrowRecords);
        activeLoansCount = allBorrows.filter(
          b =>
            b.status === "active" &&
            (dbUser ? b.userId === dbUser.id || b.userName === dbUser.name : b.userName === nameQuery)
        ).length;
      } catch {
        // Fallback cleanly if DB is temporarily unreachable
      }

      const inferredRole =
        dbUser?.role ||
        roleQuery ||
        (memberId.startsWith("LIB-ADM")
          ? "admin"
          : memberId.startsWith("LIB-LIB")
          ? "librarian"
          : "student");

      const expectedSig = signPassId(memberId, inferredRole);
      const isRecognizedFormat =
        Boolean(dbUser) || /^LIB-(STU|LIB|ADM)-[A-Z0-9-]+$/i.test(memberId);
      const sigMatches = !sigQuery || sigQuery === expectedSig;
      const valid = isRecognizedFormat && sigMatches;

      res.json({
        valid,
        status: valid ? "VERIFIED ACTIVE" : "INVALID OR TAMPERED PASS",
        memberId,
        name: dbUser?.name || nameQuery || (inferredRole === "admin" ? "System Administrator" : inferredRole === "librarian" ? "Head Librarian" : "Alex Morgan"),
        role: inferredRole,
        department:
          dbUser?.department ||
          deptQuery ||
          (inferredRole === "admin"
            ? "Library Administration"
            : inferredRole === "librarian"
            ? "Circulation & Archival Services"
            : "Computer Science & Engineering"),
        email: dbUser?.email || `${inferredRole}@smartlib.edu`,
        issuedAt: "2026-01-15",
        validThru: "12/2027",
        activeLoans: activeLoansCount,
        signature: expectedSig,
        signatureVerified: sigMatches,
        accessLevel:
          inferredRole === "admin"
            ? "Full System Control + Stacks + Vault"
            : inferredRole === "librarian"
            ? "Circulation Desk + Scanner + Catalog"
            : "Stacks + Digital Reader + Study Pods",
        verifiedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Pass verify error:", error);
      res.status(500).json({ valid: false, status: "VERIFICATION ERROR" });
    }
  });

  // 9. Live Physical Book ISBN Auto-Fetch (OpenLibrary + Google Books)
  app.get("/api/isbn/:isbn", async (req, res) => {
    try {
      const bookData = await lookupBookByIsbn(req.params.isbn);
      if (!bookData) {
        return res.status(404).json({ error: "No book metadata found for this ISBN" });
      }
      res.json(bookData);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "ISBN lookup failed" });
    }
  });

  // 10. Study Room QR Check-In & 15-Minute Auto-Cancel Endpoints
  app.get("/api/study-rooms", (req, res) => {
    runAutomationSweep([]);
    res.json(studyRoomStore);
  });

  app.post("/api/study-rooms/book", (req, res) => {
    const { roomCode, roomName, zone, memberName, memberId } = req.body || {};
    const now = Date.now();
    const record = {
      id: `SR-${Math.floor(200 + Math.random() * 800)}`,
      roomCode: String(roomCode || "SLM-ROOM-3B"),
      roomName: String(roomName || "Collaborative Pod 3B"),
      zone: String(zone || "Collaborative Hub (Floor 1)"),
      memberName: String(memberName || "Alex Morgan"),
      memberId: String(memberId || "LIB-STU-2024-8841"),
      bookedAt: new Date(now).toISOString(),
      checkInDeadline: new Date(now + 15 * 60000).toISOString(),
      status: "pending_checkin" as const,
    };
    studyRoomStore.unshift(record);
    res.json(record);
  });

  app.post("/api/study-rooms/checkin", (req, res) => {
    const code = String(req.body?.qrCode || req.body?.roomCode || "").trim().toUpperCase();
    const bookingId = String(req.body?.bookingId || "").trim();
    runAutomationSweep([]);

    const target = studyRoomStore.find(
      r =>
        (bookingId && r.id === bookingId) ||
        (code && r.roomCode.toUpperCase() === code && r.status === "pending_checkin") ||
        (code && r.id.toUpperCase() === code)
    );

    if (!target) {
      return res.status(404).json({ error: `No active booking found for QR code "${code || bookingId}".` });
    }
    if (target.status === "auto_cancelled") {
      return res.status(409).json({
        error: `Booking ${target.id} was auto-cancelled because the 15-minute check-in window expired.`,
      });
    }

    target.status = "checked_in";
    target.checkedInAt = new Date().toISOString();
    res.json({ success: true, booking: target });
  });

  // 11. Sandbox Online Fine Payment (Stripe / PayHere Test Mode) + Receipts
  app.post("/api/fines/pay-sandbox", (req, res) => {
    const {
      gateway = "Stripe Test Mode",
      memberName = "Alex Morgan",
      memberId = "LIB-STU-2024-8841",
      amount = 2.0,
      cardNumber = "4242",
      reason = "Overdue Book Fine",
    } = req.body || {};

    const cleanDigits = String(cardNumber).replace(/\D/g, "");
    const receipt = {
      receiptNumber: `RCP-${Math.floor(100000 + Math.random() * 900000)}`,
      transactionId: `TXN-${gateway.startsWith("PayHere") ? "PH" : "STR"}-${Date.now().toString().slice(-6)}`,
      gateway: gateway as "Stripe Test Mode" | "PayHere Sandbox",
      memberName: String(memberName),
      memberId: String(memberId),
      amount: Number(amount) || 2.0,
      currency: "USD",
      cardLast4: cleanDigits.slice(-4) || "4242",
      paidAt: new Date().toISOString(),
      reason: String(reason),
      status: "PAID" as const,
    };

    paymentReceiptsStore.unshift(receipt);
    res.json(receipt);
  });

  app.get("/api/fines/receipts", (req, res) => {
    res.json(paymentReceiptsStore);
  });

  // 12. Automated Overdue Fine & 2-Day Due Reminder Cron Endpoint
  app.post("/api/automation/run-checks", async (req, res) => {
    let records = Array.isArray(req.body?.borrowRecords) ? req.body.borrowRecords : [];
    if (records.length === 0) {
      try {
        const dbRows = await db.select().from(borrowRecords);
        records = dbRows.map(br => ({
          id: br.recordId || `br-${br.id}`,
          bookTitle: br.bookTitle || "Library Volume",
          userName: br.userName || "Library Reader",
          userEmail: br.userEmail || "reader@university.edu",
          dueDate: br.dueDate ? new Date(br.dueDate).toISOString() : new Date().toISOString(),
          status: br.status || "active",
        }));
      } catch {
        // DB offline: client supplies active records or uses empty list
      }
    }
    const result = runAutomationSweep(records);
    res.json(result);
  });

  app.get("/api/automation/status", (req, res) => {
    res.json(lastAutomationRun);
  });

  // Background 60-second automation sweep (local server only — never in serverless)
  if (!isServerlessRuntime) {
    setInterval(async () => {
      try {
        const dbRows = await db.select().from(borrowRecords).limit(100);
        const mapped = dbRows.map(br => ({
          id: br.recordId || `br-${br.id}`,
          bookTitle: br.bookTitle || "Library Volume",
          userName: br.userName || "Library Reader",
          userEmail: br.userEmail || "reader@university.edu",
          dueDate: br.dueDate ? new Date(br.dueDate).toISOString() : new Date().toISOString(),
          status: br.status || "active",
        }));
        runAutomationSweep(mapped);
      } catch {
        runAutomationSweep([]);
      }
    }, 60000);
  }

  // 13. Real Book & Cover File Upload API
  const ALLOWED_UPLOAD_EXTS = new Set(['.pdf', '.epub', '.txt', '.md', '.png', '.jpg', '.jpeg', '.webp']);

  app.post("/api/upload-book-file", (req, res) => {
    try {
      const { fileName, contentBase64, mimeType } = req.body || {};
      if (!fileName || !contentBase64) {
        return res.status(400).json({ error: "fileName and contentBase64 are required" });
      }
      const ext = path.extname(String(fileName)).toLowerCase();
      if (!ALLOWED_UPLOAD_EXTS.has(ext)) {
        return res.status(400).json({ error: `Unsupported file type: ${ext}` });
      }
      const baseName = path
        .basename(String(fileName), ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 60);
      const savedName = `${Date.now()}-${baseName}${ext}`;
      const cleaned = String(contentBase64).replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleaned, 'base64');
      fs.writeFileSync(path.join(uploadsDir, savedName), buffer);

      res.json({
        url: `/uploads/${savedName}`,
        fileName: String(fileName),
        savedName,
        fileSize: `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`,
        bytes: buffer.length,
        mimeType: mimeType || 'application/octet-stream',
      });
    } catch (err) {
      console.error("File upload error:", err);
      res.status(500).json({ error: "Failed to save uploaded file" });
    }
  });

  app.get("/api/uploads", (req, res) => {
    try {
      const files = fs.readdirSync(uploadsDir).map(name => {
        const stat = fs.statSync(path.join(uploadsDir, name));
        return {
          name,
          url: `/uploads/${name}`,
          bytes: stat.size,
          uploadedAt: stat.mtime.toISOString(),
        };
      });
      res.json(files);
    } catch {
      res.json([]);
    }
  });

  return app;
}

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  // Auto-seed if books table is empty
  try {
    const existingBooks = await db.select().from(books).limit(1);
    if (!existingBooks || existingBooks.length === 0) {
      console.log("No books found in database, auto-seeding...");
      await seedDatabase();
    }
  } catch (err) {
    console.warn("Auto-seed check note:", err);
  }

  const app = createApiApp();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

if (!isServerlessRuntime) {
  startServer();
}

