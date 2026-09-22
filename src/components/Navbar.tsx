import React from 'react';
import { 
  Layers, 
  Sun, 
  Moon, 
  UploadCloud, 
  ShieldCheck
} from 'lucide-react';

interface NavbarProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onOpenUpload: () => void;
  runCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  toggleTheme,
  onOpenUpload,
  runCount,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full border-b backdrop-blur-md bg-white/75 dark:bg-[#0c0c0e]/80 border-slate-200 dark:border-[#202024] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center font-bold tracking-tight shadow-sm">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base sm:text-lg tracking-tight text-slate-900 dark:text-zinc-100">
                Evinous Intelligence
              </span>
              <span className="text-[10px] uppercase font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700/60">
                Card Viewer
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-500 hidden sm:block">
              Multi-run dossier validation & synthesis cards
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Store Indicator */}
          <div 
            title="Local-first storage engine: 100% uptime with zero external cloud database dependencies."
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-slate-50 dark:bg-zinc-900/80 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Zero-Downtime Store</span>
            <span className="text-slate-400 dark:text-zinc-600">|</span>
            <span>{runCount} {runCount === 1 ? 'Run' : 'Runs'}</span>
          </div>

          {/* Upload Button */}
          <button
            onClick={onOpenUpload}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span className="hidden sm:inline">Upload Run</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-zinc-700/60"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
};
