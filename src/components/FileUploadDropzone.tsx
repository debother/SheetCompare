import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { decodeTableBytes } from '../core/decode';
import type { LoadedFile } from '../types/diff';

interface FileUploadDropzoneProps {
  label: string;
  badge: string;
  file: LoadedFile | null;
  onFileSelect: (file: LoadedFile | null) => void;
  rowCount?: number;
  disabled?: boolean;
}

export const FileUploadDropzone: React.FC<FileUploadDropzoneProps> = ({
  label,
  badge,
  file,
  onFileSelect,
  rowCount,
  disabled = false,
}) => {
  const { t } = useI18n();
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const { text, encoding } = decodeTableBytes(e.target?.result as ArrayBuffer);
      onFileSelect({
        name: f.name,
        content: text,
        sizeBytes: f.size,
        encoding,
      });
    };
    reader.readAsArrayBuffer(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <span className="sc-worklabel">
          {badge}
        </span>
        <span className="sc-worknote">{label}</span>
      </div>

      <div
        role="button"
        tabIndex={file || disabled ? -1 : 0}
        aria-label={`${badge}: ${t.browse}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !file && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`sc-dropzone relative border-2 border-dashed rounded-xl p-5 transition-all flex flex-col items-center justify-center min-h-[160px] cursor-pointer focus:outline-none focus-within:ring-2 focus-within:ring-indigo-500 ${
          isDragOver
            ? 'border-indigo-500 bg-indigo-950/20 shadow-inner'
            : file
            ? 'border-slate-700/80 bg-slate-900/60 cursor-default'
            : 'border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-900/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.tsv,.txt"
          className="hidden"
          onChange={handleFileInputChange}
          disabled={disabled}
        />

        {file ? (
          <div className="w-full flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatSize(file.sizeBytes)}
                  {file.encoding && file.encoding !== 'utf-8' && ` • ${file.encoding}`}
                  {rowCount !== undefined && ` • ${rowCount} rows detected`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFileSelect(null);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title={t.remove}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="p-3 rounded-full bg-slate-900 border border-slate-800 text-slate-400 mb-2.5">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              {t.drop}
            </p>
            <p className="text-xs text-slate-400 mt-1">{t.browse}</p>
          </div>
        )}
      </div>
    </div>
  );
};
