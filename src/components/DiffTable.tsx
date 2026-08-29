import React, { useMemo } from 'react';
import { RowDiff, CellDiff } from '../types/diff';
import { ArrowRight, Plus, Minus, Edit3, Check } from 'lucide-react';
import { useI18n } from '../i18n';

interface DiffTableProps {
  rows: RowDiff[];
  allColumns: string[];
  keyColumn: string;
  activeFilter: 'all' | 'added' | 'removed' | 'changed' | 'unchanged';
  searchQuery: string;
  onlyChangedColumns: boolean;
}

export const DiffTable: React.FC<DiffTableProps> = ({
  rows,
  allColumns,
  keyColumn,
  activeFilter,
  searchQuery,
  onlyChangedColumns,
}) => {
  const { t } = useI18n();
  // Determine which columns have changes across the dataset
  const changedColumnSet = useMemo(() => {
    const set = new Set<string>();
    set.add(keyColumn); // Always keep key column
    for (const row of rows) {
      if (row.changeType === 'changed') {
        for (const col of allColumns) {
          if (row.cells[col]?.changed) {
            set.add(col);
          }
        }
      }
    }
    return set;
  }, [rows, allColumns, keyColumn]);

  // Display columns (optionally filtered to only changed columns)
  const displayColumns = useMemo(() => {
    if (!onlyChangedColumns) return allColumns;
    return allColumns.filter(c => changedColumnSet.has(c));
  }, [allColumns, onlyChangedColumns, changedColumnSet]);

  // Filter rows by change type and search query
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (activeFilter !== 'all' && row.changeType !== activeFilter) {
        return false;
      }

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      if (row.key.toLowerCase().includes(q)) return true;

      for (const col of displayColumns) {
        const cell = row.cells[col];
        if (!cell) continue;
        if (cell.oldValue && cell.oldValue.toLowerCase().includes(q)) return true;
        if (cell.newValue && cell.newValue.toLowerCase().includes(q)) return true;
      }

      return false;
    });
  }, [rows, activeFilter, searchQuery, displayColumns]);

  const renderCellContent = (cell: CellDiff | undefined, changeType: RowDiff['changeType'], isKeyCol: boolean) => {
    if (!cell) {
      return <span className="text-slate-600 italic">-</span>;
    }

    if (changeType === 'added') {
      return (
        <span className="text-emerald-300 font-mono text-xs">
          {cell.newValue ?? ''}
        </span>
      );
    }

    if (changeType === 'removed') {
      return (
        <span className="text-rose-300 font-mono text-xs line-through opacity-80">
          {cell.oldValue ?? ''}
        </span>
      );
    }

    if (changeType === 'changed' && cell.changed && !isKeyCol) {
      return (
        <div className="flex items-center gap-1.5 flex-wrap font-mono text-xs">
          <span className="text-rose-300/80 bg-rose-950/40 px-1.5 py-0.5 rounded border border-rose-900/50 line-through">
            {cell.oldValue === '' ? '(empty)' : (cell.oldValue ?? '(null)')}
          </span>
          <ArrowRight className="w-3 h-3 text-amber-400 shrink-0" />
          <span className="text-emerald-300 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900/50 font-semibold">
            {cell.newValue === '' ? '(empty)' : (cell.newValue ?? '(null)')}
          </span>
        </div>
      );
    }

    return (
      <span className="text-slate-300 font-mono text-xs">
        {cell.newValue ?? cell.oldValue ?? ''}
      </span>
    );
  };

  const getStatusBadge = (type: RowDiff['changeType']) => {
    switch (type) {
      case 'added':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
            <Plus className="w-3 h-3" /> {t.added}
          </span>
        );
      case 'removed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-950/60 text-rose-300 border border-rose-800/60">
            <Minus className="w-3 h-3" /> {t.removed}
          </span>
        );
      case 'changed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/60">
            <Edit3 className="w-3 h-3" /> {t.changed}
          </span>
        );
      case 'unchanged':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-850 text-slate-400 border border-slate-750">
            <Check className="w-3 h-3" /> {t.same}
          </span>
        );
    }
  };

  const getRowBg = (type: RowDiff['changeType']) => {
    switch (type) {
      case 'added':
        return 'bg-emerald-950/15 hover:bg-emerald-950/25 border-emerald-900/30';
      case 'removed':
        return 'bg-rose-950/15 hover:bg-rose-950/25 border-rose-900/30';
      case 'changed':
        return 'bg-amber-950/15 hover:bg-amber-950/25 border-amber-900/30';
      case 'unchanged':
        return 'bg-slate-900/30 hover:bg-slate-900/60 border-slate-800/40 opacity-75';
    }
  };

  if (filteredRows.length === 0) {
    return (
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
          <p className="text-sm font-medium">{t.noMatch}</p>
        <p className="text-xs text-slate-500 mt-1">{t.tryFilter}</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto max-h-[620px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-900/90 text-slate-300 text-xs font-semibold uppercase tracking-wider sticky top-0 z-20 backdrop-blur border-b border-slate-800">
            <tr>
              <th className="px-4 py-3 w-28 whitespace-nowrap">{t.key === 'Key' ? 'Status' : 'Status'}</th>
              {displayColumns.map((col) => {
                const isKey = col === keyColumn;
                return (
                  <th key={col} className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{col}</span>
                      {isKey && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] lowercase">
                          key
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {filteredRows.map((row) => (
              <tr key={row.key} className={`transition-colors border-b ${getRowBg(row.changeType)}`}>
                <td className="px-4 py-2.5 whitespace-nowrap align-top">
                  {getStatusBadge(row.changeType)}
                </td>
                {displayColumns.map((col) => {
                  const isKey = col === keyColumn;
                  return (
                    <td key={col} className="px-4 py-2.5 align-top whitespace-nowrap max-w-xs truncate">
                      {renderCellContent(row.cells[col], row.changeType, isKey)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2.5 bg-slate-900/60 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
        <span>{t.showing} {filteredRows.length.toLocaleString()} {t.key === 'Key' ? 'of' : 'von'} {rows.length.toLocaleString()} {t.key === 'Key' ? 'rows' : 'Zeilen'}</span>
        <span className="text-slate-500">{t.key}: <code className="text-amber-400 font-mono">{keyColumn}</code></span>
      </div>
    </div>
  );
};
