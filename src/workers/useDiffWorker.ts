import { useState, useEffect, useRef, useCallback } from 'react';
import { WorkerInputMessage, WorkerOutputMessage } from '../types/diff';
import { compareFiles, comparisonStateFrom, ComparisonState, EMPTY_COMPARISON } from '../core/compare';
import { computeTableDiff } from '../core/diffEngine';

interface FileState {
  name: string;
  content: string;
  sizeBytes: number;
}

export interface UseDiffWorkerReturn extends ComparisonState {
  isProcessing: boolean;
  runDiff: (fileA: FileState, fileB: FileState, keyColumn?: string) => void;
  setKey: (key: string) => void;
  reset: () => void;
}

export function useDiffWorker(): UseDiffWorkerReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [comparison, setComparison] = useState<ComparisonState>(EMPTY_COMPARISON);

  const workerRef = useRef<Worker | null>(null);
  // Only the answer to the latest request counts. A reset makes a running one obsolete.
  const requestIdRef = useRef(0);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.Worker) {
        const worker = new Worker(new URL('./diff.worker.ts', import.meta.url), { type: 'module' });
        workerRef.current = worker;

        worker.onmessage = (e: MessageEvent<WorkerOutputMessage>) => {
          if (e.data.requestId !== requestIdRef.current) return;
          setIsProcessing(false);
          setComparison(comparisonStateFrom(e.data));
        };

        worker.onerror = (err) => {
          setIsProcessing(false);
          setComparison({ ...EMPTY_COMPARISON, error: `Worker Error: ${err.message || 'Unknown worker fault'}` });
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

  const runDiff = useCallback((fileA: FileState, fileB: FileState, keyColumn?: string) => {
    const request: WorkerInputMessage = { type: 'COMPARE', requestId: ++requestIdRef.current, fileA, fileB, keyColumn };
    setComparison(current => ({ ...current, error: null, errorDetails: undefined }));

    if (workerRef.current) {
      setIsProcessing(true);
      workerRef.current.postMessage(request);
    } else {
      setComparison(comparisonStateFrom(compareFiles(request)));
    }
  }, []);

  const setKey = useCallback((newKey: string) => {
    setComparison(current => {
      const { tableA, tableB } = current;
      if (!tableA || !tableB) return current;
      const next = { ...current, selectedKey: newKey, diffResult: null, error: null, errorDetails: undefined };
      try {
        return { ...next, diffResult: computeTableDiff(tableA, tableB, newKey) };
      } catch (err: any) {
        return { ...next, error: err.message || 'Error recomputing diff.', errorDetails: err.details };
      }
    });
  }, []);

  const reset = useCallback(() => {
    requestIdRef.current++;
    setIsProcessing(false);
    setComparison(EMPTY_COMPARISON);
  }, []);

  return { isProcessing, ...comparison, runDiff, setKey, reset };
}
