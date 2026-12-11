import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  BookOpen,
  Upload,
  Image as ImageIcon,
  FileText,
  CheckCircle2,
  Calendar,
  Sparkles,
  Save,
  Send,
  Clock,
  Eye,
  Globe,
  Tag,
  Hash,
  Layers,
  Building,
  User,
  Users,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Plus,
  Trash2,
  Bookmark,
  Sliders,
  Compass,
  Search,
  BookCheck,
  FileSpreadsheet,
  History,
  RotateCcw,
  GitCommit,
  FileDiff,
  ArrowRight,
  ShieldCheck,
  Clock3,
  UserCheck,
  Edit3
} from 'lucide-react';
import { Book, BookStatus, BookVersion } from '../../types';
import { CATEGORIES } from '../../data/mockBooks';

interface AdminAddBookSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookData: Omit<Book, 'id'> | Book, actionType: 'draft' | 'publish' | 'schedule') => void;
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  initialBook?: Book | null;
}

const COVER_PRESETS = [
  {
    name: 'CS / Algorithms',
    url: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mathematics',
    url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Quantum Physics',
    url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Business & Finance',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Design & Architecture',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Philosophy & Ethics',
    url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80'
  }
];

const READING_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Undergraduate',
  'Graduate / Scholar',
  'High School (AP)',
  'Professional / Practitioner'
];

const POPULAR_TAGS = [
  'Algorithms', 'Distributed Systems', 'Machine Learning', 'Artificial Intelligence',
  'Data Structures', 'Microservices', 'Quantum Computing', 'Linear Algebra',
  'Game Theory', 'UX Design', 'Economics', 'Cognitive Science', 'Open Access',
  'Standard Textbook', 'Peer Reviewed'
];

const CHANGE_NOTE_PRESETS = [
  'Updated cover artwork and high-res preview plates',
  'Corrected ISBN-13 and academic publisher records',
  'Adjusted shelf call number and inventory counts',
  'Revised syllabus abstract, SEO metadata and keywords',
  'Updated digital e-book asset and format specifications',
  'Restored previous bibliographic revision snapshot'
];

export const AdminAddBookSlideOver: React.FC<AdminAddBookSlideOverProps> = ({
  isOpen,
  onClose,
  onSave,
  onShowToast,
  initialBook
}) => {
  const isEditMode = !!initialBook;

  // Navigation active tab
  const [activeSection, setActiveSection] = useState('info');

  // Form State: 1. Book Information
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [isbn, setIsbn] = useState('');
  const [author, setAuthor] = useState('');
  const [coAuthors, setCoAuthors] = useState<string[]>([]);
  const [newCoAuthorInput, setNewCoAuthorInput] = useState('');
  const [publisher, setPublisher] = useState('Oxford Academic Press');
  const [publicationDate, setPublicationDate] = useState(new Date().toISOString().split('T')[0]);
  const [publishYear, setPublishYear] = useState<number>(new Date().getFullYear());
  const [edition, setEdition] = useState('1st Edition');
  const [language, setLanguage] = useState('English');
  const [pages, setPages] = useState<number>(320);

  // Form State: 2. Classification
  const [category, setCategory] = useState('Technology');
  const [subcategory, setSubcategory] = useState('Distributed Systems');
  const [tags, setTags] = useState<string[]>(['Distributed Systems', 'Computer Science']);
  const [newTagInput, setNewTagInput] = useState('');
  const [subject, setSubject] = useState('QA76.9 .D5 (Computer Science)');
  const [readingLevel, setReadingLevel] = useState('Advanced');

  // Form State: 3. Media
  const [coverUrl, setCoverUrl] = useState(COVER_PRESETS[0].url);
  const [previewImages, setPreviewImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80'
  ]);
  const [newPreviewUrl, setNewPreviewUrl] = useState('');
  const [digitalFileUrl, setDigitalFileUrl] = useState('https://example.com/books/sample-volume.pdf');
  const [digitalFileName, setDigitalFileName] = useState('distributed-raft-consensus.pdf');
  const [digitalFileSize, setDigitalFileSize] = useState('14.2 MB');
  const [samplePages, setSamplePages] = useState<string[]>([
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
  ]);
  const [newSamplePageUrl, setNewSamplePageUrl] = useState('');

  // Form State: 4. Description
  const [shortDescription, setShortDescription] = useState(
    'A rigorous architectural guide to state machine replication, consensus proofs, and fault-tolerant computing.'
  );
  const [description, setDescription] = useState(
    'This comprehensive volume explores practical distributed consensus protocols, contrasting Paxos and Raft with detailed execution models. Ideal for graduate students, infrastructure engineers, and systems architects looking to implement deterministic cluster replication.'
  );
  const [authorBio, setAuthorBio] = useState(
    'Principal Research Scientist in Distributed Systems with over 15 years of industry leadership in cloud infrastructure and cluster consensus.'
  );

  // Form State: 5. Availability
  const [availabilityType, setAvailabilityType] = useState<'physical' | 'digital' | 'both'>('both');
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [totalCopies, setTotalCopies] = useState<number>(8);
  const [availableCopies, setAvailableCopies] = useState<number>(8);
  const [locationShelf, setLocationShelf] = useState('CS-Stacks-04B');
  const [format, setFormat] = useState<'ebook' | 'physical' | 'audiobook' | 'pdf'>('ebook');

  // Form State: 6. SEO
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywords, setKeywords] = useState<string[]>(['consensus', 'raft', 'algorithms', 'distributed systems']);
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [slug, setSlug] = useState('');
  const [isAutoSlug, setIsAutoSlug] = useState(true);

  // Form State: 7. Version Control & Audit
  const [currentVersionNumber, setCurrentVersionNumber] = useState<number>(1);
  const [lastModifiedBy, setLastModifiedBy] = useState<string>('System Admin');
  const [lastModifiedByEmail, setLastModifiedByEmail] = useState<string>('admin@library.edu');
  const [lastModifiedAt, setLastModifiedAt] = useState<string>(new Date().toISOString());
  const [versionHistory, setVersionHistory] = useState<BookVersion[]>([]);
  const [changeSummaryNote, setChangeSummaryNote] = useState<string>('');

  // Modals
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16)
  );
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [diffVersion, setDiffVersion] = useState<BookVersion | null>(null);

  // Validation Errors & UI states
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedSlug, setCopiedSlug] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const digitalFileInputRef = useRef<HTMLInputElement>(null);

  const SECTIONS = [
    { id: 'info', label: '1. Book Info' },
    { id: 'classification', label: '2. Classification' },
    { id: 'media', label: '3. Media & Files' },
    { id: 'description', label: '4. Description' },
    { id: 'availability', label: '5. Availability' },
    { id: 'seo', label: '6. SEO & Meta' },
    { id: 'version-control', label: `7. Version History (${(versionHistory.length || (isEditMode ? 1 : 0))})` }
  ];

  // Hydrate form whenever modal opens or target book changes
  useEffect(() => {
    if (initialBook) {
      setTitle(initialBook.title || '');
      setSubtitle(initialBook.subtitle || '');
      setIsbn(initialBook.isbn || '');
      setAuthor(initialBook.author || '');
      setCoAuthors(initialBook.coAuthors || []);
      setPublisher(initialBook.publisher || 'Oxford Academic Press');
      setPublishYear(initialBook.publishYear || new Date().getFullYear());
      setPublicationDate(initialBook.publicationDate || `${initialBook.publishYear || 2024}-01-15`);
      setEdition(initialBook.edition || '1st Edition');
      setLanguage(initialBook.language || 'English');
      setPages(initialBook.pages || 300);
      setCategory(initialBook.category || 'Technology');
      setSubcategory(initialBook.subcategory || 'Computer Systems');
      setTags(initialBook.tags || ['Academic']);
      setSubject(initialBook.subject || 'QA76 (Computer Science)');
      setReadingLevel(initialBook.readingLevel || initialBook.difficulty || 'Advanced');
      setCoverUrl(initialBook.coverUrl || COVER_PRESETS[0].url);
      setPreviewImages(initialBook.previewImages || []);
      setDigitalFileUrl(initialBook.digitalFileUrl || initialBook.fileUrl || '');
      setSamplePages(initialBook.samplePages || []);
      setShortDescription(initialBook.shortDescription || initialBook.description?.slice(0, 150) || '');
      setDescription(initialBook.description || '');
      setAuthorBio(initialBook.authorBio || '');
      setAvailabilityType(initialBook.availabilityType || 'both');
      setIsAvailable(initialBook.isAvailable ?? true);
      setTotalCopies(initialBook.totalCopies || 6);
      setAvailableCopies(initialBook.availableCopies ?? initialBook.totalCopies ?? 6);
      setLocationShelf(initialBook.locationShelf || 'Main Stacks');
      setFormat(initialBook.format || 'ebook');
      setSeoTitle(initialBook.seoTitle || initialBook.title || '');
      setMetaDescription(initialBook.metaDescription || initialBook.shortDescription || '');
      setKeywords(initialBook.keywords || initialBook.tags || []);
      setSlug(initialBook.slug || generateSlug(initialBook.title || ''));
      setIsAutoSlug(false);

      // Version control info
      const verNum = initialBook.version || 1;
      setCurrentVersionNumber(verNum);
      setLastModifiedBy(initialBook.lastModifiedBy || 'Senior Catalog Administrator');
      setLastModifiedByEmail(initialBook.lastModifiedByEmail || 'admin@library.edu');
      setLastModifiedAt(initialBook.lastModifiedAt || new Date(Date.now() - 86400000 * 2).toISOString());

      // If versionHistory exists, use it; otherwise generate mock historical snapshots
      if (initialBook.versionHistory && initialBook.versionHistory.length > 0) {
        setVersionHistory(initialBook.versionHistory);
      } else {
        // Generate seed initial version
        const seedHistory: BookVersion[] = [
          {
            id: `ver-init-${initialBook.id}`,
            versionNumber: 1,
            timestamp: new Date(Date.now() - 86400000 * 14).toISOString(),
            modifiedBy: 'System Ingest Service',
            modifiedByEmail: 'catalog-bot@library.edu',
            changeSummary: 'Initial catalog creation and bibliographic record provisioning',
            snapshot: {
              title: initialBook.title,
              author: initialBook.author,
              isbn: initialBook.isbn,
              publisher: initialBook.publisher,
              pages: initialBook.pages,
              category: initialBook.category,
              totalCopies: initialBook.totalCopies,
              availableCopies: initialBook.availableCopies,
              coverUrl: initialBook.coverUrl,
              description: initialBook.description
            }
          }
        ];
        if (verNum > 1) {
          seedHistory.unshift({
            id: `ver-prev-${initialBook.id}`,
            versionNumber: verNum - 1,
            timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
            modifiedBy: 'Dr. Evelyn Vance (Chief Librarian)',
            modifiedByEmail: 'evelyn.vance@library.edu',
            changeSummary: 'Updated academic subject classification, physical shelf call number, and metadata keywords',
            snapshot: {
              title: initialBook.title,
              author: initialBook.author,
              isbn: initialBook.isbn,
              publisher: initialBook.publisher,
              pages: initialBook.pages,
              category: initialBook.category,
              totalCopies: initialBook.totalCopies,
              availableCopies: initialBook.availableCopies,
              coverUrl: initialBook.coverUrl,
              description: initialBook.description,
              locationShelf: 'Old Stacks - Tier 2'
            }
          });
        }
        setVersionHistory(seedHistory);
      }
      setChangeSummaryNote('');
    } else {
      // New book defaults
      const randomIsbn = `978-0${Math.floor(100000000 + Math.random() * 900000000)}`;
      setIsbn(randomIsbn);
      setTitle('');
      setSubtitle('');
      setAuthor('');
      setCoAuthors([]);
      setPublisher('Stanford Academic Press');
      setPublishYear(new Date().getFullYear());
      setPublicationDate(new Date().toISOString().split('T')[0]);
      setEdition('1st Edition');
      setLanguage('English');
      setPages(350);
      setCategory('Technology');
      setSubcategory('Distributed Systems');
      setTags(['Distributed Systems', 'Computer Science', 'Textbook']);
      setSubject('QA76.9 .D5 (Computer Science)');
      setReadingLevel('Advanced');
      setCoverUrl(COVER_PRESETS[0].url);
      setPreviewImages([]);
      setDigitalFileUrl('');
      setSamplePages([]);
      setShortDescription('');
      setDescription('');
      setAuthorBio('');
      setAvailabilityType('both');
      setIsAvailable(true);
      setTotalCopies(8);
      setAvailableCopies(8);
      setLocationShelf('CS-Shelf-01A');
      setFormat('ebook');
      setSeoTitle('');
      setMetaDescription('');
      setKeywords(['systems', 'algorithms', 'cs']);
      setSlug('');
      setIsAutoSlug(true);
      setCurrentVersionNumber(1);
      setLastModifiedBy('System Admin');
      setLastModifiedByEmail('admin@library.edu');
      setLastModifiedAt(new Date().toISOString());
      setVersionHistory([]);
      setChangeSummaryNote('');
    }
    setErrors({});
  }, [initialBook, isOpen]);

  // Sync Slug and SEO Title with Title
  useEffect(() => {
    if (isAutoSlug && title.trim()) {
      const generated = generateSlug(title);
      setSlug(generated);
      if (!seoTitle || seoTitle.startsWith(title.slice(0, 10))) {
        setSeoTitle(`${title} | Academic Digital Repository`);
      }
    }
  }, [title, isAutoSlug]);

  // Sync Meta description with Short description
  useEffect(() => {
    if (shortDescription && (!metaDescription || metaDescription === shortDescription)) {
      setMetaDescription(shortDescription.slice(0, 155));
    }
  }, [shortDescription]);

  function generateSlug(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  const [isFetchingIsbn, setIsFetchingIsbn] = useState(false);

  const handleGenerateIsbn = () => {
    const generated = `978-0${Math.floor(100000000 + Math.random() * 900000000)}`;
    setIsbn(generated);
    onShowToast('ISBN Generated', `Assigned standard ISBN-13: ${generated}`, 'info');
  };

  const handleLookupIsbn = async () => {
    const clean = isbn.trim();
    if (!clean) {
      onShowToast('Enter ISBN', 'Type or scan an ISBN-10 / ISBN-13 first (e.g. 9780132350884).', 'warning');
      return;
    }
    setIsFetchingIsbn(true);
    try {
      const res = await fetch(`/api/isbn/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        onShowToast('ISBN Not Found', data.error || 'Could not locate metadata for this ISBN.', 'warning');
        return;
      }
      if (data.title) setTitle(data.title);
      if (data.author) setAuthor(data.author);
      if (data.publisher) setPublisher(data.publisher);
      if (data.publishYear) setPublishYear(data.publishYear);
      if (data.pages) setPages(data.pages);
      if (data.description) setDescription(data.description);
      if (data.coverUrl) setCoverUrl(data.coverUrl);
      onShowToast('ISBN Metadata Loaded', `Fetched "${data.title}" via ${data.source}.`, 'success');
    } catch {
      onShowToast('Lookup Error', 'Could not connect to ISBN metadata service.', 'error');
    } finally {
      setIsFetchingIsbn(false);
    }
  };

  const handleAddCoAuthor = () => {
    if (!newCoAuthorInput.trim()) return;
    if (!coAuthors.includes(newCoAuthorInput.trim())) {
      setCoAuthors([...coAuthors, newCoAuthorInput.trim()]);
    }
    setNewCoAuthorInput('');
  };

  const handleRemoveCoAuthor = (index: number) => {
    setCoAuthors(coAuthors.filter((_, i) => i !== index));
  };

  const handleAddTag = (tagToAdd?: string) => {
    const val = tagToAdd || newTagInput.trim();
    if (!val) return;
    if (!tags.includes(val)) {
      setTags([...tags, val]);
    }
    if (!tagToAdd) setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAddKeyword = () => {
    if (!newKeywordInput.trim()) return;
    if (!keywords.includes(newKeywordInput.trim())) {
      setKeywords([...keywords, newKeywordInput.trim()]);
    }
    setNewKeywordInput('');
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(keywords.filter((k) => k !== kw));
  };

  const uploadFileToServer = async (file: File, dataUrl: string) => {
    try {
      const res = await fetch('/api/upload-book-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentBase64: dataUrl,
          mimeType: file.type,
        }),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const handleCoverFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (typeof event.target?.result === 'string') {
        const dataUrl = event.target.result;
        const uploaded = await uploadFileToServer(file, dataUrl);
        if (uploaded?.url) {
          setCoverUrl(uploaded.url);
          onShowToast('Cover Saved to Server', `Uploaded "${file.name}" (${uploaded.fileSize}).`, 'success');
        } else {
          setCoverUrl(dataUrl);
          onShowToast('Cover Loaded Locally', `Custom cover "${file.name}" attached.`, 'info');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDigitalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDigitalFileName(file.name);
    setDigitalFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (typeof event.target?.result === 'string') {
        const dataUrl = event.target.result;
        const uploaded = await uploadFileToServer(file, dataUrl);
        if (uploaded?.url) {
          setDigitalFileUrl(uploaded.url);
          setDigitalFileSize(uploaded.fileSize);
          onShowToast(
            'Book Uploaded to Server',
            `"${file.name}" saved permanently at ${uploaded.url}.`,
            'success'
          );
        } else {
          setDigitalFileUrl(dataUrl);
          onShowToast('Digital File Attached', `Ready to distribute "${file.name}".`, 'warning');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPreviewImage = () => {
    if (!newPreviewUrl.trim()) return;
    setPreviewImages([...previewImages, newPreviewUrl.trim()]);
    setNewPreviewUrl('');
  };

  const handleAddSamplePage = () => {
    if (!newSamplePageUrl.trim()) return;
    setSamplePages([...samplePages, newSamplePageUrl.trim()]);
    setNewSamplePageUrl('');
  };

  const handleCopySlug = () => {
    navigator.clipboard.writeText(`https://library.edu/books/${slug}`);
    setCopiedSlug(true);
    setTimeout(() => setCopiedSlug(false), 2000);
    onShowToast('Slug Copied', `Public link copied to clipboard.`, 'info');
  };

  // Rollback to specific version snapshot
  const handleRollbackToVersion = (ver: BookVersion) => {
    const s = ver.snapshot;
    if (!s) return;

    if (s.title) setTitle(s.title);
    if (s.subtitle !== undefined) setSubtitle(s.subtitle || '');
    if (s.author) setAuthor(s.author);
    if (s.coAuthors) setCoAuthors(s.coAuthors);
    if (s.isbn) setIsbn(s.isbn);
    if (s.publisher) setPublisher(s.publisher);
    if (s.publishYear) setPublishYear(s.publishYear);
    if (s.publicationDate) setPublicationDate(s.publicationDate);
    if (s.edition) setEdition(s.edition);
    if (s.language) setLanguage(s.language);
    if (s.pages) setPages(s.pages);
    if (s.category) setCategory(s.category);
    if (s.subcategory) setSubcategory(s.subcategory);
    if (s.subject) setSubject(s.subject);
    if (s.tags) setTags(s.tags);
    if (s.readingLevel) setReadingLevel(s.readingLevel);
    if (s.coverUrl) setCoverUrl(s.coverUrl);
    if (s.previewImages) setPreviewImages(s.previewImages);
    if (s.digitalFileUrl) setDigitalFileUrl(s.digitalFileUrl);
    if (s.samplePages) setSamplePages(s.samplePages);
    if (s.shortDescription) setShortDescription(s.shortDescription);
    if (s.description) setDescription(s.description);
    if (s.authorBio) setAuthorBio(s.authorBio);
    if (s.availabilityType) setAvailabilityType(s.availabilityType);
    if (s.isAvailable !== undefined) setIsAvailable(s.isAvailable);
    if (s.totalCopies !== undefined) setTotalCopies(s.totalCopies);
    if (s.availableCopies !== undefined) setAvailableCopies(s.availableCopies);
    if (s.locationShelf) setLocationShelf(s.locationShelf);
    if (s.format) setFormat(s.format);
    if (s.seoTitle) setSeoTitle(s.seoTitle);
    if (s.metaDescription) setMetaDescription(s.metaDescription);
    if (s.keywords) setKeywords(s.keywords);
    if (s.slug) setSlug(s.slug);

    setChangeSummaryNote(`Restored bibliographic fields from version v${ver.versionNumber}`);
    setDiffVersion(null);
    onShowToast(
      'Snapshot Restored',
      `Form fields populated with version v${ver.versionNumber} records. Click Save/Publish to commit.`,
      'success'
    );
  };

  const validateForm = (isDraft: boolean): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!isDraft) {
      if (!author.trim()) newErrors.author = 'Author name is required';
      if (!isbn.trim()) newErrors.isbn = 'Valid ISBN is required';
      if (!category) newErrors.category = 'Academic category is required';
      if (pages <= 0) newErrors.pages = 'Page count must be greater than 0';
      if (!description.trim()) newErrors.description = 'Description is required';
      if (totalCopies < 0) newErrors.totalCopies = 'Inventory copies cannot be negative';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.values(newErrors)[0];
      onShowToast('Validation Issue', firstError, 'warning');
      return false;
    }
    return true;
  };

  const buildBookPayload = (status: BookStatus, scheduledDate?: string): Omit<Book, 'id'> | Book => {
    const payload: any = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      author: author.trim() || 'Faculty Author',
      coAuthors: coAuthors.length > 0 ? coAuthors : undefined,
      authorBio: authorBio.trim() || undefined,
      isbn: isbn.trim() || `978-0${Math.floor(100000000 + Math.random() * 900000000)}`,
      publisher: publisher.trim() || 'Academic Press',
      publishYear: parseInt(publicationDate.split('-')[0], 10) || publishYear || 2024,
      publicationDate,
      edition: edition.trim() || '1st Edition',
      language: language.trim() || 'English',
      pages: Number(pages) || 300,
      category,
      subcategory: subcategory.trim() || undefined,
      subject: subject.trim() || undefined,
      tags: tags.length > 0 ? tags : [category],
      readingLevel,
      difficulty: readingLevel.includes('Beginner')
        ? 'Beginner'
        : readingLevel.includes('Intermediate')
        ? 'Intermediate'
        : 'Advanced',
      coverUrl: coverUrl || COVER_PRESETS[0].url,
      previewImages: previewImages.length > 0 ? previewImages : undefined,
      digitalFileUrl: digitalFileUrl || undefined,
      samplePages: samplePages.length > 0 ? samplePages : undefined,
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim() || title.trim(),
      rating: initialBook?.rating ?? 4.9,
      reviewCount: initialBook?.reviewCount ?? 1,
      isAvailable: isAvailable && (availabilityType === 'digital' || availableCopies > 0),
      availableCopies: Number(availableCopies) || 0,
      totalCopies: Number(totalCopies) || 0,
      format,
      availabilityType,
      status,
      scheduledPublishDate: scheduledDate,
      locationShelf: locationShelf.trim() || 'Main Stacks',
      seoTitle: seoTitle.trim() || title.trim(),
      metaDescription: metaDescription.trim() || shortDescription.trim(),
      keywords: keywords.length > 0 ? keywords : tags,
      slug: slug.trim() || generateSlug(title.trim() || 'volume'),
      version: isEditMode ? currentVersionNumber + 1 : 1,
      lastModifiedBy: 'Senior Catalog Administrator',
      lastModifiedByEmail: 'admin@library.edu',
      lastModifiedAt: new Date().toISOString(),
      versionHistory: versionHistory,
      _changeSummary: changeSummaryNote.trim() || (isEditMode ? 'Updated catalog metadata records' : 'Initial creation')
    };

    if (initialBook?.id) {
      payload.id = initialBook.id;
    }

    return payload;
  };

  const handleSaveDraft = () => {
    if (!validateForm(true)) return;
    const payload = buildBookPayload('draft');
    onSave(payload, 'draft');
    onShowToast(
      isEditMode ? 'Draft Changes Saved' : 'Draft Saved',
      `"${title || 'Untitled Volume'}" saved as unpublished draft.`,
      'info'
    );
    onClose();
  };

  const handlePublishNow = () => {
    if (!validateForm(false)) return;
    const payload = buildBookPayload('published');
    onSave(payload, 'publish');
    onShowToast(
      isEditMode ? 'Book Updated & Published' : 'Book Published',
      `"${title}" is now active in library catalog and digital reader.`,
      'success'
    );
    onClose();
  };

  const handleConfirmSchedule = () => {
    if (!validateForm(false)) return;
    if (!scheduledDateTime) {
      onShowToast('Date Required', 'Please select a future date and time for publication.', 'warning');
      return;
    }
    const payload = buildBookPayload('draft', scheduledDateTime);
    onSave(payload, 'schedule');
    setShowScheduleModal(false);
    onShowToast(
      'Publication Scheduled',
      `"${title}" scheduled to launch on ${new Date(scheduledDateTime).toLocaleString()}.`,
      'success'
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Slide-over backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-3xl lg:max-w-4xl bg-white border-l-2 border-black shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
        {/* Sticky Header */}
        <div className="p-5 sm:p-6 border-b-2 border-black bg-white flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl border-2 border-black bg-black text-white shrink-0">
              {isEditMode ? <Edit3 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-black truncate">
                  {isEditMode ? `Edit Book: ${initialBook.title}` : 'Add Book to Catalog'}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black bg-slate-100 shrink-0">
                  {isEditMode ? `v${currentVersionNumber}` : 'NEW ENTRY'}
                </span>
              </div>
              <p className="text-xs text-black font-bold truncate">
                {isEditMode
                  ? `Last edited by ${lastModifiedBy} on ${new Date(lastModifiedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                  : 'Bibliographic ingestion, media, availability, taxonomy & SEO indexing'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPreviewModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs Quick Navigation */}
        <div className="px-6 py-2.5 bg-slate-50 border-b-2 border-black flex items-center gap-2 overflow-x-auto no-scrollbar">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => {
                setActiveSection(sec.id);
                document.getElementById(`slide-section-${sec.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3 py-1 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-black text-white border-2 border-black'
                  : 'bg-white text-black border border-black/30 hover:border-black'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Scrollable Form Content */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-10">
          {/* SECTION 1: BOOK INFORMATION */}
          <div id="slide-section-info" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <BookCheck className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  1. Book Information & Details
                </h3>
              </div>
              <span className="text-[10px] font-bold text-black/60">* Required fields</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-black text-black">
                  Book Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Distributed Consensus & Raft Architecture"
                  className={`w-full p-3 rounded-xl border-2 bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.title ? 'border-red-500 bg-red-50' : 'border-black'
                  }`}
                />
                {errors.title && <p className="text-[10px] font-bold text-red-600">{errors.title}</p>}
              </div>

              {/* Subtitle */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-black text-black">Subtitle / Tagline</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. A Practical Guide to Fault-Tolerant State Machine Replication"
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* ISBN with Generator & Live ISBN Lookup */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-black">
                    ISBN-13 <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleLookupIsbn}
                      disabled={isFetchingIsbn}
                      className="text-[10px] font-black px-2 py-0.5 rounded bg-black text-white hover:bg-neutral-800 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Search className="w-3 h-3" /> {isFetchingIsbn ? 'Fetching...' : 'Fetch ISBN'}
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateIsbn}
                      className="text-[10px] font-black text-black underline hover:text-black/70 flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-Generate
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <Hash className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="978-0134494166"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              {/* Primary Author */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">
                  Primary Author <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Dr. John Ousterhout"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              {/* Co-Authors List */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black text-black">Co-Authors & Contributors</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Users className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={newCoAuthorInput}
                      onChange={(e) => setNewCoAuthorInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCoAuthor())}
                      placeholder="Add co-author name (e.g. Diego Ongaro)..."
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCoAuthor}
                    className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {coAuthors.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {coAuthors.map((co, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-black bg-slate-100 text-xs font-bold text-black"
                      >
                        <span>{co}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCoAuthor(idx)}
                          className="text-black/60 hover:text-black cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Publisher */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Publisher House</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="e.g. Stanford University Press"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                  />
                </div>
              </div>

              {/* Publication Date */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Publication Date</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={publicationDate}
                    onChange={(e) => {
                      setPublicationDate(e.target.value);
                      const yr = parseInt(e.target.value.split('-')[0], 10);
                      if (!isNaN(yr)) setPublishYear(yr);
                    }}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                  />
                </div>
              </div>

              {/* Edition */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Edition</label>
                <input
                  type="text"
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  placeholder="e.g. 2nd Revised Edition"
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                />
              </div>

              {/* Language */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black cursor-pointer"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Chinese (Mandarin)">Chinese (Mandarin)</option>
                  <option value="Russian">Russian</option>
                  <option value="Portuguese">Portuguese</option>
                </select>
              </div>

              {/* Pages */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Page Count</label>
                <input
                  type="number"
                  min="1"
                  value={pages}
                  onChange={(e) => setPages(parseInt(e.target.value, 10) || 0)}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: CLASSIFICATION */}
          <div id="slide-section-classification" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  2. Classification & Taxonomy
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Academic Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-black text-black cursor-pointer"
                >
                  {CATEGORIES.slice(1).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subcategory */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Subcategory / Domain</label>
                <input
                  type="text"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="e.g. Distributed Computing, Microeconomics"
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                />
              </div>

              {/* Subject (LC / Dewey / Academic classification) */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Subject Call Number (LCC/Dewey)</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. QA76.9 .D5 (Distributed Systems)"
                  className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                />
              </div>

              {/* Reading Level */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Target Reading Level</label>
                <select
                  value={readingLevel}
                  onChange={(e) => setReadingLevel(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black cursor-pointer"
                >
                  {READING_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tags with Interactive Chips */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black text-black">Keywords & Search Tags</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-black absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      placeholder="Type keyword and press Enter (or pick suggestions below)..."
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddTag()}
                    className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Popular suggestions */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-black/60 mr-1">Suggested:</span>
                  {POPULAR_TAGS.slice(0, 7).map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleAddTag(sug)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                        tags.includes(sug)
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-black/30 hover:border-black'
                      }`}
                    >
                      + {sug}
                    </button>
                  ))}
                </div>

                {/* Active Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-black/10">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-black bg-slate-100 text-xs font-bold text-black"
                      >
                        <span>#{t}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(t)}
                          className="text-black/60 hover:text-black cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 3: MEDIA */}
          <div id="slide-section-media" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  3. Media, Covers & Digital Files
                </h3>
              </div>
            </div>

            {/* Book Cover Management */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-black bg-slate-50 space-y-4">
              <label className="text-xs font-black uppercase text-black block">
                Primary Book Cover
              </label>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                {/* Cover Live Preview */}
                <div className="shrink-0 relative group">
                  <img
                    src={coverUrl}
                    alt="Cover preview"
                    className="w-28 h-40 sm:w-32 sm:h-44 object-cover rounded-xl border-2 border-black shadow-md bg-white"
                  />
                  <span className="absolute bottom-2 left-2 right-2 text-center text-[9px] font-black uppercase bg-black text-white py-0.5 rounded border border-black">
                    Live Preview
                  </span>
                </div>

                <div className="flex-1 space-y-3 w-full">
                  <div>
                    <label className="text-[11px] font-bold text-black block mb-1">
                      Direct Image URL
                    </label>
                    <input
                      type="text"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                    />
                  </div>

                  {/* Upload file directly */}
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image File</span>
                    </button>
                    <span className="text-[10px] text-black/60 font-bold">PNG, JPG, WebP up to 10MB</span>
                  </div>

                  {/* Curated Presets */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-black uppercase text-black">
                      Or Select Curated Preset:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {COVER_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCoverUrl(preset.url)}
                          className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                            coverUrl === preset.url
                              ? 'border-black bg-black text-white'
                              : 'border-black/30 bg-white text-black hover:border-black'
                          }`}
                        >
                          <span className="truncate block">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Images Gallery */}
            <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase text-black">
                  Interior Preview Images & Diagrams ({previewImages.length})
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newPreviewUrl}
                  onChange={(e) => setNewPreviewUrl(e.target.value)}
                  placeholder="Paste preview diagram / plate image URL..."
                  className="flex-1 p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                />
                <button
                  type="button"
                  onClick={handleAddPreviewImage}
                  className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
                >
                  Add Image
                </button>
              </div>

              {previewImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-2">
                  {previewImages.map((img, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-black">
                      <img src={img} alt={`Preview ${idx}`} className="w-full h-20 object-cover" />
                      <button
                        type="button"
                        onClick={() => setPreviewImages(previewImages.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-1 rounded-md bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Digital File & E-Book Asset */}
            <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase text-black">
                  Digital E-Book Asset (PDF / EPUB / MOBI)
                </label>
                {digitalFileName && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black text-white">
                    {digitalFileSize}
                  </span>
                )}
              </div>

              <input
                ref={digitalFileInputRef}
                type="file"
                accept=".pdf,.epub,.mobi"
                onChange={handleDigitalFileUpload}
                className="hidden"
              />

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  value={digitalFileUrl}
                  onChange={(e) => setDigitalFileUrl(e.target.value)}
                  placeholder="https://storage.library.edu/assets/volume.pdf"
                  className="w-full sm:flex-1 p-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                />

                <button
                  type="button"
                  onClick={() => digitalFileInputRef.current?.click()}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Local File</span>
                </button>
              </div>

              {digitalFileName && (
                <div className="flex items-center gap-2 text-xs font-bold text-black pt-1">
                  <FileText className="w-4 h-4 text-black" />
                  <span>Attached: <span className="font-mono font-black">{digitalFileName}</span></span>
                </div>
              )}
            </div>

            {/* Sample Pages Excerpt */}
            <div className="p-4 rounded-2xl border-2 border-black bg-white space-y-3">
              <label className="text-xs font-black uppercase text-black block">
                Sample Excerpt Pages / First Chapter Previews
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSamplePageUrl}
                  onChange={(e) => setNewSamplePageUrl(e.target.value)}
                  placeholder="Paste sample page scan or preview sheet URL..."
                  className="flex-1 p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                />
                <button
                  type="button"
                  onClick={handleAddSamplePage}
                  className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
                >
                  Add Sample
                </button>
              </div>

              {samplePages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {samplePages.map((pg, idx) => (
                    <div key={idx} className="relative group border border-black rounded-lg overflow-hidden w-16 h-20">
                      <img src={pg} alt="Sample page" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setSamplePages(samplePages.filter((_, i) => i !== idx))}
                        className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SECTION 4: DESCRIPTION */}
          <div id="slide-section-description" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  4. Descriptions & Biographical Profiles
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              {/* Short Description */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">
                    Short Synopsis (Catalog Cards & Search Result Snippets)
                  </label>
                  <span className="text-[10px] font-mono text-black/60">
                    {shortDescription.length} / 200 chars
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={250}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="A concise 1-2 sentence overview of the book's core premise..."
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              {/* Full Description */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">
                    Full Description (Abstract & Extended Summary) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-black/60">
                    {description.split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide comprehensive chapter-by-chapter details, methodologies, and syllabus suitability..."
                  className={`w-full p-3 rounded-xl border-2 bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.description ? 'border-red-500 bg-red-50' : 'border-black'
                  }`}
                />
              </div>

              {/* Author Biography */}
              <div className="space-y-1">
                <label className="text-xs font-black text-black">Author Biography & Academic Affiliation</label>
                <textarea
                  rows={3}
                  value={authorBio}
                  onChange={(e) => setAuthorBio(e.target.value)}
                  placeholder="Biographical notes on the author, chair positions, academic honors, or previous seminal publications..."
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: AVAILABILITY */}
          <div id="slide-section-availability" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  5. Availability & Stacks Inventory
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              {/* Availability Type Selection: Physical / Digital / Both */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-black">Distribution Modality</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setAvailabilityType('physical')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      availabilityType === 'physical'
                        ? 'border-black bg-black text-white'
                        : 'border-black/40 bg-white text-black hover:border-black'
                    }`}
                  >
                    <p className="text-xs font-black">Physical Only</p>
                    <p className="text-[10px] opacity-80">Hardcover / Paper stacks</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvailabilityType('digital')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      availabilityType === 'digital'
                        ? 'border-black bg-black text-white'
                        : 'border-black/40 bg-white text-black hover:border-black'
                    }`}
                  >
                    <p className="text-xs font-black">Digital Only</p>
                    <p className="text-[10px] opacity-80">PDF & EPUB e-reader</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvailabilityType('both')}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      availabilityType === 'both'
                        ? 'border-black bg-black text-white'
                        : 'border-black/40 bg-white text-black hover:border-black'
                    }`}
                  >
                    <p className="text-xs font-black">Both (Hybrid)</p>
                    <p className="text-[10px] opacity-80">Physical shelf + e-Reader</p>
                  </button>
                </div>
              </div>

              {/* Available / Unavailable Status Toggle */}
              <div className="p-4 rounded-2xl border-2 border-black bg-white flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-black">Catalog Loan Status</p>
                  <p className="text-[11px] text-black/70 font-bold">
                    {isAvailable
                      ? 'Active for student loans and digital reservation'
                      : 'Suspended / In processing / Out for maintenance'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvailable(!isAvailable)}
                  className={`px-4 py-2 rounded-xl border-2 border-black text-xs font-black transition-colors cursor-pointer ${
                    isAvailable ? 'bg-black text-white' : 'bg-slate-100 text-black'
                  }`}
                >
                  {isAvailable ? 'Available' : 'Unavailable'}
                </button>
              </div>

              {/* Format & Copies Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-black text-black">Primary Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black uppercase cursor-pointer"
                  >
                    <option value="ebook">E-Book</option>
                    <option value="physical">Physical Book</option>
                    <option value="audiobook">Audiobook</option>
                    <option value="pdf">PDF Document</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-black">Total Physical Copies</label>
                  <input
                    type="number"
                    min="0"
                    value={totalCopies}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) || 0;
                      setTotalCopies(val);
                      if (availableCopies > val) setAvailableCopies(val);
                    }}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-black">Available on Shelf</label>
                  <input
                    type="number"
                    min="0"
                    max={totalCopies}
                    value={availableCopies}
                    onChange={(e) => setAvailableCopies(parseInt(e.target.value, 10) || 0)}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1">
                  <label className="text-xs font-black text-black">Call Number / Physical Shelf Location</label>
                  <input
                    type="text"
                    value={locationShelf}
                    onChange={(e) => setLocationShelf(e.target.value)}
                    placeholder="e.g. CS-Stacks-04B, Floor 2 North Wing"
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-mono font-bold text-black"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 6: SEO */}
          <div id="slide-section-seo" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  6. SEO, Meta & Public Discovery
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              {/* SEO Title */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">SEO Page Title</label>
                  <span className="text-[10px] font-mono text-black/60">{seoTitle.length} / 60 chars</span>
                </div>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Distributed Consensus & Raft Architecture | University Digital Library"
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                />
              </div>

              {/* Meta Description */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">Search Engine Meta Description</label>
                  <span className="text-[10px] font-mono text-black/60">{metaDescription.length} / 160 chars</span>
                </div>
                <textarea
                  rows={2}
                  maxLength={180}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Read and borrow Distributed Consensus by John Ousterhout. Open access e-reader with interactive chapters and syllabus notes..."
                  className="w-full p-3 rounded-xl border-2 border-black bg-white text-xs font-medium text-black"
                />
              </div>

              {/* URL Slug with Auto-generate switch and Copy button */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">Canonical URL Slug</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoSlug(true);
                        setSlug(generateSlug(title || 'book'));
                      }}
                      className="text-[10px] font-black text-black underline hover:text-black/70 cursor-pointer"
                    >
                      Sync with Title
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center border-2 border-black rounded-xl overflow-hidden bg-white">
                    <span className="px-3 py-2.5 bg-slate-100 border-r border-black text-xs font-mono text-black/70 select-none">
                      /books/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setIsAutoSlug(false);
                        setSlug(e.target.value);
                      }}
                      placeholder="distributed-consensus-raft-architecture"
                      className="flex-1 px-3 py-2.5 font-mono text-xs font-bold text-black focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySlug}
                    className="p-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black cursor-pointer"
                    title="Copy full public URL"
                  >
                    {copiedSlug ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black">SEO Keywords & Topic Clusters</label>
                  <button
                    type="button"
                    onClick={() => setKeywords(Array.from(new Set([...keywords, ...tags])))}
                    className="text-[10px] font-black text-black underline hover:text-black/70 cursor-pointer"
                  >
                    Pull from Catalog Tags
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newKeywordInput}
                    onChange={(e) => setNewKeywordInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                    placeholder="Add target SEO search keyword..."
                    className="flex-1 p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {keywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border border-black bg-slate-50 text-[11px] font-bold text-black"
                      >
                        <span>{kw}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyword(kw)}
                          className="text-black/60 hover:text-black cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* SERP Search Preview Widget */}
              <div className="p-4 rounded-2xl border-2 border-black bg-slate-50 space-y-1.5">
                <p className="text-[10px] font-black uppercase text-black">
                  Google Search SERP Simulation Preview
                </p>
                <div className="p-3.5 rounded-xl bg-white border border-black/20 space-y-1">
                  <p className="text-[11px] text-slate-700 font-mono truncate">
                    https://library.edu › books › {slug || 'volume'}
                  </p>
                  <h4 className="text-sm font-bold text-blue-800 hover:underline cursor-pointer truncate">
                    {seoTitle || title || 'Academic Book Title'}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {metaDescription || shortDescription || description || 'Comprehensive academic textbook.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 7: VERSION CONTROL & AUDIT HISTORY */}
          <div id="slide-section-version-control" className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-black" />
                <h3 className="text-sm font-black text-black uppercase tracking-wider">
                  7. Version Control & Update History
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-mono font-black">
                Active: v{currentVersionNumber}
              </span>
            </div>

            {/* Version Metadata Summary Card */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-black bg-slate-50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/20 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-black" />
                  <span className="text-xs font-black text-black">Bibliographic Modification Audit Log</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-black/70">
                  <Clock3 className="w-3.5 h-3.5" />
                  <span>Modified: {new Date(lastModifiedAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                <div className="p-3 bg-white rounded-xl border border-black">
                  <p className="text-[10px] font-bold text-black/60 uppercase">Last Modified By</p>
                  <p className="font-black text-black truncate">{lastModifiedBy}</p>
                  <p className="text-[10px] text-black/60 font-mono truncate">{lastModifiedByEmail}</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-black">
                  <p className="text-[10px] font-bold text-black/60 uppercase">Current Working Version</p>
                  <p className="font-mono font-black text-black text-sm">v{currentVersionNumber}.0</p>
                  <p className="text-[10px] text-black/60 font-bold">
                    {isEditMode ? 'Next save will commit v' + (currentVersionNumber + 1) : 'Initial draft version'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-black">
                  <p className="text-[10px] font-bold text-black/60 uppercase">Logged Revisions</p>
                  <p className="font-mono font-black text-black text-sm">{versionHistory.length} snapshots</p>
                  <p className="text-[10px] text-black/60 font-bold">Rollback & restore available</p>
                </div>
              </div>

              {/* Changelog note input */}
              <div className="pt-2 space-y-2">
                <label className="text-xs font-black text-black block">
                  Changelog Note / Reason for Update (Optional)
                </label>
                <input
                  type="text"
                  value={changeSummaryNote}
                  onChange={(e) => setChangeSummaryNote(e.target.value)}
                  placeholder="e.g. Updated ISBN-13, refreshed cover art, and adjusted inventory shelf to CS-04B..."
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                />

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-black/60 mr-1">Quick Notes:</span>
                  {CHANGE_NOTE_PRESETS.slice(0, 3).map((note, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setChangeSummaryNote(note)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-black/30 bg-white hover:border-black text-black cursor-pointer truncate max-w-xs text-left"
                    >
                      {note}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Previous Versions Timeline */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-black bg-white space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-black flex items-center gap-2">
                  <GitCommit className="w-4 h-4 text-black" />
                  <span>Revision History Snapshots ({versionHistory.length})</span>
                </h4>
                <span className="text-[10px] font-bold text-black/60">
                  Inspect snapshot to compare diff or rollback
                </span>
              </div>

              {versionHistory.length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-black/20 rounded-2xl space-y-1">
                  <History className="w-6 h-6 text-black/40 mx-auto" />
                  <p className="text-xs font-bold text-black">No previous revision records yet.</p>
                  <p className="text-[10px] text-black/60">
                    A revision snapshot will be created automatically on your first edit.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {versionHistory.map((ver, idx) => (
                    <div
                      key={ver.id || idx}
                      className="p-4 rounded-xl border-2 border-black hover:bg-slate-50 transition-colors space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-black text-white font-mono text-[11px] font-black">
                            v{ver.versionNumber}
                          </span>
                          <span className="text-xs font-black text-black truncate">
                            {ver.changeSummary || 'Bibliographic metadata update'}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono font-bold text-black/70">
                          {new Date(ver.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-black/10 text-xs">
                        <div className="flex items-center gap-1.5 text-black/70">
                          <UserCheck className="w-3.5 h-3.5 text-black" />
                          <span className="font-bold">{ver.modifiedBy}</span>
                          {ver.modifiedByEmail && (
                            <span className="text-[10px] text-black/50 font-mono">({ver.modifiedByEmail})</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDiffVersion(ver)}
                            className="px-2.5 py-1 rounded-lg border border-black bg-white hover:bg-slate-100 text-black text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <FileDiff className="w-3 h-3" />
                            <span>View Snapshot</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRollbackToVersion(ver)}
                            className="px-2.5 py-1 rounded-lg border border-black bg-black hover:bg-slate-800 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore (Rollback)</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Actions Bar */}
        <div className="p-4 sm:p-5 border-t-2 border-black bg-white flex flex-wrap items-center justify-between gap-3 sticky bottom-0 z-20">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isEditMode ? 'Save as Draft' : 'Save Draft'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              className="px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScheduleModal(true)}
              className="px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Schedule Release</span>
            </button>

            <button
              type="button"
              onClick={handlePublishNow}
              className="px-6 py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 font-black text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isEditMode ? 'Save & Publish (Commit)' : 'Publish Now'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* VERSION SNAPSHOT / DIFF INSPECTION MODAL */}
      {diffVersion && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border-2 border-black rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b-2 border-black bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-black" />
                <div>
                  <h3 className="text-sm font-black text-black uppercase">
                    Version v{diffVersion.versionNumber} Snapshot Inspection
                  </h3>
                  <p className="text-[10px] text-black font-bold">
                    Recorded {new Date(diffVersion.timestamp).toLocaleString()} by {diffVersion.modifiedBy}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDiffVersion(null)}
                className="p-1.5 rounded-lg border border-black hover:bg-slate-100 text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-black text-xs">
                <span className="font-black text-black uppercase">Revision Note: </span>
                <span className="text-black font-medium">{diffVersion.changeSummary}</span>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase text-black">Snapshot Field Values</h4>
                <div className="border border-black rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 border-b border-black font-black uppercase text-[10px]">
                      <tr>
                        <th className="p-2.5 border-r border-black w-1/3">Field Name</th>
                        <th className="p-2.5">Snapshot Value (v{diffVersion.versionNumber})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Title</td>
                        <td className="p-2.5 font-black">{diffVersion.snapshot.title || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Author</td>
                        <td className="p-2.5">{diffVersion.snapshot.author || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">ISBN</td>
                        <td className="p-2.5 font-mono font-bold">{diffVersion.snapshot.isbn || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Category</td>
                        <td className="p-2.5">{diffVersion.snapshot.category || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Publisher & Year</td>
                        <td className="p-2.5">
                          {diffVersion.snapshot.publisher} ({diffVersion.snapshot.publishYear || 'N/A'})
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Pages</td>
                        <td className="p-2.5 font-mono">{diffVersion.snapshot.pages || 'N/A'}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Copies / Shelf</td>
                        <td className="p-2.5">
                          {diffVersion.snapshot.availableCopies}/{diffVersion.snapshot.totalCopies} copies • Shelf:{' '}
                          {diffVersion.snapshot.locationShelf || 'N/A'}
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold border-r border-black/10 bg-slate-50">Description</td>
                        <td className="p-2.5 line-clamp-3 text-black/80">{diffVersion.snapshot.description || 'N/A'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="p-4 border-t-2 border-black bg-white flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDiffVersion(null)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleRollbackToVersion(diffVersion)}
                className="px-5 py-2 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore This Version (v{diffVersion.versionNumber})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE PUBLICATION MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border-2 border-black rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-black text-white border-2 border-black">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-black uppercase">Schedule Release</h3>
                  <p className="text-[10px] text-black font-bold">Automated catalog launch timer</p>
                </div>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-black font-medium">
                Select the date and time to automatically transition <span className="font-black">"{title || 'Untitled'}"</span> to active published status.
              </p>

              <div className="space-y-1">
                <label className="text-xs font-black text-black">Release Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduledDateTime}
                  onChange={(e) => setScheduledDateTime(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-black bg-white font-mono text-xs font-bold text-black"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-xs font-black text-black hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmSchedule}
                className="px-5 py-2 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Confirm Scheduled Release</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border-2 border-black rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b-2 border-black bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-black" />
                <h3 className="text-sm font-black text-black uppercase">Reader Catalog Live Preview</h3>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 rounded-lg border border-black hover:bg-slate-100 text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <img
                  src={coverUrl}
                  alt={title}
                  className="w-36 h-52 object-cover rounded-2xl border-2 border-black shadow-lg shrink-0 mx-auto sm:mx-0"
                />

                <div className="space-y-3 flex-1">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-md border border-black bg-slate-100 text-[10px] font-black uppercase">
                      {category}
                    </span>
                    <h2 className="text-xl font-black text-black mt-1">{title || 'Untitled Volume'}</h2>
                    {subtitle && <p className="text-xs text-black/70 font-bold">{subtitle}</p>}
                    <p className="text-xs text-black font-bold mt-1">
                      By <span className="font-black">{author || 'Author'}</span>
                      {coAuthors.length > 0 && `, with ${coAuthors.join(', ')}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono border-y border-black/10 py-2">
                    <div>
                      <span className="text-black/60 font-sans font-bold">ISBN:</span> {isbn || 'N/A'}
                    </div>
                    <div>
                      <span className="text-black/60 font-sans font-bold">Publisher:</span> {publisher}
                    </div>
                    <div>
                      <span className="text-black/60 font-sans font-bold">Pages:</span> {pages} pages
                    </div>
                    <div>
                      <span className="text-black/60 font-sans font-bold">Availability:</span> {availableCopies}/{totalCopies} copies
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded border border-black text-[10px] font-bold bg-slate-50"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t-2 border-black pt-4">
                <h4 className="text-xs font-black uppercase text-black">Abstract / Description</h4>
                <p className="text-xs text-black leading-relaxed">
                  {description || 'No description provided yet.'}
                </p>
              </div>

              {authorBio && (
                <div className="space-y-1 p-3 rounded-xl border border-black bg-slate-50">
                  <h5 className="text-[11px] font-black uppercase text-black">About the Author</h5>
                  <p className="text-xs text-black/80">{authorBio}</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t-2 border-black bg-white flex justify-end">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-5 py-2 rounded-xl border-2 border-black bg-black text-white text-xs font-black hover:bg-slate-800 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
