import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileCode, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { sanitizeCards } from '../lib/database';
import type { RunRecord, IntelligenceCard } from '../types/card';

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
  const [notes] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      processFile(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!jsonText.trim()) {
      setError('Please select a JSON file or paste the cards JSON.');
      return;
    }

    try {
      setIsProcessing(true);
      const parsed = JSON.parse(jsonText);
      const rawCards = Array.isArray(parsed) ? parsed : (parsed.cards || parsed.items || [parsed]);
      
      if (!Array.isArray(rawCards) || rawCards.length === 0) {
        throw new Error('JSON does not contain an array of cards.');
      }

      const cards: IntelligenceCard[] = sanitizeCards(rawCards);

      // Extract unique categories
      const categoriesSet = new Set<string>();
      cards.forEach((c) => {
        if (c.category) categoriesSet.add(c.category);
      });
      const categories = Array.from(categoriesSet);

      const newRun: RunRecord = {
        id: `run_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        run_name: runName.trim() || `Run ${new Date().toLocaleDateString()}`,
        uploaded_at: new Date().toISOString(),
        card_count: cards.length,
        categories,
        cards,
        source_filename: fileName || 'manual_input.json',
        notes: notes.trim() || undefined,
      };

      onUploadSuccess(newRun);
      onClose();
    } catch (err: unknown) {
      setError(`Invalid JSON: ${err instanceof Error ? err.message : 'Syntax error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="fixed inset-0 bg-slate-950/80 dark:bg-black/90 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white dark:bg-[#121215] border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto text-left">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-zinc-950">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-zinc-100 text-base">
                Record New Card Run
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Upload your pipeline's synthesized intelligence cards JSON
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Run Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 mb-1.5">
              Run Identifier / Name
            </label>
            <input
              type="text"
              placeholder="e.g. Iteration 4 - BGE Reranker Comparison"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Drag & Drop File Zone */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 mb-1.5">
              Upload JSON Output
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                  : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 bg-slate-50/50 dark:bg-zinc-900/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <FileCode className="w-8 h-8 text-slate-400 dark:text-zinc-500 mb-2" />
              {fileName ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selected: {fileName}</span>
                </div>
              ) : (
                <>
                  <p className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                    Click to browse or drag and drop JSON file here
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                    Accepts dual_mode_intelligence_cards.json or card list outputs
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Raw JSON paste textarea optional */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                Or Paste JSON Content Directly
              </label>
              {jsonText && (
                <span className="text-[10px] font-mono text-slate-400">
                  {jsonText.length.toLocaleString()} chars
                </span>
              )}
            </div>
            <textarea
              rows={4}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='[ { "story_id": "...", "canonical_headline": "...", "mode_1_quick_read": ... } ]'
              className="w-full px-3 py-2 rounded-lg font-mono text-xs bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {isProcessing ? 'Saving Run...' : 'Record Run'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
