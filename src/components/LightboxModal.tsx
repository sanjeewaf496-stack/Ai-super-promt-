import React, { useEffect, useState } from 'react';
import { Calendar, Check, Copy, Eye, Heart, Share2, X } from 'lucide-react';
import { PageTab, PromptItem } from '../types/prompt';
import { AdSenseSlot } from './AdSenseSlot';

interface LightboxModalProps {
  prompt: PromptItem | null;
  isLiked: boolean;
  onToggleLike: (prompt: PromptItem) => void;
  onClose: () => void;
  onAdvertiseClick: (tab: PageTab) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  prompt,
  isLiked,
  onToggleLike,
  onClose,
  onAdvertiseClick,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!prompt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [prompt, onClose]);

  if (!prompt) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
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
        // Ignore cancel
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={prompt.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0E0E14] p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-md border border-violet-500/30 bg-violet-600/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
                {prompt.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                <Calendar className="h-3.5 w-3.5" />
                <span>{prompt.createdDate}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                <Eye className="h-3.5 w-3.5" />
                <span>{prompt.views} views</span>
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">{prompt.title}</h2>
            {prompt.modelHint && (
              <p className="mt-1 text-xs text-zinc-400">{prompt.modelHint}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close prompt page"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {prompt.imageUrl && (
          <div className="mb-5 overflow-hidden rounded-xl border border-zinc-800 bg-black">
            <img
              src={prompt.imageUrl}
              alt={prompt.title}
              referrerPolicy="no-referrer"
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        <div className="rounded-xl border border-zinc-800 bg-[#08080C] p-4 sm:p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Full Prompt Text
          </p>
          <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-zinc-200">
            {prompt.promptText}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-violet-600 text-white hover:bg-violet-500'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Prompt Copied' : 'Copy Full Prompt'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleLike(prompt)}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium tabular-nums transition-colors ${
              isLiked
                ? 'border-violet-500/60 bg-violet-600/20 text-violet-200'
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-violet-400 text-violet-400' : ''}`} />
            <span>{prompt.likes} Likes</span>
          </button>
        </div>

        {/* Inside Prompt Page Google AdSense Unit */}
        <div className="mt-6 border-t border-zinc-800 pt-5">
          <AdSenseSlot
            placement="inside-prompt"
            onAdvertiseClick={(tab) => {
              onClose();
              onAdvertiseClick(tab);
            }}
          />
        </div>
      </div>
    </div>
  );
};
