import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageTab } from '../types/prompt';

interface NavbarProps {
  activeTab: PageTab;
  isAdminLoggedIn: boolean;
  onNavigate: (tab: PageTab) => void;
}

const PRIMARY_NAV: { id: PageTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'prompts', label: 'Prompts' },
  { id: 'photo-prompts', label: 'Photo Prompts' },
  { id: 'video-prompts', label: 'Video Prompts' },
  { id: 'advertise', label: 'Advertise With Us' },
];

const SECONDARY_NAV: { id: PageTab; label: string }[] = [
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'disclaimer', label: 'Disclaimer' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  isAdminLoggedIn,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (tab: PageTab) => {
    onNavigate(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#07070A]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer text-left text-base font-bold tracking-tight text-white transition-colors hover:text-violet-300 whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500"
        >
          AI Super Master Prompt Free
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6">
          {PRIMARY_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`cursor-pointer border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 ${
                  isActive
                    ? 'border-violet-500 text-white'
                    : 'border-transparent text-zinc-400 hover:border-zinc-700 hover:text-zinc-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA action (+ mobile menu toggle); Admin link hidden from public visitors */}
        <div className="flex items-center gap-3 shrink-0">
          {isAdminLoggedIn ? (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                activeTab === 'admin'
                  ? 'bg-violet-500 text-white'
                  : 'bg-violet-600 text-white hover:bg-violet-500'
              }`}
            >
              Admin Studio
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className={`hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                activeTab === 'contact'
                  ? 'bg-violet-500 text-white'
                  : 'bg-violet-600 text-white hover:bg-violet-500'
              }`}
            >
              Contact Us
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-[#0B0B10] px-4 py-4 lg:hidden">
          <div className="mx-auto max-w-7xl space-y-3">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-violet-600/20 text-violet-200'
                        : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {isAdminLoggedIn && (
              <div className="border-t border-zinc-800/80 pt-3">
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
                >
                  Admin Studio
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
