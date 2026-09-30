import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Layers, UploadCloud, Sun, Moon, Radio, History } from 'lucide-react';
import { Button } from './ui/button';

interface NavbarProps {
  onOpenUpload: () => void;
  runCount: number;
  liveCardCount?: number;
  isLiveConnected?: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenUpload,
  runCount,
  liveCardCount = 0,
  isLiveConnected = true,
  theme,
  toggleTheme,
}) => {
  const location = useLocation();
  const isRunsRoute = location.pathname.startsWith('/runs');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md transition-colors supports-backdrop-filter:bg-background/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand Container & Main Nav Links */}
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-primary/10 border border-border/80 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 text-foreground/90 transition-transform group-hover:scale-105" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm sm:text-base tracking-tight text-foreground truncate">
                  Evinous
                </span>
                <span className="text-muted-foreground/40 font-light hidden xs:inline sm:inline">/</span>
                <span className="text-xs sm:text-sm text-muted-foreground font-medium truncate hidden xs:inline sm:inline">
                  Desk
                </span>
              </div>
            </div>
          </div>

          {/* Primary Route Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg border border-border/60">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-background text-foreground shadow-2xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                }`
              }
            >
              <Radio className="w-3.5 h-3.5 text-emerald-500" />
              <span>Live Desk</span>
              {liveCardCount > 0 && (
                <span className="hidden sm:inline font-mono text-[10px] tabular-nums px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  {liveCardCount}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/runs"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-background text-foreground shadow-2xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                }`
              }
            >
              <History className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Runs Archive</span>
              <span className="hidden sm:inline font-mono text-[10px] tabular-nums px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground">
                {runCount}
              </span>
            </NavLink>
          </nav>
        </div>

        {/* Actions Container */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Dynamic Route Status Pill */}
          {!isRunsRoute ? (
            <div
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border/60 bg-muted/30 text-xs font-mono"
              title="Connected to Live Manager-Ampere Preview Engine"
            >
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${isLiveConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isLiveConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              </span>
              <span className="text-muted-foreground text-[11px] tracking-tight">AMPERE //</span>
              <span className="font-medium text-foreground text-[11px]">
                {isLiveConnected ? 'LIVE FEED' : 'OFFLINE'}
              </span>
            </div>
          ) : (
            <div
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border/60 bg-muted/30 text-xs font-mono"
              title="Connected to Cloudflare D1 Edge SQLite Database"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="text-muted-foreground text-[11px] tracking-tight">D1 INDEX //</span>
              <span className="font-medium text-foreground text-[11px]">
                {runCount} {runCount === 1 ? 'RUN' : 'RUNS'}
              </span>
            </div>
          )}

          {/* Upload Run CTA (always accessible or highlighted in runs) */}
          <Button
            onClick={onOpenUpload}
            size="sm"
            variant={isRunsRoute ? 'default' : 'outline'}
            className="h-8 px-3 text-xs font-medium gap-1.5 rounded-lg cursor-pointer shadow-xs transition-all hover:shadow-sm"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Upload Run</span>
          </Button>

          {/* Theme Toggle Button */}
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/60 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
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
