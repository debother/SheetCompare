import React from 'react';
import { PlusCircle, MinusCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { DiffSummary } from '../types/diff';
import { useI18n } from '../i18n';

interface SummaryCardsProps {
  summary: DiffSummary;
  activeFilter: 'all' | 'added' | 'removed' | 'changed' | 'unchanged';
  onFilterSelect: (filter: 'all' | 'added' | 'removed' | 'changed' | 'unchanged') => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  activeFilter,
  onFilterSelect,
}) => {
  const { t } = useI18n();
  const cards = [
    {
      id: 'added' as const,
      label: `${t.added} ${t.key === 'Key' ? 'Rows' : 'Zeilen'}`,
      count: summary.added,
      icon: PlusCircle,
      textColor: 'text-emerald-400',
      bgColor: 'bg-emerald-950/40 border-emerald-800/40 hover:border-emerald-700/60',
      activeBg: 'ring-2 ring-emerald-500 bg-emerald-950/80',
    },
    {
      id: 'removed' as const,
      label: `${t.removed} ${t.key === 'Key' ? 'Rows' : 'Zeilen'}`,
      count: summary.removed,
      icon: MinusCircle,
      textColor: 'text-rose-400',
      bgColor: 'bg-rose-950/40 border-rose-800/40 hover:border-rose-700/60',
      activeBg: 'ring-2 ring-rose-500 bg-rose-950/80',
    },
    {
      id: 'changed' as const,
      label: `${t.changed} ${t.key === 'Key' ? 'Rows' : 'Zeilen'}`,
      count: summary.changed,
      icon: AlertCircle,
      textColor: 'text-amber-400',
      bgColor: 'bg-amber-950/40 border-amber-800/40 hover:border-amber-700/60',
      activeBg: 'ring-2 ring-amber-500 bg-amber-950/80',
    },
    {
      id: 'unchanged' as const,
      label: `${t.unchanged} ${t.key === 'Key' ? 'Rows' : 'Zeilen'}`,
      count: summary.unchanged,
      icon: CheckCircle2,
      textColor: 'text-slate-400',
      bgColor: 'bg-slate-900/40 border-slate-800 hover:border-slate-700',
      activeBg: 'ring-2 ring-slate-500 bg-slate-900/80',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onFilterSelect(activeFilter === card.id ? 'all' : card.id)}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${card.bgColor} ${
              isActive ? card.activeBg : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <Icon className={`w-4 h-4 ${card.textColor}`} />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-bold tracking-tight ${card.textColor}`}>
                {card.count.toLocaleString()}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
