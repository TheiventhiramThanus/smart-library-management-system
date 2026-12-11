import { Book } from '../types';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'book-1',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    authorBio: 'Martin Kleppmann is a researcher in distributed systems at the University of Cambridge and speaker on software architecture.',
    isbn: '978-1449373320',
    publisher: "O'Reilly Media",
    publishYear: 2022,
    pages: 616,
    language: 'English',
    category: 'Technology',
    tags: ['Distributed Systems', 'Databases', 'Scalability', 'Architecture', 'Big Data'],
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    description: 'The definitive guide to the architecture of data systems. Learn how to navigate the diverse landscape of databases, stream processing, batch computing, and consensus protocols.',
    rating: 4.9,
    reviewCount: 428,
    isAvailable: true,
    availableCopies: 8,
    totalCopies: 12,
    format: 'ebook',
    isFeatured: true,
    isTrending: true,
    difficulty: 'Advanced',
    locationShelf: 'CS-Tier-04B',
    edition: '2nd Revised Edition',
    excerpt: 'Data is at the center of many challenges in system design today. Difficult issues need to be figured out, such as scalability, consistency, reliability, efficiency, and maintainability.',
    tableOfContents: [
      { title: 'Chapter 1: Reliable, Scalable, and Maintainable Applications', page: 1 },
      { title: 'Chapter 2: Data Models and Query Languages', page: 35 },
      { title: 'Chapter 3: Storage and Retrieval Mechanisms', page: 72 },
      { title: 'Chapter 4: Replication and Consensus Protocols', page: 120 },
      { title: 'Chapter 5: Stream and Batch Processing at Scale', page: 180 }
    ],
    chapters: [
      {
        id: 'chap-1',
        title: 'Chapter 1: Reliable, Scalable, and Maintainable Applications',
        pageNumber: 1,
        content: `Today, many applications are data-intensive, as opposed to compute-intensive. Raw CPU power is rarely a limiting factor for these applications—bigger problems are usually the amount of data, the complexity of data, and the speed at which it is changing.

A data-intensive application is typically built from standard building blocks that provide commonly needed functionality. For example, many applications need to:
1. Store data so that they, or another application, can find it again later (databases)
2. Remember the result of an expensive operation to speed up reads (caches)
3. Allow users to search data by keyword or filter it in various ways (search indexes)
4. Send a message to another process, to be handled asynchronously (stream processing)
5. Periodically crunch a large chunk of accumulated data (batch processing)

When building an application, we still need to figure out which tools and which approaches are most appropriate for the task at hand.

Three concerns are important in most software systems:
• Reliability: The system should continue to work correctly even in the face of adversity.
• Scalability: As the system grows, there should be reasonable ways of dealing with that growth.
• Maintainability: Over time, many different people will work on the system productively.`
      },
      {
        id: 'chap-2',
        title: 'Chapter 2: Data Models and Query Languages',
        pageNumber: 35,
        content: `Data models are perhaps the most important part of developing software, because they have such a profound effect: not only on how the software is written, but also on how we think about the problem that we are solving.

Most applications are built by layering one data model on top of another. Each layer hides the complexity of the layers below it by providing a clean data model.`
      }
    ]
  },
  {
    id: 'book-2',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    authorBio: 'Known colloquially as Uncle Bob, Robert C. Martin is an American software engineer and author of Agile Software Guide.',
    isbn: '978-0132350884',
    publisher: 'Prentice Hall',
    publishYear: 2021,
    pages: 464,
    language: 'English',
    category: 'Programming',
    tags: ['Programming', 'Best Practices', 'Software Engineering', 'Refactoring', 'Clean Architecture'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=800&q=80',
    description: 'Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees. Master meaningful naming, small functions, unit testing, and refactoring techniques.',
    rating: 4.8,
    reviewCount: 512,
    isAvailable: true,
    availableCopies: 14,
    totalCopies: 15,
    format: 'ebook',
    isFeatured: true,
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'CS-Tier-01A',
    tableOfContents: [
      { title: 'Chapter 1: Clean Code and Craftsmanship', page: 1 },
      { title: 'Chapter 2: Meaningful Names', page: 17 },
      { title: 'Chapter 3: Functions Do One Thing', page: 41 },
      { title: 'Chapter 4: Comments and Formatting', page: 75 }
    ],
    chapters: [
      {
        id: 'chap-cc-1',
        title: 'Chapter 1: Clean Code and Craftsmanship',
        pageNumber: 1,
        content: `You are reading this book for two reasons. First, you are a programmer. Second, you want to be a better programmer. Good. We need better programmers.

What is clean code?
Bjarne Stroustrup, inventor of C++: "I like my code to be elegant and efficient. The logic should be straightforward to make it hard for bugs to hide, the dependencies minimal to ease maintenance, error handling complete according to an articulated strategy, and performance close to optimal so as not to tempt people to make code messy with unprincipled optimizations. Clean code does one thing well."`
      },
      {
        id: 'chap-cc-2',
        title: 'Chapter 2: Meaningful Names',
        pageNumber: 17,
        content: `Names are everywhere in software. We name our variables, our functions, our arguments, classes, and packages. Because we do so much of it, we'd better do it well.

Rule 1: Use Intention-Revealing Names.
The name of a variable, function, or class should answer all the big questions. It should tell you why it exists, what it does, and how it is used.`
      }
    ]
  },
  {
    id: 'book-3',
    title: 'The Pragmatic Programmer: 20th Anniversary Edition',
    author: 'David Thomas & Andrew Hunt',
    authorBio: 'Pioneers of the Agile movement and software architecture consultants.',
    isbn: '978-0135957059',
    publisher: 'Addison-Wesley',
    publishYear: 2023,
    pages: 352,
    language: 'English',
    category: 'Programming',
    tags: ['Career', 'Productivity', 'Agile', 'Software Craftsmanship', 'System Design'],
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    description: 'Straight from the programming trenches, The Pragmatic Programmer cuts through the increasing specialization and technicalities of modern development to examine the core process.',
    rating: 4.9,
    reviewCount: 380,
    isAvailable: true,
    availableCopies: 6,
    totalCopies: 10,
    format: 'ebook',
    isFeatured: true,
    isNewArrival: true,
    difficulty: 'Intermediate',
    locationShelf: 'CS-Tier-02C',
    chapters: [
      {
        id: 'chap-prag-1',
        title: 'Chapter 1: A Pragmatic Philosophy',
        pageNumber: 1,
        content: `What distinguishes Pragmatic Programmers? We think beyond the immediate problem, always trying to place it in its larger context. We take responsibility for everything we do.

Tip 1: Care About Your Craft.
Tip 2: Think! About Your Work. Turn off the autopilot and take control.`
      }
    ]
  },
  {
    id: 'book-4',
    title: 'Artificial Intelligence: A Modern Approach (4th Edition)',
    author: 'Stuart Russell & Peter Norvig',
    authorBio: 'Stuart Russell is Professor of Computer Science at UC Berkeley. Peter Norvig was Director of Research at Google.',
    isbn: '978-0134610993',
    publisher: 'Pearson',
    publishYear: 2023,
    pages: 1152,
    language: 'English',
    category: 'Technology',
    tags: ['AI', 'Machine Learning', 'Deep Learning', 'Search Algorithms', 'Robotics', 'NLP'],
    coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    description: 'The most comprehensive, up-to-date introduction to the theory and practice of artificial intelligence. Covers probabilistic reasoning, deep learning, computer vision, and safety.',
    rating: 4.9,
    reviewCount: 610,
    isAvailable: true,
    availableCopies: 5,
    totalCopies: 8,
    format: 'ebook',
    isFeatured: true,
    isTrending: true,
    difficulty: 'Advanced',
    locationShelf: 'AI-Lab-01',
    chapters: [
      {
        id: 'chap-ai-1',
        title: 'Chapter 1: Introduction to Rational Agents',
        pageNumber: 1,
        content: `An intelligent agent perceives its environment through sensors and acts upon that environment through actuators. Rationality is not omniscience. Rational behavior maximizes expected performance.`
      }
    ]
  },
  {
    id: 'book-5',
    title: 'Practical Malware Analysis and Incident Response',
    author: 'Michael Sikorski & Andrew Honig',
    authorBio: 'Cybersecurity investigators and defensive engineering specialists.',
    isbn: '978-1593272906',
    publisher: 'No Starch Press',
    publishYear: 2022,
    pages: 672,
    language: 'English',
    category: 'Technology',
    tags: ['Cybersecurity', 'Reverse Engineering', 'Malware', 'Disassembly', 'Security'],
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    description: 'A hands-on guide to dissecting malicious software. Learn static and dynamic analysis, x86 disassembly with IDA Pro, Ghidra, kernel debugging, and rootkit detection.',
    rating: 4.9,
    reviewCount: 295,
    isAvailable: true,
    availableCopies: 4,
    totalCopies: 6,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Advanced',
    locationShelf: 'SEC-Vault-03',
    chapters: [
      {
        id: 'chap-sec-1',
        title: 'Chapter 1: Safe Lab Setup and Basic Static Techniques',
        pageNumber: 1,
        content: `Malware analysis is the art of dissecting malicious binaries to understand their provenance, payload, and network communication signatures.`
      }
    ]
  },
  {
    id: 'book-6',
    title: 'The Web Application Hacker’s Handbook',
    author: 'Dafydd Stuttard & Marcus Pinto',
    authorBio: 'Founders of PortSwigger Web Security and creators of Burp Suite.',
    isbn: '978-1118026472',
    publisher: 'Wiley',
    publishYear: 2021,
    pages: 912,
    language: 'English',
    category: 'Technology',
    tags: ['AppSec', 'Penetration Testing', 'OWASP', 'Web Security', 'Burp Suite'],
    coverUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    description: 'Master practical web security vulnerability discovery. Deep dives into authentication bypasses, SQL injection, cross-site scripting (XSS), OAuth misconfigurations, and CSRF.',
    rating: 4.8,
    reviewCount: 340,
    isAvailable: true,
    availableCopies: 7,
    totalCopies: 10,
    format: 'ebook',
    difficulty: 'Intermediate',
    locationShelf: 'SEC-Vault-01',
    chapters: [
      {
        id: 'chap-wahh-1',
        title: 'Chapter 1: Modern Web Application Security Architecture',
        pageNumber: 1,
        content: `The core defense model relies on robust perimeter validation, cryptographic session governance, and least-privilege role-based access controls.`
      }
    ]
  },
  {
    id: 'book-7',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits',
    author: 'James Clear',
    authorBio: 'Renowned author and speaker on habit formation, decision making, and continuous improvement.',
    isbn: '978-0735211292',
    publisher: 'Avery',
    publishYear: 2022,
    pages: 320,
    language: 'English',
    category: 'Psychology',
    tags: ['Productivity', 'Psychology', 'Habits', 'Self Improvement', 'Personal Development'],
    coverUrl: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80',
    description: 'No matter your goals, Atomic Habits offers a proven framework for improving every day. Learn how tiny changes can lead to remarkable, compounding results over time.',
    rating: 4.9,
    reviewCount: 1240,
    isAvailable: true,
    availableCopies: 18,
    totalCopies: 20,
    format: 'ebook',
    isFeatured: true,
    isTrending: true,
    difficulty: 'Beginner',
    locationShelf: 'PSY-Self-09',
    chapters: [
      {
        id: 'chap-ah-1',
        title: 'Chapter 1: The Surprising Power of Atomic Habits',
        pageNumber: 1,
        content: `If you can get 1 percent better each day for one year, you'll end up thirty-seven times better by the time you’re done. Your habits shape your identity.`
      }
    ]
  },
  {
    id: 'book-8',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    authorBio: 'Nobel Memorial Prize in Economic Sciences laureate and father of behavioral economics.',
    isbn: '978-0374533557',
    publisher: 'Farrar, Straus and Giroux',
    publishYear: 2021,
    pages: 512,
    language: 'English',
    category: 'Psychology',
    tags: ['Behavioral Economics', 'Cognitive Science', 'Decision Making', 'Psychology'],
    coverUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    description: 'The monumental international bestseller explaining the two systems that drive the way we think: System 1 (fast, intuitive) and System 2 (deliberate, slow).',
    rating: 4.7,
    reviewCount: 890,
    isAvailable: true,
    availableCopies: 12,
    totalCopies: 15,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'PSY-Cog-04',
    chapters: [
      {
        id: 'chap-tfs-1',
        title: 'Chapter 1: Two Systems of the Mind',
        pageNumber: 1,
        content: `System 1 operates automatically and quickly, with little or no effort. System 2 allocates attention to effortful mental operations.`
      }
    ]
  },
  {
    id: 'book-9',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    authorBio: 'Historian, philosopher, and professor at the Department of History at the Hebrew University of Jerusalem.',
    isbn: '978-0062316097',
    publisher: 'Harper',
    publishYear: 2022,
    pages: 464,
    language: 'English',
    category: 'History',
    tags: ['Anthropology', 'Evolution', 'Human History', 'Philosophy', 'Civilization'],
    coverUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80',
    description: 'Explore how an insignificant ape became the ruler of planet Earth. Harari bridges evolutionary biology, economics, and history to examine how shared myths shaped civilizations.',
    rating: 4.8,
    reviewCount: 950,
    isAvailable: true,
    availableCopies: 10,
    totalCopies: 14,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Intermediate',
    locationShelf: 'HIST-Anthro-02',
    chapters: [
      {
        id: 'chap-sap-1',
        title: 'Chapter 1: An Animal of No Significance',
        pageNumber: 1,
        content: `About 70,000 years ago, organisms belonging to the species Homo sapiens started to frame elaborate structures called cultures. The subsequent development is called history.`
      }
    ]
  },
  {
    id: 'book-10',
    title: 'Meditations: A New Translation',
    author: 'Marcus Aurelius',
    authorBio: 'Roman Emperor from 161 to 180 AD and leading Stoic philosopher.',
    isbn: '978-0812968255',
    publisher: 'Modern Library',
    publishYear: 2020,
    pages: 256,
    language: 'English',
    category: 'Literature',
    tags: ['Stoicism', 'Philosophy', 'Ancient Rome', 'Mindfulness', 'Ethics'],
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    description: 'Personal reflections and psychological exercises written by the world’s most powerful man for his own self-guidance, resilience, emotional balance, and duty.',
    rating: 4.9,
    reviewCount: 760,
    isAvailable: true,
    availableCopies: 15,
    totalCopies: 16,
    format: 'ebook',
    difficulty: 'Beginner',
    locationShelf: 'PHIL-Stoic-01',
    chapters: [
      {
        id: 'chap-med-1',
        title: 'Book 2: Morning Reflections',
        pageNumber: 1,
        content: `When you wake up in the morning, tell yourself: The people I deal with today will be meddling, ungrateful, arrogant. But none of them can hurt me.`
      }
    ]
  },
  {
    id: 'book-11',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    authorBio: 'Cognitive scientist and co-founder of the Nielsen Norman Group.',
    isbn: '978-0465050659',
    publisher: 'Basic Books',
    publishYear: 2023,
    pages: 368,
    language: 'English',
    category: 'Engineering',
    tags: ['UX Design', 'Affordances', 'Industrial Design', 'Human-Computer Interaction', 'Usability'],
    coverUrl: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80',
    description: 'Even the smartest among us can feel inept as we try to figure out which switch turns on the lights or whether to push or pull an office door. Discover the fundamentals of human-centered design.',
    rating: 4.8,
    reviewCount: 520,
    isAvailable: true,
    availableCopies: 9,
    totalCopies: 12,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Beginner',
    locationShelf: 'DES-HCI-02',
    chapters: [
      {
        id: 'chap-ux-1',
        title: 'Chapter 1: The Psychopathology of Everyday Things',
        pageNumber: 1,
        content: `Two of the most important characteristics of good design are discoverability and understanding. Affordances and signifiers guide natural human behavior.`
      }
    ]
  },
  {
    id: 'book-12',
    title: 'Refactoring UI: The Practical Guide',
    author: 'Adam Wathan & Steve Schoger',
    authorBio: 'Creators of Tailwind CSS and specialized interface design educators.',
    isbn: '978-0998877123',
    publisher: 'Tailwind Labs',
    publishYear: 2022,
    pages: 250,
    language: 'English',
    category: 'Engineering',
    tags: ['UI Design', 'CSS', 'Tailwind', 'Typography', 'Hierarchy', 'Spacing'],
    coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    description: 'A design guide written specifically for developers. Learn how to transform messy wireframes into clean, crisp, production-grade user interfaces using actionable principles.',
    rating: 4.9,
    reviewCount: 680,
    isAvailable: true,
    availableCopies: 11,
    totalCopies: 14,
    format: 'ebook',
    isNewArrival: true,
    difficulty: 'Intermediate',
    locationShelf: 'DES-Front-01',
    chapters: [
      {
        id: 'chap-rf-1',
        title: 'Chapter 1: Starting with Hierarchy and Space',
        pageNumber: 1,
        content: `Design is about establishing clarity, visual rhythm, and visual hierarchy. Don't rely on color alone to convey hierarchy; use font size, weight, and contrast.`
      }
    ]
  },
  {
    id: 'book-13',
    title: 'Python for Data Analysis (3rd Edition)',
    author: 'Wes McKinney',
    authorBio: 'Creator of the Python Pandas data science library.',
    isbn: '978-1098104030',
    publisher: "O'Reilly Media",
    publishYear: 2023,
    pages: 580,
    language: 'English',
    category: 'Programming',
    tags: ['Python', 'Pandas', 'NumPy', 'Data Science', 'Data Wrangling', 'Jupyter'],
    coverUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    description: 'Get complete instructions for manipulating, processing, cleaning, and crunching datasets in Python. Written by Wes McKinney, the main author of the pandas library.',
    rating: 4.8,
    reviewCount: 410,
    isAvailable: true,
    availableCopies: 8,
    totalCopies: 11,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'DATA-Py-02',
    chapters: [
      {
        id: 'chap-pda-1',
        title: 'Chapter 1: Preliminaries and Modern PyData Stack',
        pageNumber: 1,
        content: `Python has become one of the premier programming languages for data analysis and scientific computing due to its rich ecosystem of high-performance libraries.`
      }
    ]
  },
  {
    id: 'book-14',
    title: 'Zero to One: Notes on Startups',
    author: 'Peter Thiel',
    authorBio: 'Co-founder of PayPal, Palantir, and early investor in Facebook, SpaceX, and Stripe.',
    isbn: '978-0804139298',
    publisher: 'Crown Business',
    publishYear: 2021,
    pages: 224,
    language: 'English',
    category: 'Business',
    tags: ['Startups', 'Venture Capital', 'Innovation', 'Strategy', 'Monopoly'],
    coverUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    description: 'Every great business is built on a secret that is hidden from the outside world. Explore how to create vertical progress from 0 to 1 rather than copycat 1 to n.',
    rating: 4.7,
    reviewCount: 820,
    isAvailable: true,
    availableCopies: 10,
    totalCopies: 12,
    format: 'ebook',
    difficulty: 'Beginner',
    locationShelf: 'BIZ-Strat-01',
    chapters: [
      {
        id: 'chap-zto-1',
        title: 'Chapter 1: The Challenge of the Future',
        pageNumber: 1,
        content: `What important truth do very few people agree with you on? The future of progress happens when you build something genuinely novel.`
      }
    ]
  },
  {
    id: 'book-15',
    title: 'Dune (60th Anniversary Deluxe Edition)',
    author: 'Frank Herbert',
    authorBio: 'Legendary science fiction author and ecological journalist.',
    isbn: '978-0441172719',
    publisher: 'Ace Books',
    publishYear: 2023,
    pages: 688,
    language: 'English',
    category: 'Fiction',
    tags: ['Sci-Fi', 'Classics', 'Space Opera', 'Ecology', 'Politics'],
    coverUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
    description: 'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the spice melange.',
    rating: 4.9,
    reviewCount: 1540,
    isAvailable: true,
    availableCopies: 14,
    totalCopies: 18,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Intermediate',
    locationShelf: 'FIC-Sci-01',
    chapters: [
      {
        id: 'chap-dune-1',
        title: 'Chapter 1: A Beginning is the Time for Taking Gentle Care',
        pageNumber: 1,
        content: `In the week before their departure to Arrakis, when all the final scurrying about had reached a nearly unbearable frenzy, an old crone came to visit the mother of the boy, Paul.`
      }
    ]
  },
  {
    id: 'book-16',
    title: 'Astrophysics for People in a Hurry',
    author: 'Neil deGrasse Tyson',
    authorBio: 'Astrophysicist and Director of the Hayden Planetarium.',
    isbn: '978-0393609394',
    publisher: 'W. W. Norton',
    publishYear: 2021,
    pages: 224,
    language: 'English',
    category: 'Science',
    tags: ['Astronomy', 'Cosmology', 'Physics', 'Quantum Mechanics', 'Space'],
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    description: 'What is the nature of space and time? How do we fit within the universe? Neil deGrasse Tyson brings the cosmic mysteries down to Earth concisely and clearly.',
    rating: 4.8,
    reviewCount: 670,
    isAvailable: true,
    availableCopies: 9,
    totalCopies: 12,
    format: 'ebook',
    isNewArrival: true,
    difficulty: 'Beginner',
    locationShelf: 'SCI-Astro-04',
    chapters: [
      {
        id: 'chap-astro-1',
        title: 'Chapter 1: The Greatest Story Ever Told',
        pageNumber: 1,
        content: `In the beginning, nearly fourteen billion years ago, all the space and all the matter and all the energy of the known universe was contained in a volume less than one-trillionth the size of the period that ends this sentence.`
      }
    ]
  },
  {
    id: 'book-17',
    title: 'Make It Stick: The Science of Successful Learning',
    author: 'Peter C. Brown & Henry L. Roediger',
    authorBio: 'Cognitive psychologists and cognitive science researchers at Washington University.',
    isbn: '978-0674729018',
    publisher: 'Belknap Press',
    publishYear: 2023,
    pages: 336,
    language: 'English',
    category: 'Education',
    tags: ['Learning Science', 'Pedagogy', 'Memory', 'Cognitive Retention', 'Education'],
    coverUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    description: 'To most of us, learning comes down to rote memorization and rereading. Cognitive psychology proves these habits are largely wasted effort. Learn retrieval practice, spaced repetition, and interleaving.',
    rating: 4.88,
    reviewCount: 490,
    isAvailable: true,
    availableCopies: 12,
    totalCopies: 15,
    format: 'ebook',
    isFeatured: true,
    isNewArrival: true,
    difficulty: 'Beginner',
    locationShelf: 'EDU-Ped-01',
    chapters: [
      {
        id: 'chap-mis-1',
        title: 'Chapter 1: Learning is Misunderstood',
        pageNumber: 1,
        content: `Empirical research shows that the most effective learning strategies are counterintuitive. When learning is harder, it produces deeper understanding and longer retention.`
      }
    ]
  },
  {
    id: 'book-18',
    title: 'Mindset: The New Psychology of Success',
    author: 'Carol S. Dweck',
    authorBio: 'Lewis and Virginia Eaton Professor of Psychology at Stanford University.',
    isbn: '978-0345472328',
    publisher: 'Ballantine Books',
    publishYear: 2022,
    pages: 320,
    language: 'English',
    category: 'Education',
    tags: ['Growth Mindset', 'Psychology', 'Education', 'Child Development', 'Motivation'],
    coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    description: 'After decades of research, world-renowned Stanford University psychologist Carol S. Dweck discovered a simple but groundbreaking idea: the power of mindset.',
    rating: 4.82,
    reviewCount: 780,
    isAvailable: true,
    availableCopies: 10,
    totalCopies: 12,
    format: 'ebook',
    difficulty: 'Beginner',
    locationShelf: 'EDU-Mind-03',
    chapters: [
      {
        id: 'chap-mind-1',
        title: 'Chapter 1: The Mindsets',
        pageNumber: 1,
        content: `In a fixed mindset, people believe their basic qualities, like their intelligence or talent, are simply fixed traits. In a growth mindset, people believe that their most basic abilities can be developed through dedication and hard work.`
      }
    ]
  },
  {
    id: 'book-19',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    authorBio: 'American novelist widely known for her Pulitzer Prize-winning masterpiece.',
    isbn: '978-0060935467',
    publisher: 'Harper Perennial',
    publishYear: 2020,
    pages: 336,
    language: 'English',
    category: 'Literature',
    tags: ['American Literature', 'Classics', 'Pulitzer Prize', 'Justice', 'Moral Growth'],
    coverUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80',
    description: 'A timeless, unforgettable masterpiece of empathy, innocence, racial justice, and moral courage in the American Deep South.',
    rating: 4.95,
    reviewCount: 2100,
    isAvailable: true,
    availableCopies: 20,
    totalCopies: 22,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Beginner',
    locationShelf: 'LIT-Amer-01',
    chapters: [
      {
        id: 'chap-mock-1',
        title: 'Chapter 1: Maycomb Was an Old Town',
        pageNumber: 1,
        content: `Maycomb was an old town, but it was a tired old town when I first knew it. In rainy weather the streets turned to red slop; grass grew on the sidewalks, the courthouse sagged in the square.`
      }
    ]
  },
  {
    id: 'book-20',
    title: '1984 (Centennial Collector’s Edition)',
    author: 'George Orwell',
    authorBio: 'English novelist, essayist, and critic famous for Animal Farm and Nineteen Eighty-Four.',
    isbn: '978-0451524935',
    publisher: 'Signet Classic',
    publishYear: 2022,
    pages: 328,
    language: 'English',
    category: 'Fiction',
    tags: ['Dystopian', 'Political Fiction', 'Totalitarianism', 'Classics'],
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
    description: 'Winston Smith toes the Party line, rewriting history to satisfy the Ministry of Truth. With each lie he writes, Winston grows to hate the Party that seeks power for its own sake.',
    rating: 4.91,
    reviewCount: 1890,
    isAvailable: true,
    availableCopies: 16,
    totalCopies: 18,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Intermediate',
    locationShelf: 'FIC-Dyst-02',
    chapters: [
      {
        id: 'chap-1984-1',
        title: 'Chapter 1: The Clock was Striking Thirteen',
        pageNumber: 1,
        content: `It was a bright cold day in April, and the clocks were striking thirteen. Winston Smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors of Victory Mansions.`
      }
    ]
  },
  {
    id: 'book-21',
    title: 'The Hard Thing About Hard Things',
    author: 'Ben Horowitz',
    authorBio: 'Co-founder of Andreessen Horowitz (a16z) and veteran Silicon Valley CEO.',
    isbn: '978-0062273208',
    publisher: 'Harper Business',
    publishYear: 2022,
    pages: 304,
    language: 'English',
    category: 'Business',
    tags: ['Leadership', 'Management', 'Startups', 'Venture Capital', 'Crisis Management'],
    coverUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
    description: 'Ben Horowitz offers essential advice on building and running a startup—practical wisdom for managing the toughest problems that business school doesn’t cover.',
    rating: 4.84,
    reviewCount: 620,
    isAvailable: true,
    availableCopies: 11,
    totalCopies: 14,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'BIZ-Lead-02',
    chapters: [
      {
        id: 'chap-ht-1',
        title: 'Chapter 1: From Communist to Venture Capitalist',
        pageNumber: 1,
        content: `The hard thing isn’t setting a big, hairy, audacious goal. The hard thing is laying people off when you miss the big goal.`
      }
    ]
  },
  {
    id: 'book-22',
    title: 'Structures: Or Why Things Don’t Fall Down',
    author: 'J.E. Gordon',
    authorBio: 'Professor of Materials Science and Biomechanics at the University of Reading.',
    isbn: '978-0306812835',
    publisher: 'Da Capo Press',
    publishYear: 2021,
    pages: 400,
    language: 'English',
    category: 'Engineering',
    tags: ['Structural Engineering', 'Materials Science', 'Physics', 'Mechanics', 'Architecture'],
    coverUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    description: 'An informal, witty, and brilliantly lucid explanation of the fundamental laws of engineering, tensile strength, bridges, skyscrapers, and natural biological structures.',
    rating: 4.89,
    reviewCount: 430,
    isAvailable: true,
    availableCopies: 9,
    totalCopies: 12,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Beginner',
    locationShelf: 'ENG-Struct-01',
    chapters: [
      {
        id: 'chap-struct-1',
        title: 'Chapter 1: The Structures in Our Lives',
        pageNumber: 1,
        content: `A structure is any assemblage of materials which is intended to sustain loads. The principles governing how a bone, a suspension bridge, or an airplane wing bears stress are unified.`
      }
    ]
  },
  {
    id: 'book-23',
    title: 'Cosmos',
    author: 'Carl Sagan',
    authorBio: 'Renowned astronomer, planetary scientist, and Pulitzer Prize-winning author.',
    isbn: '978-0345539434',
    publisher: 'Ballantine Books',
    publishYear: 2021,
    pages: 432,
    language: 'English',
    category: 'Science',
    tags: ['Cosmology', 'Space Exploration', 'Planetary Science', 'Philosophy', 'Physics'],
    coverUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
    description: 'The definitive classic on science, civilization, and the universe. Sagan explores fifteen billion years of cosmic evolution that transformed matter into consciousness.',
    rating: 4.96,
    reviewCount: 1650,
    isAvailable: true,
    availableCopies: 15,
    totalCopies: 18,
    format: 'ebook',
    isFeatured: true,
    difficulty: 'Beginner',
    locationShelf: 'SCI-Cosmo-01',
    chapters: [
      {
        id: 'chap-cos-1',
        title: 'Chapter 1: The Shores of the Cosmic Ocean',
        pageNumber: 1,
        content: `The Cosmos is all that is or was or ever will be. Our feeblest contemplations of the Cosmos stir us—there is a tingling in the spine, a catch in the voice, a faint sensation, as if a distant memory, of falling from a height. We know we are approaching the greatest of mysteries.`
      }
    ]
  },
  {
    id: 'book-24',
    title: 'Guns, Germs, and Steel: The Fates of Human Societies',
    author: 'Jared Diamond',
    authorBio: 'Professor of Geography at UCLA and Pulitzer Prize recipient.',
    isbn: '978-0393354324',
    publisher: 'W. W. Norton',
    publishYear: 2022,
    pages: 528,
    language: 'English',
    category: 'History',
    tags: ['World History', 'Biogeography', 'Civilization', 'Anthropology', 'Ecology'],
    coverUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80',
    description: 'A groundbreaking synthesis of geography, biology, ecology, and linguistics that explains why Eurasian peoples conquered and dominated world development.',
    rating: 4.81,
    reviewCount: 890,
    isAvailable: true,
    availableCopies: 11,
    totalCopies: 14,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'HIST-Bio-03',
    chapters: [
      {
        id: 'chap-ggs-1',
        title: 'Chapter 1: Yali’s Question',
        pageNumber: 1,
        content: `Why did wealth and power become distributed as they now are, rather than in some other way? Differences between peoples’ environments, not biological differences, dictated historical trajectories.`
      }
    ]
  },
  {
    id: 'book-25',
    title: 'Introduction to Algorithms (CLRS, 4th Edition)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest & Clifford Stein',
    authorBio: 'Leading computer science professors from Dartmouth College, MIT, and Columbia University.',
    isbn: '978-0262046305',
    publisher: 'MIT Press',
    publishYear: 2022,
    pages: 1312,
    language: 'English',
    category: 'Programming',
    tags: ['Algorithms', 'Data Structures', 'Graph Theory', 'Dynamic Programming', 'Computer Science'],
    coverUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80',
    description: 'The authoritative comprehensive textbook covering asymptotic notation, sorting, data structures, dynamic programming, greedy algorithms, graph algorithms, and NP-completeness.',
    rating: 4.9,
    reviewCount: 1120,
    isAvailable: true,
    availableCopies: 7,
    totalCopies: 10,
    format: 'physical',
    isFeatured: true,
    difficulty: 'Advanced',
    locationShelf: 'CS-Alg-01A',
    chapters: [
      {
        id: 'chap-clrs-1',
        title: 'Chapter 1: The Role of Algorithms in Computing',
        pageNumber: 1,
        content: 'An algorithm is any well-defined computational procedure that takes some value, or set of values, as input and produces some value, or set of values, as output. Algorithms are the core technology behind modern computing systems.'
      }
    ]
  },
  {
    id: 'book-26',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson & John Vlissides',
    authorBio: 'Collectively known as the Gang of Four, pioneers in object-oriented software engineering.',
    isbn: '978-0201633610',
    publisher: 'Addison-Wesley Professional',
    publishYear: 1994,
    pages: 395,
    language: 'English',
    category: 'Programming',
    tags: ['Design Patterns', 'OOP', 'Software Architecture', 'Engineering'],
    coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    description: 'The classic catalog of 23 creational, structural, and behavioral software design patterns that enable flexible, maintainable, and reusable object-oriented systems.',
    rating: 4.8,
    reviewCount: 940,
    isAvailable: true,
    availableCopies: 5,
    totalCopies: 8,
    format: 'ebook',
    difficulty: 'Intermediate',
    locationShelf: 'CS-Arch-02B',
    chapters: [
      {
        id: 'chap-gof-1',
        title: 'Chapter 1: Introduction to Design Patterns',
        pageNumber: 1,
        content: 'Designing object-oriented software is hard, and designing reusable object-oriented software is even harder. Favor object composition over class inheritance and program to an interface, not an implementation.'
      }
    ]
  },
  {
    id: 'book-27',
    title: 'Deep Learning',
    author: 'Ian Goodfellow, Yoshua Bengio & Aaron Courville',
    authorBio: 'Renowned AI researchers and Turing Award laureate Yoshua Bengio.',
    isbn: '978-0262035613',
    publisher: 'MIT Press',
    publishYear: 2016,
    pages: 800,
    language: 'English',
    category: 'Technology',
    tags: ['Deep Learning', 'Neural Networks', 'AI', 'Machine Learning', 'Math'],
    coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    description: 'Foundational mathematical and conceptual introduction to deep feedforward networks, convolutional networks, sequence modeling, optimization, and representation learning.',
    rating: 4.85,
    reviewCount: 780,
    isAvailable: true,
    availableCopies: 4,
    totalCopies: 6,
    format: 'pdf',
    isFeatured: true,
    difficulty: 'Advanced',
    locationShelf: 'AI-ML-03A',
    chapters: [
      {
        id: 'chap-dl-1',
        title: 'Chapter 1: Introduction to Deep Learning',
        pageNumber: 1,
        content: 'The true challenge to artificial intelligence proved to be solving tasks that are easy for people to perform but hard for people to describe formally. Deep learning solves this central problem in representation learning.'
      }
    ]
  },
  {
    id: 'book-28',
    title: 'Database System Concepts (7th Edition)',
    author: 'Abraham Silberschatz, Henry F. Korth & S. Sudarshan',
    authorBio: 'Professors of Computer Science at Yale University, Lehigh University, and IIT Bombay.',
    isbn: '978-0078022159',
    publisher: 'McGraw-Hill Education',
    publishYear: 2019,
    pages: 1376,
    language: 'English',
    category: 'Technology',
    tags: ['Databases', 'SQL', 'Transactions', 'Normalization', 'Indexing'],
    coverUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    description: 'Standard university textbook covering relational models, SQL, ER design, query optimization, transaction concurrency control, recovery, and distributed databases.',
    rating: 4.75,
    reviewCount: 640,
    isAvailable: true,
    availableCopies: 9,
    totalCopies: 12,
    format: 'physical',
    difficulty: 'Intermediate',
    locationShelf: 'CS-DB-01C',
    chapters: [
      {
        id: 'chap-db-1',
        title: 'Chapter 1: Database Systems Overview',
        pageNumber: 1,
        content: 'A database-management system (DBMS) is a collection of interrelated data and a set of programs to access those data. Its primary goal is to store and retrieve database information conveniently and efficiently.'
      }
    ]
  },
  {
    id: 'book-29',
    title: 'Operating System Concepts (10th Edition)',
    author: 'Abraham Silberschatz, Peter Baer Galvin & Greg Gagne',
    authorBio: 'Distinguished authors of the classic Dinosaur Book on operating systems.',
    isbn: '978-1119456339',
    publisher: 'Wiley',
    publishYear: 2018,
    pages: 1040,
    language: 'English',
    category: 'Engineering',
    tags: ['Operating Systems', 'Processes', 'Memory Management', 'Concurrency', 'Linux'],
    coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    description: 'Explains OS architecture, process scheduling, deadlocks, virtual memory, file systems, I/O subsystems, and security across modern Linux, Windows, and mobile kernels.',
    rating: 4.72,
    reviewCount: 530,
    isAvailable: true,
    availableCopies: 6,
    totalCopies: 8,
    format: 'physical',
    difficulty: 'Intermediate',
    locationShelf: 'ENG-OS-02A',
    chapters: [
      {
        id: 'chap-os-1',
        title: 'Chapter 1: What Operating Systems Do',
        pageNumber: 1,
        content: 'An operating system manages computer hardware, provides a basis for application programs, and acts as an intermediary between the computer user and the hardware.'
      }
    ]
  },
  {
    id: 'book-30',
    title: 'Computer Networking: A Top-Down Approach (8th Edition)',
    author: 'James F. Kurose & Keith W. Ross',
    authorBio: 'Professors at UMass Amherst and NYU Abu Dhabi specializing in internet protocols.',
    isbn: '978-0136681557',
    publisher: 'Pearson',
    publishYear: 2021,
    pages: 800,
    language: 'English',
    category: 'Technology',
    tags: ['Networking', 'TCP/IP', 'HTTP', 'DNS', 'Security'],
    coverUrl: 'https://images.unsplash.com/photo-1544197151-b959a5848b0c?auto=format&fit=crop&w=800&q=80',
    description: 'Accessible top-down journey through application layer (HTTP, DNS), transport (TCP/UDP), network routing (IP, BGP), link layer, wireless networks, and cybersecurity.',
    rating: 4.82,
    reviewCount: 615,
    isAvailable: true,
    availableCopies: 8,
    totalCopies: 10,
    format: 'ebook',
    difficulty: 'Intermediate',
    locationShelf: 'NET-Top-01',
    chapters: [
      {
        id: 'chap-net-1',
        title: 'Chapter 1: Computer Networks and the Internet',
        pageNumber: 1,
        content: 'The Internet is a vast computer network connecting billions of computing devices throughout the world through communication links and packet switches.'
      }
    ]
  },
  {
    id: 'book-31',
    title: 'Clean Architecture: A Craftsman’s Guide to Software Structure',
    author: 'Robert C. Martin',
    authorBio: 'Software engineer, author, and co-author of the Agile Manifesto.',
    isbn: '978-0134494166',
    publisher: 'Pearson',
    publishYear: 2017,
    pages: 432,
    language: 'English',
    category: 'Programming',
    tags: ['Clean Architecture', 'SOLID', 'Software Design', 'Microservices'],
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&w=800&q=80',
    description: 'Practical universal rules of software architecture including SOLID principles, component cohesion, boundary isolation, and keeping business rules independent of frameworks and databases.',
    rating: 4.84,
    reviewCount: 820,
    isAvailable: true,
    availableCopies: 10,
    totalCopies: 12,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Intermediate',
    locationShelf: 'CS-Arch-01A',
    chapters: [
      {
        id: 'chap-ca-1',
        title: 'Chapter 1: What Is Design and Architecture?',
        pageNumber: 1,
        content: 'The goal of software architecture is to minimize the human resources required to build and maintain the required system.'
      }
    ]
  },
  {
    id: 'book-32',
    title: 'Deep Work: Rules for Focused Success in a Distracted World',
    author: 'Cal Newport',
    authorBio: 'Associate Professor of Computer Science at Georgetown University and author.',
    isbn: '978-1455586691',
    publisher: 'Grand Central Publishing',
    publishYear: 2016,
    pages: 304,
    language: 'English',
    category: 'Education',
    tags: ['Focus', 'Productivity', 'Study Skills', 'Self-Growth'],
    coverUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    description: 'A practical framework for cultivating deep, distraction-free concentration to master hard academic and creative skills rapidly.',
    rating: 4.78,
    reviewCount: 950,
    isAvailable: true,
    availableCopies: 7,
    totalCopies: 9,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Beginner',
    locationShelf: 'EDU-Focus-02',
    chapters: [
      {
        id: 'chap-dw-1',
        title: 'Chapter 1: Deep Work Is Valuable',
        pageNumber: 1,
        content: 'To remain valuable in our economy, you must master the art of quickly learning complicated things. This task requires deep work.'
      }
    ]
  },
  {
    id: 'book-33',
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    authorBio: 'Theoretical physicist, cosmologist, and Director of Research at Cambridge.',
    isbn: '978-0553380163',
    publisher: 'Bantam Books',
    publishYear: 1998,
    pages: 212,
    language: 'English',
    category: 'Science',
    tags: ['Physics', 'Cosmology', 'Black Holes', 'Quantum Mechanics', 'Space'],
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    description: 'A landmark journey through the Big Bang, black holes, light cones, spacetime curvature, and the search for a unified theory of the universe.',
    rating: 4.83,
    reviewCount: 1450,
    isAvailable: true,
    availableCopies: 11,
    totalCopies: 14,
    format: 'ebook',
    difficulty: 'Beginner',
    locationShelf: 'SCI-Phys-03',
    chapters: [
      {
        id: 'chap-bht-1',
        title: 'Chapter 1: Our Picture of the Universe',
        pageNumber: 1,
        content: 'We live in a strange and wonderful universe. Its age, size, violence, and beauty require extraordinary imagination to appreciate.'
      }
    ]
  },
  {
    id: 'book-34',
    title: 'The Lean Startup',
    author: 'Eric Ries',
    authorBio: 'Entrepreneur and author pioneering the Lean Startup methodology.',
    isbn: '978-0307887894',
    publisher: 'Crown Currency',
    publishYear: 2011,
    pages: 336,
    language: 'English',
    category: 'Business',
    tags: ['Startups', 'Entrepreneurship', 'MVP', 'Product Management'],
    coverUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
    description: 'How modern entrepreneurs use validated learning, minimum viable products (MVPs), and build-measure-learn loops to launch sustainable businesses.',
    rating: 4.68,
    reviewCount: 730,
    isAvailable: true,
    availableCopies: 6,
    totalCopies: 8,
    format: 'ebook',
    difficulty: 'Beginner',
    locationShelf: 'BUS-Start-04',
    chapters: [
      {
        id: 'chap-ls-1',
        title: 'Chapter 1: Start',
        pageNumber: 1,
        content: 'Startup success is not a consequence of good genes or being in the right place at the right time. Startup success can be engineered by following the right process.'
      }
    ]
  },
  {
    id: 'book-35',
    title: 'Software Engineering: A Practitioner’s Approach (9th Edition)',
    author: 'Roger S. Pressman & Bruce R. Maxim',
    authorBio: 'Renowned software engineering educators and researchers.',
    isbn: '978-1259872976',
    publisher: 'McGraw-Hill Education',
    publishYear: 2019,
    pages: 704,
    language: 'English',
    category: 'Engineering',
    tags: ['Software Engineering', 'SDLC', 'Testing', 'Agile', 'Requirements'],
    coverUrl: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80',
    description: 'Comprehensive guide to software process models, requirements engineering, architectural design, quality assurance, testing strategies, and project management.',
    rating: 4.65,
    reviewCount: 410,
    isAvailable: true,
    availableCopies: 5,
    totalCopies: 8,
    format: 'physical',
    difficulty: 'Intermediate',
    locationShelf: 'ENG-SE-01B',
    chapters: [
      {
        id: 'chap-se-1',
        title: 'Chapter 1: Software and Software Engineering',
        pageNumber: 1,
        content: 'Software is both a product and a vehicle for delivering a product. Engineering discipline ensures software remains dependable, usable, and maintainable at scale.'
      }
    ]
  },
  {
    id: 'book-36',
    title: 'You Don’t Know JS Yet: Get Started',
    author: 'Kyle Simpson',
    authorBio: 'Open-web evangelist, JavaScript educator, and speaker.',
    isbn: '978-1098124045',
    publisher: "O'Reilly Media / Independently Published",
    publishYear: 2020,
    pages: 145,
    language: 'English',
    category: 'Programming',
    tags: ['JavaScript', 'Web Development', 'Frontend', 'Programming'],
    coverUrl: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&w=800&q=80',
    description: 'Deep concise dive into the core mechanisms of JavaScript—scope, closures, prototypes, and async behavior—ideal for modern web and React Native developers.',
    rating: 4.86,
    reviewCount: 685,
    isAvailable: true,
    availableCopies: 12,
    totalCopies: 15,
    format: 'ebook',
    isTrending: true,
    difficulty: 'Beginner',
    locationShelf: 'CS-Web-03C',
    chapters: [
      {
        id: 'chap-ydk-1',
        title: 'Chapter 1: What Is JavaScript?',
        pageNumber: 1,
        content: 'JavaScript is a multi-paradigm language supporting procedural, object-oriented, and functional programming styles across browsers, servers, and mobile runtimes.'
      }
    ]
  }
];

export const CATEGORIES = [
  'All Categories',
  'Technology',
  'Programming',
  'Science',
  'Business',
  'Education',
  'Literature',
  'Fiction',
  'History',
  'Psychology',
  'Engineering'
];
