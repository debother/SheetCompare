import React, { useState } from 'react';
import { Download, Copy, Check, FileSpreadsheet, FileCode } from 'lucide-react';
import { DiffResult, ParsedTable } from '../types/diff';
import { exportToCsv, exportToMarkdown } from '../core/exporter';
import { useI18n } from '../i18n';

interface DiffExportControlsProps {
  result: DiffResult;
  tableA?: ParsedTable;
  tableB?: ParsedTable;
}

export const DiffExportControls: React.FC<DiffExportControlsProps> = ({
  result,
  tableA,
  tableB,
}) => {
  const { t } = useI18n();
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedCsv, setCopiedCsv] = useState(false);

  const handleCopyMarkdown = async () => {
    const md = exportToMarkdown(result, tableA, tableB);
    await navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const md = exportToMarkdown(result, tableA, tableB);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheetcompare-diff-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const csv = exportToCsv(result);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheetcompare-diff-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCsv = async () => {
    const csv = exportToCsv(result);
    await navigator.clipboard.writeText(csv);
    setCopiedCsv(true);
    setTimeout(() => setCopiedCsv(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Markdown options */}
      <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
        <button
          type="button"
          onClick={handleDownloadMarkdown}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
          title={t.downloadMd}
        >
          <FileCode className="w-3.5 h-3.5 text-indigo-400" />
          <span>Markdown</span>
          <Download className="w-3 h-3 ml-0.5 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={handleCopyMarkdown}
          className="flex items-center px-2 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors border-l border-slate-800"
          title={t.copyMd}
        >
          {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* CSV options */}
      <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
          title={t.downloadCsv}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span>CSV</span>
          <Download className="w-3 h-3 ml-0.5 text-slate-400" />
        </button>
        <button
          type="button"
          onClick={handleCopyCsv}
          className="flex items-center px-2 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors border-l border-slate-800"
          title={t.copyCsv}
        >
          {copiedCsv ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
