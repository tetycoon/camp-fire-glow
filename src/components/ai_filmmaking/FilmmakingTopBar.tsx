import React from 'react';
import logo from '../../assets/tech_tycoon_logo.png';

type FilmmakingTopBarProps = {
  batchName: string;
  compactDate: string;
  onRegister: () => void;
};

// Sticky top bar of the AI Filmmaking page. Also pre-rendered into the static
// HTML at build time (src/prerender/filmmakingShell.tsx), so keep it free of
// browser-only code during render. The data-ff-* attributes let the static
// shell's inline script refresh the date before React loads.
const FilmmakingTopBar: React.FC<FilmmakingTopBarProps> = ({ batchName, compactDate, onRegister }) => (
  <header className="sticky top-0 z-40 bg-slate-950/95 border-b border-blue-500/25 backdrop-blur-xl">
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
      {/* Brand Logo */}
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src={logo}
          alt="Tech Tycoon"
          width={36}
          height={36}
          className="w-8 h-8 sm:w-9 sm:h-9 object-contain rounded-lg bg-white/10 p-1 shrink-0"
        />
        <div className="truncate">
          <span className="text-xs sm:text-sm font-black tracking-tight text-white block leading-none">
            TECH TYCOON
          </span>
          <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-cyan-400 font-bold block mt-0.5 truncate">
            AI Filmmaking Live Studio
          </span>
        </div>
      </div>

      {/* Center Announcement Pill (Desktop) */}
      <div className="hidden lg:flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-950/80 border border-blue-500/30 text-xs">
        <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
        <span className="font-bold text-blue-200">Live Virtual Masterclass:</span>
        <span className="text-white font-semibold" data-ff="batch-name">{batchName}</span>
      </div>

      {/* Right CTA */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-bold text-[11px]">
          <span data-ff="compact-date">{compactDate}</span> • 10:00 AM IST
        </span>
        <button
          type="button"
          onClick={onRegister}
          data-ff="reserve"
          className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-lg shadow-blue-600/30 transition-all cursor-pointer whitespace-nowrap"
        >
          Register @ ₹99 →
        </button>
      </div>
    </div>
  </header>
);

export default FilmmakingTopBar;
