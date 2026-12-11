import React, { useState } from 'react';
import logoImg from '../../f316d93f-1db7-4fd3-9f0e-b22f3eb5433f.png';
import {
  BookOpen,
  Sparkles,
  Shield,
  Heart,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
  Globe,
  FileText,
  Lock,
  Layers,
  Award
} from 'lucide-react';

interface FooterProps {
  navigate: (route: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'help' | null>(null);

  return (
    <>
      <footer className="bg-white text-black border-t-2 border-black pt-16 pb-12 transition-colors w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b-2 border-black">
            {/* Brand & Mission */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white p-1.5 border-2 border-black shadow-md flex items-center justify-center overflow-hidden">
                  <img
                    src={logoImg}
                    alt="Smart Library Logo"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div>
                  <span className="font-extrabold text-black text-lg tracking-tight">
                    Smart<span className="underline decoration-2">Library</span>
                  </span>
                  <span className="ml-2 text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-black text-white border border-black">
                    AI-POWERED
                  </span>
                </div>
              </div>

              <p className="text-sm text-black font-medium max-w-sm leading-relaxed">
                Discover. Read. Learn. Grow. Smart Library transforms academic and public reading with neural AI discovery, instant cloud access, distraction-free reading, and comprehensive habit analytics.
              </p>

              <div className="flex items-center gap-3 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-black text-black text-xs font-bold shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-black animate-pulse" />
                  Library Cloud Online
                </span>
                <span className="text-xs text-black font-mono font-bold">v3.4.2 Production</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-black uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2 text-xs font-bold">
                <li>
                  <button onClick={() => navigate('home')} className="text-black hover:underline transition-colors">
                    Home Page
                  </button>
                </li>
                <li>
                  <button onClick={() => {
                    navigate('about');
                    const el = document.getElementById('about-smart-library-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }} className="text-black hover:underline transition-colors font-black">
                    ℹ️ About Smart Library
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('categories')} className="text-black hover:underline transition-colors font-black">
                    🗂️ Explore Categories (10)
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('authors')} className="text-black hover:underline transition-colors font-black">
                    ✍️ Authors & Scholars
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('library')} className="text-black hover:underline transition-colors">
                    Explore Library
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('digital-resources')} className="text-black hover:underline transition-colors font-black">
                    📚 Digital Resources (E-Books & Papers)
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('ai-recommendations')} className="text-black hover:underline transition-colors flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-black" />
                    AI Recommendations
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('achievements')} className="text-black hover:underline transition-colors">
                    Leaderboard & Badges
                  </button>
                </li>
              </ul>
            </div>

            {/* Help & Policies */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-black uppercase tracking-wider">Help & FAQs</h4>
              <ul className="space-y-2 text-xs font-bold">
                <li>
                  <button
                    onClick={() => navigate('faq')}
                    className="text-black hover:underline transition-colors font-black"
                  >
                    ❓ FAQ Knowledge Base
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('contact')}
                    className="text-black hover:underline transition-colors font-black"
                  >
                    📞 Contact Help Desk
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setLegalModal('privacy')}
                    className="text-black hover:underline transition-colors"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setLegalModal('terms')}
                    className="text-black hover:underline transition-colors"
                  >
                    Terms & Conditions
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('login')} className="text-black hover:underline transition-colors">
                    Account Login
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('register')} className="text-black hover:underline transition-colors">
                    Get Started / Register
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('portals')} className="text-neutral-600 hover:text-black hover:underline transition-colors text-[11px]">
                    Institutional Portals Gateway
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Information */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-black uppercase tracking-wider">Contact & Desk</h4>
              <ul className="space-y-2.5 text-xs text-black font-semibold">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <span>Central Academic Campus, Research & Discovery Commons</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-black shrink-0" />
                  <span>helpdesk@smartlibrary.org</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-black shrink-0" />
                  <span>+1 (800) 555-READ</span>
                </li>
                <li className="pt-2 text-[11px] text-black">
                  <strong>Digital Reader:</strong> 24/7 Unlimited Access<br />
                  <strong>Circulation Desk:</strong> Mon - Sat: 8:00 AM - 10:00 PM
                </li>
              </ul>
            </div>
          </div>

          {/* Social Links & Copyright */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-black">
            <p>© {new Date().getFullYear()} Smart Library Systems. All rights reserved.</p>

            {/* Social media links */}
            <div className="flex items-center gap-5 text-xs text-black font-bold">
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                className="hover:underline transition-colors"
              >
                Twitter / X
              </a>
              <a
                href="#github"
                onClick={(e) => e.preventDefault()}
                className="hover:underline transition-colors"
              >
                GitHub
              </a>
              <a
                href="#linkedin"
                onClick={(e) => e.preventDefault()}
                className="hover:underline transition-colors"
              >
                LinkedIn
              </a>
              <a
                href="#discord"
                onClick={(e) => e.preventDefault()}
                className="hover:underline transition-colors"
              >
                Community Discord
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal & Help Center Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-3xl border-2 border-black p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto text-black"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="font-extrabold text-base text-black capitalize">
                {legalModal === 'help' && 'Smart Library Help Center & FAQ'}
                {legalModal === 'privacy' && 'Privacy Policy & Student Data Protection'}
                {legalModal === 'terms' && 'Terms of Service & Fair Circulation'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="text-black hover:bg-slate-100 p-1 rounded-lg text-sm font-black"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-black space-y-3 leading-relaxed font-medium">
              {legalModal === 'help' && (
                <>
                  <p className="font-extrabold text-black">How do I start reading digital books?</p>
                  <p>Simply click on any book card and press <strong>"Read Now"</strong> to open our built-in distraction-free digital e-reader with speech narration, font adjustments, and auto-bookmarking.</p>

                  <p className="font-extrabold text-black mt-2">How does the AI Recommendation system work?</p>
                  <p>Our neural model evaluates your recent reads, preferred genres, reading pace (WPM), and difficulty rating to surface high-affinity titles.</p>

                  <p className="font-extrabold text-black mt-2">Can I save books for later?</p>
                  <p>Yes! Add books to your "Want to Read" shelf or click the Heart icon on any card to favorite books.</p>
                </>
              )}

              {legalModal === 'privacy' && (
                <>
                  <p>Smart Library respects reader confidentiality and academic freedom. We adhere to rigorous student data protection standards:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Reading histories and annotations are encrypted and private to your account.</li>
                    <li>No personal student data or reading telemetry is sold to third parties.</li>
                    <li>AI suggestions run on secure, sandboxed inference engines without retaining sensitive PII.</li>
                  </ul>
                </>
              )}

              {legalModal === 'terms' && (
                <>
                  <p>Welcome to Smart Library. By utilizing this digital platform, you agree to fair academic use terms:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Digital volumes are made available under institutional research and educational fair-use licenses.</li>
                    <li>Automated scraping or unauthorized mass redistribution of copyrighted texts is strictly prohibited.</li>
                    <li>Respect community guidelines when participating in reader reviews and academic discussion boards.</li>
                  </ul>
                </>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-xl bg-black text-white text-xs font-bold border-2 border-black hover:bg-slate-800"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
