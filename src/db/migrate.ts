import { db } from "./index";
import { sql } from "drizzle-orm";

export async function runMigrations() {
  console.log("Running migrations...");
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL,
        membership_id TEXT,
        department TEXT,
        avatar_url TEXT,
        joined_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_verified BOOLEAN DEFAULT FALSE,
        preferences TEXT
      );

      CREATE TABLE IF NOT EXISTS authors (
        id SERIAL PRIMARY KEY,
        author_id TEXT,
        name TEXT NOT NULL,
        role TEXT,
        bio TEXT,
        avatar TEXT,
        cover_image TEXT,
        nationality TEXT,
        country TEXT,
        affiliation TEXT,
        genres TEXT,
        categories TEXT,
        notable_works TEXT,
        awards TEXT,
        rating REAL DEFAULT 4.8,
        followers_count INTEGER DEFAULT 0,
        total_books INTEGER DEFAULT 1,
        total_reads INTEGER DEFAULT 0,
        popularity_score INTEGER DEFAULT 80,
        most_popular_book TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        email TEXT,
        quote TEXT,
        website TEXT,
        born TEXT
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        slug TEXT,
        name TEXT NOT NULL UNIQUE,
        icon_name TEXT,
        cover_image TEXT,
        short_description TEXT,
        description TEXT,
        book_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active',
        is_active BOOLEAN DEFAULT TRUE,
        display_order INTEGER DEFAULT 1,
        subcategories TEXT,
        featured_authors TEXT,
        topics TEXT,
        related_categories TEXT,
        active_learners INTEGER DEFAULT 1000,
        avg_rating REAL DEFAULT 4.8,
        new_this_month INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS books (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT,
        author TEXT,
        author_id INTEGER REFERENCES authors(id),
        author_bio TEXT,
        isbn TEXT NOT NULL,
        isbn13 TEXT,
        call_number TEXT,
        publisher TEXT,
        publish_year INTEGER,
        edition TEXT,
        pages INTEGER,
        language TEXT DEFAULT 'English',
        category TEXT,
        category_id INTEGER REFERENCES categories(id),
        subcategory TEXT,
        tags TEXT,
        difficulty TEXT DEFAULT 'Intermediate',
        reading_level TEXT,
        cover_url TEXT,
        description TEXT,
        short_description TEXT,
        excerpt TEXT,
        rating REAL DEFAULT 4.5,
        review_count INTEGER DEFAULT 0,
        is_available BOOLEAN DEFAULT TRUE,
        total_copies INTEGER DEFAULT 5,
        available_copies INTEGER DEFAULT 5,
        format TEXT DEFAULT 'ebook',
        is_featured BOOLEAN DEFAULT FALSE,
        is_trending BOOLEAN DEFAULT FALSE,
        is_new_arrival BOOLEAN DEFAULT FALSE,
        location_shelf TEXT DEFAULT 'Main Stack A-1',
        table_of_contents TEXT,
        chapters TEXT,
        digital_file_url TEXT
      );

      CREATE TABLE IF NOT EXISTS borrow_records (
        id SERIAL PRIMARY KEY,
        record_id TEXT,
        book_id TEXT REFERENCES books(id),
        book_title TEXT,
        book_cover TEXT,
        user_id TEXT REFERENCES users(id),
        user_name TEXT,
        user_email TEXT,
        borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        due_date TIMESTAMP,
        return_date TIMESTAMP,
        status TEXT DEFAULT 'active',
        renewal_count INTEGER DEFAULT 0,
        fine_amount REAL DEFAULT 0,
        fine_paid BOOLEAN DEFAULT FALSE
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        book_id TEXT REFERENCES books(id),
        user_id TEXT REFERENCES users(id),
        user_name TEXT,
        user_avatar TEXT,
        user_role TEXT,
        rating INTEGER NOT NULL,
        comment TEXT,
        likes INTEGER DEFAULT 0,
        helpful_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS digital_resources (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        type TEXT DEFAULT 'document',
        category TEXT,
        file_url TEXT,
        file_size TEXT,
        file_format TEXT,
        uploaded_by TEXT,
        views_count INTEGER DEFAULT 0,
        downloads_count INTEGER DEFAULT 0,
        rating REAL DEFAULT 4.5,
        status TEXT DEFAULT 'published',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS user_library (
        id SERIAL PRIMARY KEY,
        user_id TEXT REFERENCES users(id),
        book_id TEXT REFERENCES books(id),
        shelf TEXT DEFAULT 'want_to_read',
        current_page INTEGER DEFAULT 0,
        progress_percent INTEGER DEFAULT 0,
        is_favorite BOOLEAN DEFAULT FALSE,
        is_downloaded BOOLEAN DEFAULT FALSE,
        user_rating INTEGER,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_read_at TIMESTAMP
      );

      -- Add missing columns to users if needed
      ALTER TABLE users ADD COLUMN IF NOT EXISTS membership_id TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences TEXT;

      -- Add missing columns to borrow_records if needed
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS record_id TEXT;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS book_title TEXT;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS book_cover TEXT;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS user_name TEXT;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS user_email TEXT;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS renewal_count INTEGER DEFAULT 0;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS fine_amount REAL DEFAULT 0;
      ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS fine_paid BOOLEAN DEFAULT FALSE;

      -- Add missing columns to reviews if needed
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_name TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_avatar TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_role TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS helpful_count INTEGER DEFAULT 0;

      -- Add missing columns to books if needed
      ALTER TABLE books ADD COLUMN IF NOT EXISTS subtitle TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS author TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS author_bio TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS isbn13 TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS call_number TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS edition TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'English';
      ALTER TABLE books ADD COLUMN IF NOT EXISTS category TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS subcategory TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS tags TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS difficulty TEXT DEFAULT 'Intermediate';
      ALTER TABLE books ADD COLUMN IF NOT EXISTS reading_level TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS short_description TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS excerpt TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT TRUE;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS is_trending BOOLEAN DEFAULT FALSE;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN DEFAULT FALSE;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS location_shelf TEXT DEFAULT 'Main Stack A-1';
      ALTER TABLE books ADD COLUMN IF NOT EXISTS table_of_contents TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS chapters TEXT;
      ALTER TABLE books ADD COLUMN IF NOT EXISTS digital_file_url TEXT;

      -- Add missing columns to authors if needed
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS author_id TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS role TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS avatar TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS cover_image TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS nationality TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS country TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS affiliation TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS genres TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS categories TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS notable_works TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS awards TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS rating REAL DEFAULT 4.8;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS followers_count INTEGER DEFAULT 0;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS total_books INTEGER DEFAULT 1;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS total_reads INTEGER DEFAULT 0;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS popularity_score INTEGER DEFAULT 80;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS most_popular_book TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS email TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS quote TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS website TEXT;
      ALTER TABLE authors ADD COLUMN IF NOT EXISTS born TEXT;

      -- Add missing columns to categories if needed
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS slug TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon_name TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS cover_image TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS short_description TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS description TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS book_count INTEGER DEFAULT 0;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 1;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS subcategories TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS featured_authors TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS topics TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS related_categories TEXT;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS active_learners INTEGER DEFAULT 1000;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS avg_rating REAL DEFAULT 4.8;
      ALTER TABLE categories ADD COLUMN IF NOT EXISTS new_this_month INTEGER DEFAULT 0;
    `);
    console.log("Migrations completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

if (process.argv[1]?.endsWith('migrate.ts')) {
  runMigrations().then(() => process.exit(0)).catch(() => process.exit(1));
}

