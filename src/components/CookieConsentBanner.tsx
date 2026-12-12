import React from 'react';
import { Cookie } from 'lucide-react';
import { PageTab } from '../types/prompt';

interface CookieConsentBannerProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onOpenPrivacy: (tab: PageTab) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  visible,
  onAccept,
  onDecline,
  onOpenPrivacy,
}) => {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie Consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-800 bg-[#0B0B10]/95 px-4 py-3 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 text-xs text-zinc-300 sm:items-center">
          <Cookie className="mt-0.5 h-4 w-4 shrink-0 text-violet-400 sm:mt-0" />
          <p className="leading-snug">
            We use cookies for essential site preferences and Google AdSense advertising. Review
            our{' '}
            <button
              type="button"
              onClick={() => onOpenPrivacy('privacy')}
              className="cursor-pointer font-semibold text-violet-400 underline hover:text-violet-300"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white whitespace-nowrap"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="cursor-pointer rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};
