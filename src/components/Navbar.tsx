import React from 'react';
import { Layers, Sun, Moon, UploadCloud } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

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
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-md transition-colors font-sans select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Container */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-b from-foreground/10 to-foreground/5 border border-foreground/15 shadow-2xs text-foreground shrink-0 group transition-all">
            <Layers className="w-4 h-4 text-foreground/90 transition-transform group-hover:scale-105" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm sm:text-base tracking-tight text-foreground truncate">
                Evinous
              </span>
              <span className="text-muted-foreground/40 font-light hidden xs:inline sm:inline">/</span>
              <span className="text-xs sm:text-sm text-muted-foreground font-medium truncate hidden xs:inline sm:inline">
                Intelligence Desk
              </span>
              <Badge
                variant="outline"
                className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0 text-muted-foreground/80 border-border/80 bg-muted/30 hidden sm:inline-flex"
              >
                D1 Edge
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground/80 hidden md:block truncate">
              Autonomous Cultural &amp; Entertainment Intelligence Dossiers
            </p>
          </div>
        </div>

        {/* Actions Container */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Edge D1 Index Status Pill */}
          <div
            className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border/60 bg-muted/30 text-xs font-mono"
            title="Connected to Cloudflare D1 Edge SQLite Database"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]"></span>
            </span>
            <span className="text-muted-foreground text-[11px] tracking-tight">INDEX //</span>
            <span className="font-medium text-foreground text-[11px]">
              {runCount} {runCount === 1 ? 'RUN' : 'RUNS'}
            </span>
          </div>

          {/* Upload Run CTA */}
          <Button
            onClick={onOpenUpload}
            size="sm"
            className="h-8.5 px-3 text-xs font-medium gap-1.5 rounded-lg cursor-pointer shadow-xs transition-all hover:shadow-sm"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Run</span>
          </Button>

          {/* Theme Toggle Button */}
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="h-8.5 w-8.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/60 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700 transition-transform" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
};
