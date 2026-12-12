import React from 'react';
import { PageTab } from '../types/prompt';

export type AdPlacement =
  | 'header'
  | 'sidebar'
  | 'between-posts'
  | 'inside-prompt'
  | 'footer';

interface AdSenseSlotProps {
  placement: AdPlacement;
  onAdvertiseClick: (tab: PageTab) => void;
}

const SLOT_SPECS: Record<
  AdPlacement,
  {
    title: string;
    dimensions: string;
    slotId: string;
    containerClass: string;
  }
> = {
  header: {
    title: 'Google AdSense Header Banner',
    dimensions: '728 × 90 Responsive Leaderboard',
    slotId: 'ad-slot-header-leaderboard',
    containerClass: 'min-h-[90px] w-full flex-col sm:flex-row sm:justify-between px-5 py-3.5',
  },
  sidebar: {
    title: 'Google AdSense Sidebar Unit',
    dimensions: '300 × 250 / 300 × 600 Display Ad',
    slotId: 'ad-slot-sidebar-rectangle',
    containerClass: 'min-h-[250px] w-full flex-col justify-center text-center p-6',
  },
  'between-posts': {
    title: 'Google AdSense Between-Posts Unit',
    dimensions: 'Responsive Fluid In-Feed Ad',
    slotId: 'ad-slot-infeed-between',
    containerClass: 'min-h-[110px] w-full flex-col sm:flex-row sm:justify-between px-5 py-4',
  },
  'inside-prompt': {
    title: 'Google AdSense Inside-Prompt Unit',
    dimensions: '336 × 280 / Responsive In-Article Ad',
    slotId: 'ad-slot-inside-prompt',
    containerClass: 'min-h-[100px] w-full flex-col sm:flex-row sm:justify-between px-5 py-3.5',
  },
  footer: {
    title: 'Google AdSense Footer Banner',
    dimensions: '728 × 90 Responsive Footer Ad',
    slotId: 'ad-slot-footer-banner',
    containerClass: 'min-h-[90px] w-full flex-col sm:flex-row sm:justify-between px-5 py-3.5',
  },
};

export const AdSenseSlot: React.FC<AdSenseSlotProps> = ({ placement, onAdvertiseClick }) => {
  const spec = SLOT_SPECS[placement];

  return (
    <aside
      aria-label={`Advertisement - ${spec.title}`}
      data-ad-placement={placement}
      data-adsense-slot={spec.slotId}
      className={`flex items-center gap-3 rounded-xl border border-dashed border-zinc-800 bg-[#0C0C11] transition-colors hover:border-violet-800/60 ${spec.containerClass}`}
    >
      {/* Replace with your live <ins class="adsbygoogle"> unit after AdSense approval */}
      <div className={placement === 'sidebar' ? 'space-y-1.5' : 'space-y-0.5'}>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Advertisement
        </p>
        <p className="text-sm font-medium text-zinc-300">{spec.title}</p>
        <p className="font-mono text-xs text-zinc-500 tabular-nums">{spec.dimensions}</p>
      </div>

      <button
        type="button"
        onClick={() => onAdvertiseClick('advertise')}
        className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-violet-300 transition-colors hover:border-violet-500 hover:bg-violet-950/50 hover:text-violet-200 whitespace-nowrap shrink-0"
      >
        Advertise Here
      </button>
    </aside>
  );
};
