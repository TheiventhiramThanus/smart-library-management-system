import { db } from "./index";
import { authors, categories, reviews, books, users, digitalResources, borrowRecords, userLibrary } from "./schema";
import { INITIAL_BOOKS } from "../data/mockBooks";
import { MOCK_AUTHORS } from "../data/mockAuthors";
import { FEATURED_CATEGORIES } from "../data/mockCategories";
import { MOCK_DIGITAL_RESOURCES } from "../data/mockDigitalResources";
import { INITIAL_REVIEWS, INITIAL_BORROW_RECORDS, INITIAL_USER_LIBRARY } from "../data/mockReadingData";
import { runMigrations } from "./migrate";

export async function seedDatabase() {
  console.log("Seeding database with live library data...");
  try {
    // 1. Ensure migrations are applied
    await runMigrations();

    // 2. Seed Users
    console.log("Seeding users...");
    const sampleUsers = [
      {
        id: "usr-alex-chen",
        name: "Alex Chen",
        email: "alex.chen@university.edu",
        role: "student",
        membershipId: "STU-2024-8842",
        department: "Computer Science & Engineering",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["Computer Science & AI", "Technology", "Distributed Systems"],
          favoriteCategories: ["Technology", "Programming"],
          dailyGoalMinutes: 45,
          monthlyBookGoal: 3,
          preferredFormat: ["ebook", "audiobook"]
        })
      },
      {
        id: "user-stu-2",
        name: "Samantha Lee",
        email: "samantha.lee@university.edu",
        role: "student",
        membershipId: "STU-2024-5120",
        department: "Data Science & AI Institute",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["Technology", "Science"],
          dailyGoalMinutes: 40,
          monthlyBookGoal: 2
        })
      },
      {
        id: "user-prof-1",
        name: "Prof. Marcus Vance",
        email: "m.vance@university.edu",
        role: "faculty",
        membershipId: "FAC-1082",
        department: "Department of Distributed Systems",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["Technology", "Engineering"],
          dailyGoalMinutes: 60,
          monthlyBookGoal: 4
        })
      },
      {
        id: "user-stu-3",
        name: "David Kim",
        email: "david.kim@university.edu",
        role: "student",
        membershipId: "STU-2024-9021",
        department: "Software Engineering",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["Programming", "Clean Architecture"],
          dailyGoalMinutes: 30,
          monthlyBookGoal: 2
        })
      },
      {
        id: "user-stu-4",
        name: "Elena Rostova",
        email: "elena.r@university.edu",
        role: "student",
        membershipId: "STU-2024-7731",
        department: "Biomedical Engineering",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["Science", "Education"],
          dailyGoalMinutes: 50,
          monthlyBookGoal: 3
        })
      },
      {
        id: "usr-admin",
        name: "Dr. Eleanor Vance",
        email: "admin@library.edu",
        role: "admin",
        membershipId: "ADM-9001",
        department: "Department of Library & Information Sciences",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["All"],
          dailyGoalMinutes: 60,
          monthlyBookGoal: 5
        })
      },
      {
        id: "usr-librarian",
        name: "Sarah Jenkins",
        email: "librarian@library.edu",
        role: "librarian",
        membershipId: "LIB-4021",
        department: "Main Circulation & Archives",
        avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
        isVerified: true,
        preferences: JSON.stringify({
          favoriteGenres: ["All"],
          dailyGoalMinutes: 45,
          monthlyBookGoal: 4
        })
      }
    ];

    for (const u of sampleUsers) {
      await db.insert(users).values(u).onConflictDoUpdate({
        target: users.id,
        set: {
          name: u.name,
          email: u.email,
          role: u.role,
          department: u.department,
          avatarUrl: u.avatarUrl,
          preferences: u.preferences
        }
      });
    }

    // 3. Seed Categories
    console.log("Seeding categories...");
    const categoryMap = new Map<string, number>();

    for (const cat of FEATURED_CATEGORIES) {
      const inserted = await db.insert(categories).values({
        slug: cat.id,
        name: cat.name,
        iconName: cat.iconName,
        coverImage: cat.coverImage,
        shortDescription: cat.shortDescription,
        description: cat.description,
        bookCount: cat.bookCount,
        status: cat.status || 'active',
        isActive: cat.isActive ?? true,
        displayOrder: cat.displayOrder || 1,
        subcategories: JSON.stringify(cat.subcategories || []),
        featuredAuthors: JSON.stringify(cat.featuredAuthors || []),
        topics: JSON.stringify(cat.topics || []),
        relatedCategories: JSON.stringify(cat.relatedCategories || []),
        activeLearners: cat.activeLearners || 1000,
        avgRating: cat.avgRating || 4.8,
        newThisMonth: cat.newThisMonth || 5,
      }).onConflictDoUpdate({
        target: categories.name,
        set: {
          slug: cat.id,
          coverImage: cat.coverImage,
          shortDescription: cat.shortDescription,
          description: cat.description,
          topics: JSON.stringify(cat.topics || []),
          subcategories: JSON.stringify(cat.subcategories || []),
        }
      }).returning();

      if (inserted && inserted[0]) {
        categoryMap.set(cat.name.toLowerCase(), inserted[0].id);
      }
    }

    // 4. Seed Authors
    console.log("Seeding authors...");
    const authorMap = new Map<string, number>();

    for (const a of MOCK_AUTHORS) {
      const inserted = await db.insert(authors).values({
        authorId: a.id,
        name: a.name,
        role: a.role,
        bio: a.bio,
        avatar: a.avatar,
        coverImage: a.coverImage,
        nationality: a.nationality || a.country,
        country: a.country || a.nationality,
        affiliation: a.affiliation,
        genres: JSON.stringify(a.genres || []),
        categories: JSON.stringify(a.categories || []),
        notableWorks: JSON.stringify(a.notableWorks || []),
        awards: JSON.stringify(a.awards || []),
        rating: a.rating || 4.8,
        followersCount: a.followersCount || 0,
        totalBooks: a.totalBooks || 1,
        totalReads: a.totalReads || 0,
        popularityScore: a.popularityScore || 80,
        mostPopularBook: a.mostPopularBook,
        isActive: a.isActive ?? true,
        email: a.email,
        quote: a.quote,
        website: a.website,
        born: a.born,
      }).returning();

      if (inserted && inserted[0]) {
        authorMap.set(a.name.toLowerCase(), inserted[0].id);
      }
    }

    // 5. Seed Books
    console.log("Seeding books...");
    for (const b of INITIAL_BOOKS) {
      const catId = categoryMap.get(b.category.toLowerCase()) || null;
      const authId = authorMap.get(b.author.toLowerCase()) || null;

      await db.insert(books).values({
        id: b.id,
        title: b.title,
        subtitle: b.subtitle || null,
        author: b.author,
        authorId: authId,
        authorBio: b.authorBio || null,
        isbn: b.isbn,
        isbn13: b.isbn13 || null,
        callNumber: b.callNumber || null,
        publisher: b.publisher || 'Academic Press',
        publishYear: b.publishYear || 2023,
        edition: b.edition || '1st Edition',
        pages: b.pages || 350,
        language: b.language || 'English',
        category: b.category,
        categoryId: catId,
        subcategory: b.subcategory || null,
        tags: JSON.stringify(b.tags || []),
        difficulty: b.difficulty || 'Intermediate',
        readingLevel: b.readingLevel || null,
        coverUrl: b.coverUrl,
        description: b.description,
        shortDescription: b.shortDescription || null,
        excerpt: b.excerpt || null,
        rating: b.rating || 4.8,
        reviewCount: b.reviewCount || 24,
        isAvailable: b.isAvailable ?? true,
        totalCopies: b.totalCopies || 5,
        availableCopies: b.availableCopies || 5,
        format: b.format || 'ebook',
        isFeatured: b.isFeatured ?? false,
        isTrending: b.isTrending ?? false,
        isNewArrival: b.isNewArrival ?? false,
        locationShelf: b.locationShelf || 'Main Stack A-1',
        tableOfContents: JSON.stringify(b.tableOfContents || []),
        chapters: JSON.stringify(b.chapters || []),
        digitalFileUrl: b.digitalFileUrl || b.fileUrl || null,
      }).onConflictDoUpdate({
        target: books.id,
        set: {
          title: b.title,
          author: b.author,
          coverUrl: b.coverUrl,
          description: b.description,
          rating: b.rating,
          category: b.category,
          tags: JSON.stringify(b.tags || []),
          chapters: JSON.stringify(b.chapters || []),
          tableOfContents: JSON.stringify(b.tableOfContents || []),
          totalCopies: b.totalCopies,
          availableCopies: b.availableCopies,
          isFeatured: b.isFeatured,
          isTrending: b.isTrending,
          isNewArrival: b.isNewArrival,
        }
      });
    }

    // 6. Seed Reviews
    console.log("Seeding reviews...");
    for (const r of INITIAL_REVIEWS) {
      await db.insert(reviews).values({
        bookId: r.bookId,
        userId: r.userId || "usr-alex-chen",
        userName: r.userName,
        userAvatar: r.userAvatar || null,
        userRole: r.userRole || 'Student',
        rating: r.rating,
        comment: r.comment || 'Outstanding academic volume with exceptional depth and clarity.',
        likes: (r as any).likes || 0,
        helpfulCount: r.helpfulCount || 0,
        createdAt: new Date(r.createdAt || Date.now()),
      });
    }

    // 7. Seed Borrow Records
    console.log("Seeding borrow records...");
    for (const br of INITIAL_BORROW_RECORDS) {
      await db.insert(borrowRecords).values({
        recordId: br.id,
        bookId: br.bookId,
        bookTitle: br.bookTitle,
        bookCover: br.bookCover || null,
        userId: "usr-alex-chen",
        userName: "Alex Chen",
        userEmail: "alex.chen@university.edu",
        borrowDate: new Date(br.borrowDate || Date.now() - 7 * 86400000),
        dueDate: new Date(br.dueDate || Date.now() + 14 * 86400000),
        returnDate: br.returnDate ? new Date(br.returnDate) : null,
        status: br.status || 'active',
        renewalCount: br.renewalCount || 0,
        fineAmount: br.fineAmount || 0,
        finePaid: br.fineStatus === 'paid',
      });
    }

    // 8. Seed Digital Resources
    console.log("Seeding digital resources...");
    for (const dr of MOCK_DIGITAL_RESOURCES) {
      await db.insert(digitalResources).values({
        id: dr.id,
        title: dr.title,
        description: (dr as any).description || `${dr.title} - Academic digital learning asset.`,
        type: dr.resourceType || 'document',
        category: dr.category,
        fileUrl: dr.fileUrl || null,
        fileSize: dr.fileSize || '15 MB',
        fileFormat: dr.fileFormat || 'PDF',
        uploadedBy: (dr as any).uploadedBy || 'Library Staff',
        viewsCount: dr.viewCount || 0,
        downloadsCount: dr.downloadsCount || dr.downloadCount || 0,
        rating: dr.rating || 4.8,
        status: dr.status || 'published',
        createdAt: new Date(dr.uploadDate || Date.now()),
      }).onConflictDoNothing();
    }

    // 9. Seed User Library
    console.log("Seeding user library...");
    for (const ul of INITIAL_USER_LIBRARY) {
      await db.insert(userLibrary).values({
        userId: "usr-alex-chen",
        bookId: ul.bookId,
        shelf: ul.shelf || 'reading',
        currentPage: ul.progress?.currentPage || 0,
        progressPercent: ul.progress?.percentage || 0,
        isFavorite: ul.isFavorite ?? false,
        isDownloaded: ul.isDownloaded ?? false,
        userRating: null,
        addedAt: new Date(ul.addedAt || Date.now()),
        lastReadAt: ul.progress?.lastReadAt ? new Date(ul.progress.lastReadAt) : null,
      });
    }

    console.log("Database seeded successfully with all tables and records!");
  } catch (error) {
    console.error("Failed to seed database:", error);
    throw error;
  }
}

if (process.argv[1]?.endsWith('seed.ts')) {
  seedDatabase().then(() => {
    console.log("Done!");
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

