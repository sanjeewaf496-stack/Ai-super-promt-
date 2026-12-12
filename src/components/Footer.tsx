import React from 'react';
import { OWNER_DETAILS, PageTab } from '../types/prompt';

interface FooterProps {
  onNavigate: (tab: PageTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (tab: PageTab) => {
    onNavigate(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-zinc-800/80 bg-[#07070A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => go('home')}
              className="cursor-pointer text-left text-lg font-bold tracking-tight text-white hover:text-violet-300"
            >
              AI Super Master Prompt Free
            </button>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
              Free, curated master prompts for ChatGPT, Midjourney Photo, AI Video, Business,
              YouTube, Facebook, and Study. Maintained by {OWNER_DETAILS.name}.
            </p>
            <p className="mt-4 text-xs text-zinc-500">
              WhatsApp: {OWNER_DETAILS.phone} · Email: {OWNER_DETAILS.email}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('prompts')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Prompts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('photo-prompts')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Photo Prompts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('video-prompts')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Video Prompts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('advertise')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Advertise With Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Information & Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('contact')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('privacy')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('terms')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('disclaimer')}
                  className="cursor-pointer text-zinc-300 hover:text-violet-300"
                >
                  Disclaimer
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>Copyright 2026 AI Super Master Prompt Free. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => go('privacy')}
              className="cursor-pointer hover:text-zinc-300"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => go('terms')}
              className="cursor-pointer hover:text-zinc-300"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => go('contact')}
              className="cursor-pointer hover:text-zinc-300"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => go('admin')}
              className="cursor-pointer text-zinc-600 hover:text-zinc-400"
            >
              Owner Login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
