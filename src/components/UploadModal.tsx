import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Tag,
} from 'lucide-react';
import { sanitizeCards } from '../lib/database';
import type { RunRecord, IntelligenceCard } from '../types/card';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (newRun: RunRecord) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
}) => {
  const [runName, setRunName] = useState('');
  const [labelsInput, setLabelsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setRunName('');
    setLabelsInput('');
    setNotes('');
    setJsonText('');
    setFileName('');
    setIsDragging(false);
    setError(null);
    setIsProcessing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Reset form when modal closes or opens
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    setFileName(file.name);
    if (!runName) {
      setRunName(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonText(content);
    };
    reader.onerror = () => {
      setError('Failed to read file.');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        processFile(file);
      } else {
        setError('Please drop a valid .json file.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonText.trim()) {
      setError('Please provide JSON card data.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      let rawData: unknown;
      try {
        rawData = JSON.parse(jsonText);
      } catch {
        throw new Error('Invalid JSON format. Please verify the syntax.');
      }

      let parsedCards: IntelligenceCard[] = [];
      if (Array.isArray(rawData)) {
        parsedCards = rawData;
      } else if (rawData && typeof rawData === 'object' && 'cards' in rawData && Array.isArray((rawData as { cards: unknown[] }).cards)) {
        parsedCards = (rawData as { cards: IntelligenceCard[] }).cards;
      } else if (rawData && typeof rawData === 'object' && 'items' in rawData && Array.isArray((rawData as { items: unknown[] }).items)) {
        parsedCards = (rawData as { items: IntelligenceCard[] }).items;
      } else {
        throw new Error('JSON must contain an array of cards or an object with a "cards" property.');
      }

      if (parsedCards.length === 0) {
        throw new Error('No intelligence cards found in the provided JSON.');
      }

      const sanitized = sanitizeCards(parsedCards);
      const categoriesSet = new Set<string>();
      sanitized.forEach((c) => {
        if (c.category) categoriesSet.add(c.category);
      });

      // Parse comma-separated labels
      const parsedLabels = labelsInput
        .split(',')
        .map((l) => l.trim().toLowerCase())
        .filter((l) => l.length > 0);

      const newRun: RunRecord = {
        id: `run_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        run_name: runName.trim() || `Run ${new Date().toLocaleDateString()}`,
        uploaded_at: new Date().toISOString(),
        card_count: sanitized.length,
        categories: Array.from(categoriesSet),
        cards: sanitized,
        source_filename: fileName || undefined,
        notes: notes.trim() || undefined,
        labels: parsedLabels,
      };

      onUploadSuccess(newRun);
      handleClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to import cards.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Container */}
      <Card className="relative z-10 w-full max-w-xl shadow-2xl border-border bg-card overflow-hidden my-auto text-left max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border bg-muted/20 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary text-primary-foreground">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Upload Intelligence Run
              </h2>
              <p className="text-xs text-muted-foreground">
                Import JSON output cards from pipeline synthesis
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="h-8 w-8 rounded-full cursor-pointer hover:bg-muted"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Run Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Run Name / Descriptor
            </label>
            <input
              type="text"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              placeholder="e.g., Weekend Box Office & Streaming Run"
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Run Labels / Tags */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-primary" />
                <span>Run Labels & Tags</span>
              </label>
              <span className="text-[11px] text-muted-foreground">Comma-separated</span>
            </div>
            <input
              type="text"
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              placeholder="e.g. baseline, v2-test, temp-0.2, entertainment"
              className="w-full px-3 py-1.5 font-mono text-xs rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Drag & Drop File Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-muted hover:border-border bg-muted/10'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="p-3 rounded-full bg-background border shadow-xs text-muted-foreground">
                <FileCode className="w-6 h-6" />
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Click to upload</span> or drag and drop
              </div>
              <p className="text-[11px] text-muted-foreground/80">
                JSON files (e.g. dual_mode_intelligence_cards.json)
              </p>
            </div>
          </div>

          {fileName && (
            <div className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/20 text-xs">
              <div className="flex items-center gap-2 truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-medium truncate text-foreground">{fileName}</span>
              </div>
              <Badge variant="secondary" className="font-mono text-[10px]">
                Ready
              </Badge>
            </div>
          )}

          {/* Optional Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Run Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Evaluated with 2026-09-22 box office clusters"
              className="w-full px-3 py-1.5 text-xs rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Raw JSON Input / Fallback */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground">
                Or Paste JSON Directly
              </label>
              {jsonText && (
                <button
                  type="button"
                  onClick={() => setJsonText('')}
                  className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Clear JSON
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste JSON cards array here..."
              className="w-full p-2.5 font-mono text-[11px] rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none leading-relaxed"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={isProcessing}
              className="text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isProcessing || !jsonText.trim()}
              className="gap-2 text-xs cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Save & Import Run</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
