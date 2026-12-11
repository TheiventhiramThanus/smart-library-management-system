import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Navigation,
  Compass,
  Building2,
  Bus,
  Car,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MessageSquare,
  User,
  Info,
  ArrowRight,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { useNotification } from '../context/NotificationContext';
import { MOCK_FAQS } from '../data/mockFaqs';

interface ContactPageProps {
  navigate: (route: string, param?: string) => void;
  onOpenAISearch: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  navigate,
  onOpenAISearch
}) => {
  const { showToast } = useNotification();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // FAQ Preview Accordion State (Specific 5 Preview Questions)
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('faq-acc-1');

  // Interactive Map State
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite' | 'dark'>('standard');
  const [activeFacility, setActiveFacility] = useState<string | null>(null);

  // Specific 5 FAQ Preview Questions
  const PREVIEW_FAQS = [
    {
      id: 'faq-acc-1',
      question: 'How do I register?',
      answer: 'Registering is completely free and takes less than 30 seconds. Click "Register" in the navigation bar, input your name and email, and receive an instant digital Library Card ID with full catalog access.'
    },
    {
      id: 'faq-book-1',
      question: 'How can I borrow/read a book?',
      answer: 'Browse any book in the Catalog and click "Start Reading Now" to open our browser-based reader immediately. You can also save books to your "Want to Read" or "My Books" shelf for later.'
    },
    {
      id: 'faq-ai-1',
      question: 'How does AI recommendation work?',
      answer: 'Our neural recommendation engine uses Gemini models to analyze your favorite genres, reading speeds, and past books to uncover deep thematic affinities and suggest tailored titles.'
    },
    {
      id: 'faq-res-1',
      question: 'Can I access digital books & papers?',
      answer: 'Yes! Visit the Digital Resources section to explore peer-reviewed research papers, textbooks, and journals with downloadable PDF/EPUB formats and instant APA citations.'
    },
    {
      id: 'faq-read-1',
      question: 'How do I track my reading?',
      answer: 'Smart Library automatically measures your pages read, words per minute (WPM), reading streaks, and monthly challenge milestones under "Tasks & Goals" and "Reading Analytics".'
    }
  ];

  // Campus Facilities Points on the Interactive Map
  const CAMPUS_FACILITIES = [
    { id: 'main-hall', name: 'Main Reading Pavilion & Atrium', coords: '45% 40%', icon: Building2, desc: 'Central study desks, high-speed WiFi, silent study zones' },
    { id: 'digital-lab', name: 'AI & Digital Research Lab', coords: '62% 28%', icon: Sparkles, desc: 'High-res scanning, vector search terminals, audio booths' },
    { id: 'archives', name: 'Special Archives & Rare Manuscripts', coords: '28% 55%', icon: Layers, desc: 'Climate-controlled vault, historical documents, GIS maps' },
    { id: 'help-desk', name: 'Librarian Help Desk & Info Center', coords: '50% 65%', icon: Info, desc: 'Staff consultations, student loaner tablets, card services' }
  ];

  // Handle Form Input Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Form Validation & Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) errors.name = 'Full Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) errors.subject = 'Please choose or enter a subject';
    if (!formData.message.trim()) {
      errors.message = 'Please provide details in your message';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast('Form Incomplete', 'Please check highlighted fields and try again.', 'error');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      showToast(
        'Message Sent Successfully!',
        `Thank you ${formData.name}. A librarian will reply to ${formData.email} within 24 hours.`,
        'success'
      );
    }, 1000);
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
    setFormErrors({});
    setIsSubmitted(false);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-12 bg-white text-black">
      
      {/* 1. HERO HEADER */}
      <section className="bg-white border-2 border-black rounded-3xl p-8 sm:p-12 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-black bg-white text-black text-xs font-black uppercase tracking-wider shadow-xs">
          <Phone className="w-4 h-4 text-black" />
          Get In Touch & Support Services
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black text-black tracking-tight leading-tight">
              Contact Smart Library Help Desk
            </h1>
            <p className="text-sm sm:text-base text-neutral-800 font-medium leading-relaxed">
              Have questions about academic accounts, digital access, book borrowing, or AI recommendations? Our librarian support team and research specialists are available to assist you.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('faq')}
              className="px-5 py-3 bg-white hover:bg-slate-100 text-black font-black text-xs sm:text-sm rounded-xl border-2 border-black flex items-center gap-2 transition-all shadow-xs"
              id="contact-to-faq-btn"
            >
              <HelpCircle className="w-4 h-4" />
              Visit Full FAQ Center
            </button>
          </div>
        </div>
      </section>

      {/* 2. MAIN 2-COLUMN SECTION: CONTACT FORM + CONTACT INFORMATION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* 2.1 CONTACT FORM (LEFT: 7 Cols) */}
        <section className="lg:col-span-7 bg-white border-2 border-black rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b-2 border-black pb-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black">
              <MessageSquare className="w-4 h-4 text-black" />
              Send Us a Message
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black">
              Direct Inquiries & Assistance
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium">
              Fill out the form below and an academic advisor will get back to you promptly.
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-8 rounded-2xl border-2 border-black bg-slate-50 text-center space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-black">Message Dispatched!</h3>
                <p className="text-xs sm:text-sm text-neutral-700 max-w-md mx-auto font-medium">
                  We have received your message regarding <strong>"{formData.subject}"</strong>. A confirmation email has been routed to <strong>{formData.email}</strong>.
                </p>
              </div>
              <div className="pt-3">
                <button
                  onClick={handleResetForm}
                  className="px-6 py-3 rounded-xl border-2 border-black bg-black text-white hover:bg-neutral-800 font-black text-xs transition-colors inline-flex items-center gap-2 shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Send Another Message</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" id="contact-form">
              
              {/* Name & Email (2 columns) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Dr. Jane Doe"
                    className={`w-full px-4 py-3 rounded-xl border-2 ${formErrors.name ? 'border-red-500 bg-red-50' : 'border-black bg-white'} text-black font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs`}
                    id="contact-name-input"
                  />
                  {formErrors.name && (
                    <p className="text-[11px] font-bold text-red-600">{formErrors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. jane.doe@university.edu"
                    className={`w-full px-4 py-3 rounded-xl border-2 ${formErrors.email ? 'border-red-500 bg-red-50' : 'border-black bg-white'} text-black font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs`}
                    id="contact-email-input"
                  />
                  {formErrors.email && (
                    <p className="text-[11px] font-bold text-red-600">{formErrors.email}</p>
                  )}
                </div>
              </div>

              {/* Phone & Subject (2 columns) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    Phone Number <span className="text-neutral-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. +1 (555) 234-5678"
                    className="w-full px-4 py-3 rounded-xl border-2 border-black bg-white text-black font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
                    id="contact-phone-input"
                  />
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border-2 ${formErrors.subject ? 'border-red-500 bg-red-50' : 'border-black bg-white'} text-black font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs cursor-pointer`}
                    id="contact-subject-select"
                  >
                    <option value="">Select an Inquiry Subject...</option>
                    <option value="General Library Information">General Library Information</option>
                    <option value="Account & Library Card ID">Account & Library Card ID</option>
                    <option value="Book Borrowing & Digital Reader">Book Borrowing & Digital Reader</option>
                    <option value="Digital Resources & Papers">Digital Resources & Papers</option>
                    <option value="AI Recommendation Feedback">AI Recommendation Feedback</option>
                    <option value="Acquisition & Book Request">Acquisition & Book Request</option>
                    <option value="Technical Support & Bug Report">Technical Support & Bug Report</option>
                  </select>
                  {formErrors.subject && (
                    <p className="text-[11px] font-bold text-red-600">{formErrors.subject}</p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-black flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Message & Description <span className="text-red-500">*</span>
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {formData.message.length} characters
                  </span>
                </label>
                <textarea
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Please describe your question or research inquiry in detail..."
                  className={`w-full p-4 rounded-xl border-2 ${formErrors.message ? 'border-red-500 bg-red-50' : 'border-black bg-white'} text-black font-bold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black shadow-xs resize-y`}
                  id="contact-message-input"
                />
                {formErrors.message && (
                  <p className="text-[11px] font-bold text-red-600">{formErrors.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl border-2 border-black bg-black text-white hover:bg-neutral-800 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50"
                  id="contact-send-message-btn"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending Your Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-neutral-600">
                <ShieldCheck className="w-3.5 h-3.5 text-black" />
                <span>Your inquiries are confidential under academic privacy standards.</span>
              </div>
            </form>
          )}
        </section>

        {/* 2.2 CONTACT INFORMATION (RIGHT: 5 Cols) */}
        <section className="lg:col-span-5 space-y-6">
          
          {/* Contact Details Card */}
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="border-b-2 border-black pb-3 space-y-1">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black">
                <Info className="w-4 h-4 text-black" />
                Directory & Access
              </div>
              <h3 className="text-xl font-black text-black">
                Contact Information
              </h3>
            </div>

            <div className="space-y-5">
              
              {/* 1. Email */}
              <div className="flex items-start gap-4 p-3.5 rounded-2xl border-2 border-black bg-slate-50">
                <div className="p-2.5 rounded-xl bg-black text-white shrink-0 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black">Email Help Desk</h4>
                  <p className="text-xs font-bold text-neutral-800 break-all">
                    support@smartlibrary.edu
                  </p>
                  <p className="text-[11px] font-medium text-neutral-600 break-all">
                    librarian@smartlibrary.edu
                  </p>
                </div>
              </div>

              {/* 2. Phone */}
              <div className="flex items-start gap-4 p-3.5 rounded-2xl border-2 border-black bg-slate-50">
                <div className="p-2.5 rounded-xl bg-black text-white shrink-0 mt-0.5">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black">Direct Phone Lines</h4>
                  <p className="text-xs font-bold text-neutral-800 font-mono">
                    +1 (800) 555-BOOK
                  </p>
                  <p className="text-[11px] font-medium text-neutral-600 font-mono">
                    +1 (415) 890-READ (Circulation)
                  </p>
                </div>
              </div>

              {/* 3. Address */}
              <div className="flex items-start gap-4 p-3.5 rounded-2xl border-2 border-black bg-slate-50">
                <div className="p-2.5 rounded-xl bg-black text-white shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black">Campus Location</h4>
                  <p className="text-xs font-bold text-neutral-800 leading-snug">
                    Smart Library Pavilion, Building 4<br />
                    450 Academic Way, Cambridge, MA 02138
                  </p>
                </div>
              </div>

              {/* 4. Opening Hours */}
              <div className="flex items-start gap-4 p-3.5 rounded-2xl border-2 border-black bg-slate-50">
                <div className="p-2.5 rounded-xl bg-black text-white shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 w-full">
                  <h4 className="text-xs font-black uppercase tracking-wider text-black">Opening Hours</h4>
                  <div className="text-xs font-bold space-y-1 text-neutral-800">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-600">Mon – Fri:</span>
                      <span>8:00 AM – 10:00 PM</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-600">Sat – Sun:</span>
                      <span>9:00 AM – 8:00 PM</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-black/10 text-black">
                      <span className="flex items-center gap-1 font-black">
                        <Globe className="w-3 h-3 text-black" /> Digital Portal:
                      </span>
                      <span className="font-black text-green-700">24/7/365 Available</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Quick AI Help Box */}
          <div className="p-6 rounded-3xl border-2 border-black bg-black text-white space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-white text-black">
                <Sparkles className="w-4 h-4" />
              </div>
              <h4 className="font-black text-sm text-white">Need Instant Answers?</h4>
            </div>
            <p className="text-xs text-neutral-300 font-medium leading-relaxed">
              Ask our AI Research Assistant to find specific book chapters, generate summaries, or explain citations instantly.
            </p>
            <button
              onClick={onOpenAISearch}
              className="w-full py-2.5 px-4 rounded-xl bg-white text-black hover:bg-neutral-200 font-black text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>Launch AI Search Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </section>
      </div>

      {/* 3. FAQ PREVIEW SECTION */}
      <section className="bg-white border-2 border-black rounded-3xl p-6 sm:p-10 space-y-6 shadow-sm" id="faq-preview-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black">
              <HelpCircle className="w-4 h-4 text-black" />
              Quick Knowledge Base
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
              Frequently Asked Questions Preview
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium mt-1">
              Instant answers to common queries regarding registration, digital access, borrowing, and telemetry.
            </p>
          </div>

          <button
            onClick={() => navigate('faq')}
            className="px-4 py-2.5 rounded-xl border-2 border-black bg-black text-white hover:bg-neutral-800 font-black text-xs flex items-center gap-2 transition-colors shrink-0 shadow-xs"
            id="view-all-faqs-btn"
          >
            <span>View All FAQs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 5 Specific FAQ Accordion Items */}
        <div className="space-y-3">
          {PREVIEW_FAQS.map(faq => {
            const isExpanded = expandedFaqId === faq.id;

            return (
              <div
                key={faq.id}
                className="rounded-2xl border-2 border-black overflow-hidden bg-white shadow-xs transition-all"
              >
                <button
                  onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  id={`faq-preview-toggle-${faq.id}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-black text-white font-mono text-xs font-black flex items-center justify-center shrink-0">
                      ?
                    </span>
                    <h3 className="font-black text-sm sm:text-base text-black">
                      {faq.question}
                    </h3>
                  </div>

                  <div className="p-1.5 rounded-lg border border-black bg-white text-black shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-neutral-800 font-medium leading-relaxed border-t border-black/10 bg-slate-50 animate-in fade-in">
                    <p>{faq.answer}</p>
                    <div className="pt-3 flex items-center justify-between text-[11px] font-bold text-neutral-600">
                      <span>Verified Academic Staff Answer</span>
                      <button
                        onClick={() => navigate('faq')}
                        className="text-black hover:underline font-black flex items-center gap-1"
                      >
                        <span>Read complete guide</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. MAP SECTION: LIBRARY LOCATION & INTERACTIVE CAMPUS MAP */}
      <section className="bg-white border-2 border-black rounded-3xl p-6 sm:p-10 space-y-6 shadow-sm" id="map-section">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black">
              <Navigation className="w-4 h-4 text-black" />
              Campus Map & Directions
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-black tracking-tight mt-1">
              Library Location & Interactive Map
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium mt-1">
              Smart Library Pavilion • 450 Academic Way, Cambridge, MA 02138
            </p>
          </div>

          {/* Map Controls */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Map Style Switcher */}
            <div className="flex items-center rounded-xl border-2 border-black bg-white p-0.5">
              {(['standard', 'satellite', 'dark'] as const).map(style => (
                <button
                  key={style}
                  onClick={() => setMapStyle(style)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black capitalize transition-colors ${
                    mapStyle === style ? 'bg-black text-white' : 'text-black hover:bg-slate-100'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMapZoom(prev => Math.min(prev + 0.25, 2))}
                className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black shadow-xs"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMapZoom(prev => Math.max(prev - 0.25, 0.75))}
                className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black shadow-xs"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setMapZoom(1); setActiveFacility(null); }}
                className="p-2 rounded-xl border-2 border-black bg-white hover:bg-slate-100 text-black shadow-xs"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        {/* Interactive Map Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Map Canvas / Stage (8 Cols) */}
          <div className="lg:col-span-8 relative aspect-[16/10] rounded-2xl border-2 border-black overflow-hidden bg-slate-100 shadow-inner group">
            
            {/* Background Style Simulator */}
            <div
              className={`w-full h-full transition-all duration-300 flex items-center justify-center relative ${
                mapStyle === 'satellite'
                  ? 'bg-emerald-950 text-white'
                  : mapStyle === 'dark'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-slate-100 text-black'
              }`}
              style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center center' }}
            >
              {/* Campus Grid Blueprint Overlay */}
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px]" />

              {/* Campus Road Network */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 border-y-2 border-dashed border-neutral-400 bg-neutral-300/50 flex items-center justify-around text-[10px] font-mono font-bold text-neutral-600">
                <span>Academic Way East</span>
                <span>University Boulevard</span>
                <span>Scholars Quad West</span>
              </div>

              {/* Main Building Polygon */}
              <div className="absolute top-1/3 left-1/3 w-64 h-44 rounded-2xl border-2 border-black bg-white shadow-xl p-4 flex flex-col justify-between z-10">
                <div className="flex items-center justify-between border-b border-black pb-1">
                  <div className="flex items-center gap-1.5 font-black text-xs text-black">
                    <Building2 className="w-4 h-4 text-black" />
                    <span>Smart Library Pavilion</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded-sm bg-green-500 text-white text-[9px] font-black">
                    OPEN
                  </span>
                </div>
                <div className="text-[10px] text-neutral-600 space-y-0.5 font-bold">
                  <p>Building 4 • Floor 1–5</p>
                  <p>Main Entrance & Quiet Reading Hall</p>
                </div>
                <div className="pt-1 border-t border-black/10 flex items-center justify-between text-[10px] font-black text-black">
                  <span>GPS: 42.3736° N, 71.1097° W</span>
                </div>
              </div>

              {/* Interactive Hotspot Pins */}
              {CAMPUS_FACILITIES.map(facility => {
                const IconComponent = facility.icon;
                const isSelected = activeFacility === facility.id;

                return (
                  <button
                    key={facility.id}
                    onClick={() => setActiveFacility(isSelected ? null : facility.id)}
                    className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full border-2 border-black shadow-lg transition-all hover:scale-110 cursor-pointer ${
                      isSelected
                        ? 'bg-black text-white ring-4 ring-black/20'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                    style={{ left: facility.coords.split(' ')[0], top: facility.coords.split(' ')[1] }}
                    title={facility.name}
                  >
                    <IconComponent className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            {/* Map Top Status Pill */}
            <div className="absolute top-3 left-3 z-30 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-black/90 text-white text-xs font-black border border-white shadow flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Live Campus Open • Closes 10:00 PM
              </span>
            </div>

            {/* Map Bottom Hint */}
            <div className="absolute bottom-3 right-3 z-30 pointer-events-none">
              <span className="px-2.5 py-1 rounded-lg bg-white/95 text-black text-[11px] font-bold border border-black shadow">
                Click map pins to inspect library wings
              </span>
            </div>
          </div>

          {/* Facility Info & Transit Directions (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Selected Wing Details */}
            <div className="p-5 rounded-2xl border-2 border-black bg-slate-50 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {activeFacility ? 'Selected Facility' : 'Campus Facilities'}
              </h4>

              {activeFacility ? (
                (() => {
                  const item = CAMPUS_FACILITIES.find(f => f.id === activeFacility);
                  if (!item) return null;
                  const Icon = item.icon;
                  return (
                    <div className="space-y-2 animate-in fade-in">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-black text-white">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h5 className="font-black text-sm text-black">{item.name}</h5>
                      </div>
                      <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                        {item.desc}
                      </p>
                      <button
                        onClick={() => setActiveFacility(null)}
                        className="text-xs font-black text-black hover:underline"
                      >
                        ← Show all facilities
                      </button>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-neutral-700 font-medium">
                    Click any point of interest on the interactive map to view wing amenities, study desks, and quiet labs.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {CAMPUS_FACILITIES.map(f => (
                      <button
                        key={f.id}
                        onClick={() => setActiveFacility(f.id)}
                        className="p-2 rounded-xl border border-black bg-white hover:bg-slate-100 text-left text-[11px] font-bold text-black truncate"
                      >
                        • {f.name.split(' ')[0]} {f.name.split(' ')[1]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Transit & Commute Options */}
            <div className="p-5 rounded-2xl border-2 border-black bg-white space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" />
                Transit & Commute Directions
              </h4>

              <div className="space-y-2 text-xs font-bold text-neutral-800">
                <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 border border-black">
                  <Bus className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-black">Subway & Bus:</span>
                    <p className="text-[11px] font-medium text-neutral-600">Red Line (Harvard Square Station, 4 min walk) • Bus 1, 68, 69.</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50 border border-black">
                  <Car className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-black">Visitor Parking:</span>
                    <p className="text-[11px] font-medium text-neutral-600">Underground Garage P4 on Academic Way. Free for student library card holders.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
