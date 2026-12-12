import React from 'react';
import { Search, X } from 'lucide-react';
import { ALL_CATEGORIES, PromptCategory } from '../types/prompt';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: PromptCategory | 'All';
  onCategoryChange: (cat: PromptCategory | 'All') => void;
  totalCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  totalCount,
}) => {
  return (
    <section className="relative overflow-hidden border-b border-zinc-800/80 bg-[#07070A]">
      {/* Subtle violet ambient radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-violet-700/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            Free Curated AI Prompt Library
          </p>
          <h1
            className="mt-3 font-extrabold tracking-tight text-white"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', lineHeight: 1.08 }}
          >
            AI Super Master Prompt Free
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Copy ready-to-use prompts for ChatGPT, Midjourney photography, AI video cinema,
            business growth, YouTube scripts, Facebook marketing, and focused study.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mt-8 max-w-2xl">
          <label htmlFor="prompt-search-input" className="sr-only">
            Search AI prompts
          </label>
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 h-5 w-5 text-zinc-400"
            />
            <input
              id="prompt-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search prompts by keyword, model, or category (e.g. YouTube, watch, SEO)..."
              className="min-h-[48px] w-full rounded-xl border border-zinc-800 bg-[#101016] py-3 pl-12 pr-12 text-sm text-white placeholder-zinc-500 transition-colors focus:border-violet-500 focus:outline-none sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Category Filters */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter prompts by category"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => onCategoryChange('All')}
              className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'border-violet-500 bg-violet-600 text-white'
                  : 'border-zinc-800 bg-[#101015] text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              All Prompts
            </button>
            {ALL_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(category)}
                  className={`min-h-[40px] cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-800 bg-[#101015] text-zinc-300 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-zinc-400 tabular-nums">
            Showing {totalCount} {totalCount === 1 ? 'prompt' : 'prompts'}
          </p>
        </div>
      </div>
    </section>
  );
};
