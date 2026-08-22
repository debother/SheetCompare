import React, { useState } from 'react';
import { Header } from './components/Header';
import { PrivacyNotice } from './components/PrivacyNotice';
import { FileUploadDropzone } from './components/FileUploadDropzone';
import { KeySelector } from './components/KeySelector';
import { SummaryCards } from './components/SummaryCards';
import { DiffFilterTabs } from './components/DiffFilterTabs';
import { DiffTable } from './components/DiffTable';
import { DiffExportControls } from './components/DiffExportModal';
import { ErrorAlert } from './components/ErrorAlert';
import { useDiffWorker } from './workers/useDiffWorker';
import { sampleFileA, sampleFileB } from './data/sampleData';
import { Loader2 } from 'lucide-react';

export const App: React.FC = () => {
  const [fileA, setFileA] = useState<{ name: string; content: string; sizeBytes: number } | null>(null);
  const [fileB, setFileB] = useState<{ name: string; content: string; sizeBytes: number } | null>(null);

  const [activeFilter, setActiveFilter] = useState<'all' | 'added' | 'removed' | 'changed' | 'unchanged'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyChangedColumns, setOnlyChangedColumns] = useState(false);

  const {
    isProcessing,
    tableA,
    tableB,
    availableKeys,
    selectedKey,
    diffResult,
    error,
    errorDetails,
    runDiff,
    setKey,
    reset: resetWorker,
  } = useDiffWorker();

  const handleLoadSample = () => {
    const fA = { name: 'employees_v1.csv', content: sampleFileA, sizeBytes: new Blob([sampleFileA]).size };
    const fB = { name: 'employees_v2.csv', content: sampleFileB, sizeBytes: new Blob([sampleFileB]).size };
    setFileA(fA);
    setFileB(fB);
    runDiff(fA, fB, 'id');
  };

  const handleReset = () => {
    setFileA(null);
    setFileB(null);
    resetWorker();
    setActiveFilter('all');
    setSearchQuery('');
    setOnlyChangedColumns(false);
  };

  const handleCompareClick = () => {
    if (fileA && fileB) {
      runDiff(fileA, fileB, selectedKey || undefined);
    }
  };

  // Auto trigger analysis if both files are dropped and not yet analyzed
  React.useEffect(() => {
    if (fileA && fileB && !tableA && !tableB && !isProcessing && !error) {
      runDiff(fileA, fileB);
    }
  }, [fileA, fileB, tableA, tableB, isProcessing, error, runDiff]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <Header onLoadSample={handleLoadSample} onReset={handleReset} hasFiles={Boolean(fileA || fileB)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <PrivacyNotice />

        {/* Upload Dropzones */}
        <section aria-label="File Uploads" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FileUploadDropzone
            badge="File A (Before)"
            label="Original table baseline"
            file={fileA}
            onFileSelect={(f) => {
              setFileA(f);
              if (!f) resetWorker();
            }}
            rowCount={tableA?.rows.length}
            disabled={isProcessing}
          />
          <FileUploadDropzone
            badge="File B (After)"
            label="Updated table version"
            file={fileB}
            onFileSelect={(f) => {
              setFileB(f);
              if (!f) resetWorker();
            }}
            rowCount={tableB?.rows.length}
            disabled={isProcessing}
          />
        </section>

        {/* Error Alert */}
        {error && (
          <ErrorAlert
            error={error}
            details={errorDetails}
            onDismiss={() => {}}
          />
        )}

        {/* Key Selector Bar */}
        {fileA && fileB && availableKeys.length > 0 && (
          <KeySelector
            availableKeys={availableKeys}
            selectedKey={selectedKey}
            onSelectKey={(newKey) => setKey(newKey)}
            onCompare={handleCompareClick}
            disabled={isProcessing}
          />
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-12 text-indigo-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm font-medium text-slate-300">Processing tables locally in Web Worker...</p>
          </div>
        )}

        {/* Diff Result View */}
        {!isProcessing && diffResult && (
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* KPI Summary Cards */}
            <SummaryCards
              summary={diffResult.summary}
              activeFilter={activeFilter}
              onFilterSelect={setActiveFilter}
            />

            {/* Filter bar & Export Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex-1">
                <DiffFilterTabs
                  activeFilter={activeFilter}
                  onFilterSelect={setActiveFilter}
                  summary={diffResult.summary}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onlyChangedColumns={onlyChangedColumns}
                  onToggleChangedColumns={setOnlyChangedColumns}
                />
              </div>
              <div className="shrink-0 self-end sm:self-center">
                <DiffExportControls
                  result={diffResult}
                  tableA={tableA ?? undefined}
                  tableB={tableB ?? undefined}
                />
              </div>
            </div>

            {/* Main Diff Table */}
            <DiffTable
              rows={diffResult.rows}
              allColumns={diffResult.allColumns}
              keyColumn={diffResult.keyColumn}
              activeFilter={activeFilter}
              searchQuery={searchQuery}
              onlyChangedColumns={onlyChangedColumns}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-4 sm:px-8 text-center text-xs text-slate-500">
        <p>SheetCompare — 100% browser-based tabular diffing. Zero cloud storage or server uploads.</p>
      </footer>
    </div>
  );
};
