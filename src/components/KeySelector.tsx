import React from 'react';
import { KeyRound, ArrowRight } from 'lucide-react';

interface KeySelectorProps {
  availableKeys: string[];
  selectedKey: string;
  onSelectKey: (key: string) => void;
  onCompare: () => void;
  disabled?: boolean;
}

export const KeySelector: React.FC<KeySelectorProps> = ({
  availableKeys,
  selectedKey,
  onSelectKey,
  onCompare,
  disabled = false,
}) => {
  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <label htmlFor="key-select" className="text-sm font-semibold text-slate-200 block">
            Select Primary Key Column
          </label>
          <p className="text-xs text-slate-400">
            Rows from File A and File B will be uniquely matched using this column (e.g., ID, SKU, email).
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <select
          id="key-select"
          value={selectedKey}
          onChange={(e) => onSelectKey(e.target.value)}
          disabled={disabled || availableKeys.length === 0}
          className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block w-full md:w-56 font-mono disabled:opacity-50"
        >
          {availableKeys.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onCompare}
          disabled={disabled || !selectedKey}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <span>Compare</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
