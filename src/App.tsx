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
import { useI18n } from './i18n';
import type { LoadedFile } from './types/diff';

export const App: React.FC = () => {
  const { t, lang } = useI18n();
  const [fileA, setFileA] = useState<LoadedFile | null>(null);
  const [fileB, setFileB] = useState<LoadedFile | null>(null);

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

  // New dropzones after a restart, so no unreadable file from before stays visible
  const [uploadRound, setUploadRound] = useState(0);

  // Every change of a file ends the comparison of the previous one
  const handleFileSelect = (setFile: (file: LoadedFile | null) => void, file: LoadedFile | null) => {
    setFile(file);
    resetWorker();
  };

  const handleLoadSample = () => {
    setUploadRound(n => n + 1);
    const fA = { name: 'employees_v1.csv', content: sampleFileA, sizeBytes: new Blob([sampleFileA]).size };
    const fB = { name: 'employees_v2.csv', content: sampleFileB, sizeBytes: new Blob([sampleFileB]).size };
    setFileA(fA);
    setFileB(fB);
    runDiff(fA, fB, 'id');
  };

  const handleReset = () => {
    setUploadRound(n => n + 1);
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
    <div className="sc-shell min-h-screen text-slate-100 flex flex-col font-sans">
      <Header onLoadSample={handleLoadSample} onReset={handleReset} hasFiles={Boolean(fileA || fileB)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <PrivacyNotice />
        <p className="text-sm text-slate-400">{t.workflow}</p>
        <div className="text-xs text-slate-500">
          <p>{lang === 'de' ? 'Funktioniert mit CSV- und TSV-Dateien – einfachen Tabellendateien, die du z. B. aus Excel, Google Sheets oder Datenbanken exportieren kannst.' : 'Works with CSV and TSV files — plain-text tables exported from Excel, Google Sheets, databases, and similar tools.'}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide">{lang === 'de' ? 'Nur CSV / TSV · keine Excel- (.xlsx) oder Word-Dateien' : 'CSV / TSV only · no Excel (.xlsx) or Word files'}</p>
        </div>

        {/* Upload Dropzones */}
        <section aria-label="File Uploads" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FileUploadDropzone
            key={`a-${uploadRound}`}
            badge={t.fileABadge}
            label={t.original}
            file={fileA}
            onFileSelect={(f) => handleFileSelect(setFileA, f)}
            rowCount={tableA?.rows.length}
            disabled={isProcessing}
          />
          <FileUploadDropzone
            key={`b-${uploadRound}`}
            badge={t.fileBBadge}
            label={t.updated}
            file={fileB}
            onFileSelect={(f) => handleFileSelect(setFileB, f)}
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
            <p className="text-sm font-medium text-slate-300">{t.processing}</p>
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

      <footer className="sc-footer border-t py-5 px-4 sm:px-8 text-center text-xs text-slate-500">
        <p>{lang === 'de' ? 'SheetCompare. ' : 'SheetCompare. '}{t.privacy}</p>
        <nav className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1" aria-label="Footer links">
          <a href={lang === 'de' ? 'https://debother.com/datenschutz/' : 'https://debother.com/privacy/'} className="hover:text-slate-300">{t.footerPrivacy}</a>
          <a href={lang === 'de' ? 'https://debother.com/impressum/' : 'https://debother.com/imprint/'} className="hover:text-slate-300">{t.footerImprint}</a>
          <a href="https://debother.com/" className="hover:text-slate-300">{t.madeBy}</a>
          <a href="https://github.com/debother/SheetCompare" className="hover:text-slate-300">{t.github}</a>
        </nav>
      </footer>
    </div>
  );
};
