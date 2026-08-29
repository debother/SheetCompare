import React from 'react';
import { Search, Filter } from 'lucide-react';
import { DiffSummary } from '../types/diff';
import { useI18n } from '../i18n';

interface DiffFilterTabsProps {
  activeFilter: 'all' | 'added' | 'removed' | 'changed' | 'unchanged';
  onFilterSelect: (filter: 'all' | 'added' | 'removed' | 'changed' | 'unchanged') => void;
  summary: DiffSummary;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onlyChangedColumns: boolean;
  onToggleChangedColumns: (val: boolean) => void;
}

export const DiffFilterTabs: React.FC<DiffFilterTabsProps> = ({
  activeFilter,
  onFilterSelect,
  summary,
  searchQuery,
  onSearchChange,
  onlyChangedColumns,
  onToggleChangedColumns,
}) => {
  const { t } = useI18n();
  const tabs = [
    { id: 'all' as const, label: t.allRows, count: summary.added + summary.removed + summary.changed + summary.unchanged },
    { id: 'changed' as const, label: t.changed, count: summary.changed },
    { id: 'added' as const, label: t.added, count: summary.added },
    { id: 'removed' as const, label: t.removed, count: summary.removed },
    { id: 'unchanged' as const, label: t.unchanged, count: summary.unchanged },
  ];

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
        {tabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterSelect(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-indigo-700/80 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyChangedColumns}
            onChange={(e) => onToggleChangedColumns(e.target.checked)}
            className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
          />
          <span className="flex items-center gap-1">
            <Filter className="w-3 h-3 text-slate-400" />
            {t.hideCols}
          </span>
        </label>

        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.search}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};
