import React, { useState } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { Menu, X, ChevronLeft } from 'lucide-react';

interface DashboardWrapperProps {
  children: React.ReactNode;
  currentView: string;
  navigate: (route: string, param?: string) => void;
}

export const DashboardWrapper: React.FC<DashboardWrapperProps> = ({ children, currentView, navigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNavigate = (view: string) => {
    setIsMobileMenuOpen(false);
    navigate(view);
  };

  return (
    <div className="flex flex-col md:flex-row w-full md:h-[calc(100vh-4rem)] min-h-[calc(100vh-4rem)] text-slate-900 overflow-hidden">
      {/* Mobile Top Sub-bar */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-black/10 bg-white/80 backdrop-blur-xl sticky top-16 z-30 shrink-0">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="px-3 py-2 rounded-xl border border-black/15 bg-white/70 backdrop-blur-md text-xs font-black flex items-center gap-2 shadow-xs"
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>Student Menu</span>
        </button>

        <span className="text-xs font-black uppercase tracking-wider text-slate-900">
          {currentView.replace(/-/g, ' ')}
        </span>
      </div>

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-md flex pt-16 animate-in fade-in">
          <div className="w-80 max-w-[85vw] bg-white/90 backdrop-blur-2xl h-full border-r border-white/80 shadow-2xl overflow-y-auto">
            <DashboardSidebar
              currentView={currentView}
              onNavigate={handleNavigate}
            />
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Desktop Persistent Sidebar - Fixed to screen, completely non-scrollable */}
      <aside className="hidden md:flex flex-col w-72 lg:w-80 shrink-0 h-full overflow-hidden border-r border-black/10 bg-white/75 backdrop-blur-xl z-20 select-none">
        <DashboardSidebar
          currentView={currentView}
          onNavigate={handleNavigate}
        />
      </aside>

      {/* Main Content Area - Full Screen Width, Only this area scrolls! */}
      <main className="flex-1 h-full min-w-0 p-4 sm:p-6 lg:p-8 xl:p-10 overflow-y-auto overflow-x-hidden w-full scroll-smooth">
        <div className="w-full space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
};
