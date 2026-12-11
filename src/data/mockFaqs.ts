export interface FAQItem {
  id: string;
  category: 'Account' | 'Books' | 'Digital Resources' | 'Reading' | 'AI Recommendations' | 'Privacy & Security' | 'Features';
  question: string;
  answer: string;
  tags: string[];
  helpfulCount?: number;
}

export const FAQ_CATEGORIES = [
  'All',
  'Account',
  'Books',
  'Digital Resources',
  'Reading',
  'AI Recommendations',
  'Privacy & Security',
  'Features'
] as const;

export const MOCK_FAQS: FAQItem[] = [
  // 1. Account
  {
    id: 'faq-acc-1',
    category: 'Account',
    question: 'How do I register for a Smart Library account?',
    answer: 'Registering is completely free and takes less than 30 seconds. Click the "Register" button in the top navigation bar, enter your full name, email address, student/scholar affiliation (optional), and create a secure password. You will receive an instant digital Library Card ID and immediate access to over 15,400+ books and 48,000+ research papers.',
    tags: ['register', 'signup', 'account', 'card', 'free'],
    helpfulCount: 342
  },
  {
    id: 'faq-acc-2',
    category: 'Account',
    question: 'Can I access Smart Library on multiple devices simultaneously?',
    answer: 'Yes! Smart Library is cloud-synchronized in real-time. You can log into your account across your laptop, tablet, smartphone, or desktop browser. Your reading progress, bookmarks, highlighted passages, notes, and reading goals update instantaneously across all connected devices.',
    tags: ['sync', 'devices', 'mobile', 'cloud', 'login'],
    helpfulCount: 289
  },
  {
    id: 'faq-acc-3',
    category: 'Account',
    question: 'How do I reset my password or update my profile details?',
    answer: 'Navigate to your Profile via the avatar icon in the navigation bar. Under Account Settings, you can update your display name, preferred avatar, reading speed preferences, and change your password. If you forgot your password, use the "Forgot Password" link on the login screen.',
    tags: ['password', 'profile', 'reset', 'security'],
    helpfulCount: 156
  },

  // 2. Books
  {
    id: 'faq-book-1',
    category: 'Books',
    question: 'How can I borrow or start reading a book?',
    answer: 'Simply browse the Catalog or search for any book title, author, or topic. Click on any book card to open its detail view, then click "Start Reading Now" or "Add to My Books". You can choose to start reading immediately in our browser-based reader or save it to your "Want to Read" shelf.',
    tags: ['borrow', 'read', 'start', 'catalog', 'reader'],
    helpfulCount: 485
  },
  {
    id: 'faq-book-2',
    category: 'Books',
    question: 'Are there borrowing limits or overdue late fees?',
    answer: 'Smart Library is 100% digital and open-access. There are zero overdue fees, zero waitlists, and no artificial borrowing caps. Multiple readers can read the same title at the same time without any wait queues or hold restrictions.',
    tags: ['limits', 'fees', 'overdue', 'free', 'unlimited'],
    helpfulCount: 512
  },
  {
    id: 'faq-book-3',
    category: 'Books',
    question: 'How do I request a new book or academic acquisition?',
    answer: 'If you cannot find a specific textbook or title in our collection, you can submit an Acquisition Request via our Contact Help Desk or feedback portal. Our faculty curation committee reviews student and faculty requests weekly.',
    tags: ['request', 'new book', 'acquisition', 'suggestion'],
    helpfulCount: 198
  },

  // 3. Digital Resources
  {
    id: 'faq-res-1',
    category: 'Digital Resources',
    question: 'Can I access digital research papers, journals, and e-books?',
    answer: 'Yes. Visit the "Digital Resources" repository from the navigation bar. We host peer-reviewed research papers, university textbooks, conference proceedings, scientific journals, and lecture study compendiums categorized across 6 specialized vaults with complete DOI citation metadata.',
    tags: ['digital resources', 'research papers', 'journals', 'e-books', 'doi'],
    helpfulCount: 420
  },
  {
    id: 'faq-res-2',
    category: 'Digital Resources',
    question: 'Can I download materials in PDF or EPUB formats for offline study?',
    answer: 'Most scholarly publications and open educational resources offer direct PDF, EPUB, or interactive reading downloads. Look for the format pill on the resource card or use the Download button inside the preview dialog.',
    tags: ['download', 'pdf', 'epub', 'offline', 'format'],
    helpfulCount: 375
  },
  {
    id: 'faq-res-3',
    category: 'Digital Resources',
    question: 'How do I copy accurate academic citations for my bibliography?',
    answer: 'When viewing any digital resource or book details, click the "Copy Citation" button. The system automatically formats standard APA 7th edition, MLA 9th edition, and BibTeX citations complete with authors, publication year, and DOI hyperlinks.',
    tags: ['citation', 'apa', 'mla', 'bibtex', 'bibliography'],
    helpfulCount: 264
  },

  // 4. Reading
  {
    id: 'faq-read-1',
    category: 'Reading',
    question: 'How do I track my reading progress and daily habits?',
    answer: 'Our Reading Telemetry engine automatically measures your reading pace, words per minute (WPM), completed pages, and active reading streaks. Visit "Reading Goals & Tasks" or "Reading Analytics" from your dashboard to view weekly heatmaps, set monthly book targets, and monitor your reading velocity.',
    tags: ['progress', 'tracking', 'analytics', 'wpm', 'streak'],
    helpfulCount: 430
  },
  {
    id: 'faq-read-2',
    category: 'Reading',
    question: 'Can I customize the reader typography, font size, and background theme?',
    answer: 'Yes! Open any book and access the Reader Settings toolbar (top right). You can adjust font size (12px to 28px), line height, switch between Serif, Sans-Serif, Monospace, and Dyslexic-Friendly fonts, and toggle between High-Contrast Light, Warm Sepia, Solarized, and Dark Mode themes.',
    tags: ['typography', 'fonts', 'dyslexia', 'dark mode', 'theme'],
    helpfulCount: 318
  },
  {
    id: 'faq-read-3',
    category: 'Reading',
    question: 'Does the reader support text-to-speech (TTS) audio narration?',
    answer: 'Yes. Our built-in Neural Audio Reader can read any chapter aloud with natural intonation. You can adjust playback speed (0.75x to 2.0x), pause/resume, and follow along with automated sentence-level highlighting.',
    tags: ['audio', 'tts', 'text to speech', 'listen', 'narration'],
    helpfulCount: 290
  },

  // 5. AI Recommendations
  {
    id: 'faq-ai-1',
    category: 'AI Recommendations',
    question: 'How does the AI recommendation engine work?',
    answer: 'Our recommendation engine leverages Google Gemini neural models combined with semantic vector embeddings. It analyzes your favorite genres, reading history, high-rated titles, and active topics to detect deep conceptual affinities. Rather than basic collaborative filtering, it understands thematic nuances—like matching complex sci-fi philosophy with cognitive psychology.',
    tags: ['ai', 'recommendations', 'gemini', 'vectors', 'algorithms'],
    helpfulCount: 560
  },
  {
    id: 'faq-ai-2',
    category: 'AI Recommendations',
    question: 'What is Semantic AI Search and how is it different from normal search?',
    answer: 'Standard search only finds exact keyword matches in titles or authors. Our Semantic AI Search (accessible via the purple Sparkles button or the top search bar) understands natural questions such as "books about time dilation and black hole physics" or "historical novels set in ancient Alexandria" and maps your intent to matching chapters.',
    tags: ['semantic search', 'ai search', 'natural language', 'discovery'],
    helpfulCount: 495
  },
  {
    id: 'faq-ai-3',
    category: 'AI Recommendations',
    question: 'Can AI generate chapter summaries and key takeaways?',
    answer: 'Yes! Inside the book details page and reader modal, you can click "AI Key Takeaways" to generate concise bullet-point summaries, core themes, and study review questions.',
    tags: ['summaries', 'takeaways', 'study guide', 'ai analysis'],
    helpfulCount: 382
  },

  // 6. Privacy & Security
  {
    id: 'faq-sec-1',
    category: 'Privacy & Security',
    question: 'Is my reading history and personal data private?',
    answer: 'Absolutely. We adhere to strict academic data privacy principles (including FERPA and GDPR standards). Your reading logs, annotations, and search queries are encrypted and never shared with third-party advertisers or commercial brokers. You can export or delete your reading data at any time.',
    tags: ['privacy', 'security', 'gdpr', 'encryption', 'data'],
    helpfulCount: 395
  },
  {
    id: 'faq-sec-2',
    category: 'Privacy & Security',
    question: 'Are there any third-party ads or popups on Smart Library?',
    answer: 'No. Smart Library is completely ad-free. Our mission is to maintain a distraction-free, high-focus academic environment for scholarly reading and intellectual discovery.',
    tags: ['ads', 'clean', 'distraction free', 'no ads'],
    helpfulCount: 460
  },

  // 7. Features
  {
    id: 'faq-feat-1',
    category: 'Features',
    question: 'What are Reading Badges and the Global Leaderboard?',
    answer: 'As you read books, complete chapters, maintain daily reading streaks, and write scholarly reviews, you unlock commemorative achievement badges (such as "Night Owl", "Speed Scholar", and "Master Chronicler"). The Leaderboard celebrates the community\'s collective reading milestones.',
    tags: ['badges', 'leaderboard', 'achievements', 'gamification'],
    helpfulCount: 310
  },
  {
    id: 'faq-feat-2',
    category: 'Features',
    question: 'How do Reading Tasks and Monthly Challenges work?',
    answer: 'Visit the "Reading Tasks & Goals" page to set custom monthly page targets, genre challenges (e.g. read 2 Science & AI books this month), and track your completion progress with dynamic progress bars.',
    tags: ['tasks', 'goals', 'challenges', 'habits'],
    helpfulCount: 275
  }
];
