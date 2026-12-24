import React, { useId, useRef, useState } from 'react';
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { canOverrideEncoding, decodeTableBytes, SELECTABLE_ENCODINGS, TextEncodingLabel } from '../core/decode';
import type { LoadedFile } from '../types/diff';

interface FileUploadDropzoneProps {
  label: string;
  badge: string;
  file: LoadedFile | null;
  onFileSelect: (file: LoadedFile | null) => void;
  rowCount?: number;
  disabled?: boolean;
}

const ENCODING_NAMES: Record<TextEncodingLabel, string> = {
  'windows-1252': 'Windows-1252 (Western Europe)',
  'windows-1250': 'Windows-1250 (Central Europe)',
  'windows-1251': 'Windows-1251 (Cyrillic)',
  macintosh: 'Mac Roman',
  'utf-8': 'UTF-8',
  'utf-16le': 'UTF-16 LE',
  'utf-16be': 'UTF-16 BE',
};

interface SourceFile {
  name: string;
  bytes: ArrayBuffer;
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
  const encodingId = useId();
  // Kept so the same bytes can be decoded again with another encoding
  const [source, setSource] = useState<SourceFile | null>(null);
  const [failure, setFailure] = useState<'encoding' | 'read' | null>(null);

  const canChooseEncoding =
    source !== null && (file ? file.encodingSource !== undefined && canOverrideEncoding(file.encodingSource) : failure === 'encoding');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const load = (next: SourceFile, chosen?: TextEncodingLabel) => {
    setSource(next);
    try {
      const { text, encoding, source: encodingSource } = decodeTableBytes(next.bytes, chosen);
      setFailure(null);
      onFileSelect({ name: next.name, content: text, sizeBytes: next.bytes.byteLength, encoding, encodingSource });
    } catch {
      setFailure('encoding');
      onFileSelect(null);
    }
  };

  const processFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => load({ name: f.name, bytes: reader.result as ArrayBuffer });
    reader.onerror = () => {
      setSource({ name: f.name, bytes: new ArrayBuffer(0) });
      setFailure('read');
      onFileSelect(null);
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
      e.target.value = ''; // so the same file can be picked again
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
                setSource(null);
                onFileSelect(null);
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

      {!file && source && failure && (
        <p role="alert" className="sc-encoding-error mt-2 text-xs">
          <strong>{source.name}</strong> {failure === 'encoding' ? t.encodingFailed : t.readFailed}
        </p>
      )}

      {canChooseEncoding && (
        <div className="sc-encoding mt-2 text-xs">
          <label htmlFor={encodingId} className="mr-2 font-medium">{t.encoding}</label>
          <select
            id={encodingId}
            value={file?.encoding ?? ''}
            onChange={(e) => source && load(source, e.target.value as TextEncodingLabel)}
            disabled={disabled}
            aria-describedby={file?.encodingSource === 'assumed' ? `${encodingId}-hint` : undefined}
            className="border rounded-lg px-2 py-1"
          >
            {!file && <option value="" disabled>{t.encodingChoose}</option>}
            {SELECTABLE_ENCODINGS.map((name) => (
              <option key={name} value={name}>{ENCODING_NAMES[name]}</option>
            ))}
          </select>
          {file?.encodingSource === 'assumed' && (
            <p id={`${encodingId}-hint`} className="mt-1">{t.encodingAssumed}</p>
          )}
        </div>
      )}
    </div>
  );
};
