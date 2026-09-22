import React from 'react';
import { Layers, Sun, Moon, UploadCloud, ShieldCheck } from 'lucide-react';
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
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md transition-colors font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold tracking-tight shadow-xs shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm sm:text-base tracking-tight truncate text-foreground">
                Evinous Intelligence
              </span>
              <Badge variant="secondary" className="text-[10px] uppercase font-mono px-1.5 py-0 tracking-wider">
                Synthesis Desk
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground hidden sm:block truncate">
              Cultural Intelligence &amp; Signal Synthesis
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Active Store Indicator */}
          <Badge
            variant="outline"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-normal"
            title="Cloudflare D1 edge database synchronized"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-muted-foreground font-mono text-[11px]">D1 Index</span>
            <span className="text-border">|</span>
            <span className="font-mono text-[11px] font-medium text-foreground">{runCount} {runCount === 1 ? 'Run' : 'Runs'}</span>
          </Badge>

          {/* Upload Button */}
          <Button
            onClick={onOpenUpload}
            size="sm"
            className="gap-1.5 cursor-pointer shadow-xs text-xs font-medium"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Run</span>
          </Button>

          {/* Theme Toggle */}
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="h-9 w-9 cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-foreground transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-foreground transition-transform" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
};
