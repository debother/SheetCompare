import { useState, useEffect, useRef, useCallback } from 'react';
import { DiffResult, ParsedTable, WorkerOutputMessage } from '../types/diff';
import { parseTableText } from '../core/parser';
import { computeTableDiff, getCommonKeyColumns } from '../core/diffEngine';

interface FileState {
  name: string;
  content: string;
  sizeBytes: number;
}

export interface UseDiffWorkerReturn {
  isProcessing: boolean;
  tableA: ParsedTable | null;
  tableB: ParsedTable | null;
  availableKeys: string[];
  selectedKey: string;
  diffResult: DiffResult | null;
  error: string | null;
  errorDetails?: string[];
  runDiff: (fileA: FileState, fileB: FileState, keyColumn?: string) => void;
  setKey: (key: string) => void;
  reset: () => void;
}

export function useDiffWorker(): UseDiffWorkerReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [tableA, setTableA] = useState<ParsedTable | null>(null);
  const [tableB, setTableB] = useState<ParsedTable | null>(null);
  const [availableKeys, setAvailableKeys] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[] | undefined>(undefined);

  const workerRef = useRef<Worker | null>(null);
  const lastFilesRef = useRef<{ fileA: FileState; fileB: FileState } | null>(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.Worker) {
        const worker = new Worker(new URL('./diff.worker.ts', import.meta.url), { type: 'module' });
        workerRef.current = worker;

        worker.onmessage = (e: MessageEvent<WorkerOutputMessage>) => {
          setIsProcessing(false);
          const data = e.data;

          if (data.type === 'SUCCESS') {
            setTableA(data.tableA);
            setTableB(data.tableB);
            setAvailableKeys(data.availableKeys);
            if (data.result) {
              setSelectedKey(data.result.keyColumn);
              setDiffResult(data.result);
            }
            setError(null);
            setErrorDetails(undefined);
          } else {
            setError(data.error);
            setErrorDetails(data.details);
            setDiffResult(null);
            if (data.recovery) {
              setTableA(data.recovery.tableA);
              setTableB(data.recovery.tableB);
              setAvailableKeys(data.recovery.availableKeys);
              setSelectedKey(data.recovery.keyColumn);
            }
          }
        };

        worker.onerror = (err) => {
          setIsProcessing(false);
          setError(`Worker Error: ${err.message || 'Unknown worker fault'}`);
          setDiffResult(null);
        };
      }
    } catch {
      // Fallback: worker not supported in environment
      workerRef.current = null;
    }

    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const runDiff = useCallback((fileA: FileState, fileB: FileState, keyOverride?: string) => {
    setIsProcessing(true);
    setError(null);
    setErrorDetails(undefined);
    lastFilesRef.current = { fileA, fileB };

    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'COMPARE',
        fileA,
        fileB,
        keyColumn: keyOverride || selectedKey || undefined,
      });
    } else {
      // Direct execution fallback
      try {
        const parsedA = parseTableText(fileA.content, { name: fileA.name, sizeBytes: fileA.sizeBytes });
        const parsedB = parseTableText(fileB.content, { name: fileB.name, sizeBytes: fileB.sizeBytes });
        const commonKeys = getCommonKeyColumns(parsedA, parsedB);

        if (commonKeys.length === 0) {
          setError(`No matching columns found between "${fileA.name}" and "${fileB.name}".`);
          setIsProcessing(false);
          return;
        }

        const key = keyOverride || (commonKeys.includes(selectedKey) ? selectedKey : commonKeys[0]);

        // Set before the diff, so another key can be chosen when this one fails.
        setTableA(parsedA);
        setTableB(parsedB);
        setAvailableKeys(commonKeys);
        setSelectedKey(key);
        const result = computeTableDiff(parsedA, parsedB, key);
        setDiffResult(result);
      } catch (err: any) {
        setError(err.message || 'Error parsing or diffing tables.');
        if (err.details) setErrorDetails(err.details);
        setDiffResult(null);
      } finally {
        setIsProcessing(false);
      }
    }
  }, [selectedKey]);

  const setKey = useCallback((newKey: string) => {
    setSelectedKey(newKey);
    if (tableA && tableB) {
      try {
        setIsProcessing(true);
        const result = computeTableDiff(tableA, tableB, newKey);
        setDiffResult(result);
        setError(null);
        setErrorDetails(undefined);
      } catch (err: any) {
        setError(err.message || 'Error recomputing diff.');
        if (err.details) setErrorDetails(err.details);
        setDiffResult(null);
      } finally {
        setIsProcessing(false);
      }
    }
  }, [tableA, tableB]);

  const reset = useCallback(() => {
    setTableA(null);
    setTableB(null);
    setAvailableKeys([]);
    setSelectedKey('');
    setDiffResult(null);
    setError(null);
    setErrorDetails(undefined);
    lastFilesRef.current = null;
  }, []);

  return {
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
    reset,
  };
}
