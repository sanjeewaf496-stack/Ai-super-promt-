import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Eye,
  Film,
  Heart,
  Image as ImageIcon,
  Maximize2,
  Share2,
} from 'lucide-react';
import { PromptItem } from '../types/prompt';

interface PromptCardProps {
  prompt: PromptItem;
  isLiked: boolean;
  onToggleLike: (prompt: PromptItem) => void;
  onOpenPrompt: (prompt: PromptItem) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  isLiked,
  onToggleLike,
  onOpenPrompt,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = prompt.promptText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleShare = async () => {
    const shareText = `${prompt.title}\n\n${prompt.promptText}\n\nFound on AI Super Master Prompt Free`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: prompt.title,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to inline share tray
      }
    }
    setShareOpen((prev) => !prev);
  };

  const copyShareSnippet = async () => {
    try {
      await navigator.clipboard.writeText(
        `${prompt.title} — ${prompt.promptText} (${window.location.href})`,
      );
      setShareCopied(true);
      window.setTimeout(() => {
        setShareCopied(false);
        setShareOpen(false);
      }, 1500);
    } catch {
      setShareOpen(false);
    }
  };

  const showVisualSlot =
    Boolean(prompt.imageUrl) ||
    prompt.type === 'photo' ||
    prompt.type === 'video' ||
    prompt.category === 'Photo Prompts' ||
    prompt.category === 'Video Prompts';

  const hasValidImage = Boolean(prompt.imageUrl) && !imgError;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/90 bg-[#101015] transition-colors duration-200 hover:border-violet-700/60">
      <div>
        {/* Image / Visual Preview */}
        {showVisualSlot && (
          <div
            onClick={() => onOpenPrompt(prompt)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenPrompt(prompt);
              }
            }}
            aria-label={`Open ${prompt.title}`}
            className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border-b border-zinc-800/80 bg-[#0A0A0F]"
          >
            {hasValidImage ? (
              <img
                src={prompt.imageUrl}
                alt={prompt.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#14111E] via-[#0C0B10] to-[#1A132B] p-6 text-center">
                {prompt.type === 'video' || prompt.category === 'Video Prompts' ? (
                  <Film className="mb-2.5 h-8 w-8 text-violet-400" />
                ) : (
                  <ImageIcon className="mb-2.5 h-8 w-8 text-violet-400" />
                )}
                <p className="text-sm font-semibold text-zinc-200">{prompt.title}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {prompt.type === 'video' || prompt.category === 'Video Prompts'
                    ? 'AI Cinema Motion Prompt'
                    : 'AI Visual Concept'}
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="absolute right-3 top-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/80 bg-black/75 text-zinc-200 backdrop-blur-sm transition-colors group-hover:border-violet-400 group-hover:text-white">
                <Maximize2 className="h-4 w-4" />
              </span>
            </div>

            {(prompt.type === 'video' || prompt.category === 'Video Prompts') && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-black/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                <Film className="h-3.5 w-3.5 text-violet-400" />
                <span>Video Prompt</span>
              </div>
            )}
          </div>
        )}

        {/* Card Content */}
        <div className="p-5">
          {/* Category Badge + Date & Views Metadata */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-md border border-violet-500/30 bg-violet-600/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300 whitespace-nowrap shrink-0">
              {prompt.category}
            </span>

            <div className="flex items-center gap-3 text-xs text-zinc-500 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{prompt.createdDate || '2026-12-11'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                <span>{prompt.views}</span>
              </span>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold leading-snug text-zinc-50">
            <button
              type="button"
              onClick={() => onOpenPrompt(prompt)}
              className="cursor-pointer text-left transition-colors hover:text-violet-300"
            >
              {prompt.title}
            </button>
          </h3>

          {prompt.modelHint && (
            <p className="mt-1 text-xs text-zinc-500">{prompt.modelHint}</p>
          )}

          {/* Prompt Text */}
          <div className="mt-3 rounded-lg border border-zinc-800/80 bg-[#09090D] p-3.5">
            <p
              className={`font-mono text-xs leading-relaxed text-zinc-300 ${
                expanded ? '' : 'line-clamp-5'
              }`}
            >
              {prompt.promptText}
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-zinc-800/60 pt-2">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="cursor-pointer text-[11px] font-medium text-zinc-400 hover:text-zinc-200"
              >
                {expanded ? 'Show less' : 'Read full text'}
              </button>
              <button
                type="button"
                onClick={() => onOpenPrompt(prompt)}
                className="cursor-pointer text-[11px] font-semibold text-violet-400 hover:text-violet-300"
              >
                Open Prompt Page
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer: Copy, Share, Like */}
      <div className="border-t border-zinc-800/70 bg-[#0C0C11] px-5 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-violet-600 text-white hover:bg-violet-500'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Prompt</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share ${prompt.title}`}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white whitespace-nowrap shrink-0"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLike(prompt)}
              aria-label={`Like ${prompt.title}`}
              aria-pressed={isLiked}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                isLiked
                  ? 'border-violet-500/60 bg-violet-600/20 text-violet-200'
                  : 'border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-violet-400 text-violet-400' : ''}`} />
              <span>{prompt.likes}</span>
            </button>
          </div>
        </div>

        {/* Share Fallback Tray */}
        {shareOpen && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-800/80 pt-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${prompt.title}\n\n${prompt.promptText}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-violet-500 hover:text-white"
            >
              WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-violet-500 hover:text-white"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={copyShareSnippet}
              className="cursor-pointer rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-violet-300 hover:border-violet-500"
            >
              {shareCopied ? 'Link Copied' : 'Copy Share Text'}
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
