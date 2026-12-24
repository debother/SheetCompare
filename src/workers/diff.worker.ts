import { parseTableText, ParseError } from '../core/parser';
import { computeTableDiff, DiffError, getCommonKeyColumns } from '../core/diffEngine';
import { WorkerErrorMessage, WorkerInputMessage, WorkerOutputMessage } from '../types/diff';

self.onmessage = (e: MessageEvent<WorkerInputMessage>) => {
  const { fileA, fileB, keyColumn } = e.data;

  let recovery: WorkerErrorMessage['recovery'];

  try {
    const tableA = parseTableText(fileA.content, { name: fileA.name, sizeBytes: fileA.sizeBytes });
    const tableB = parseTableText(fileB.content, { name: fileB.name, sizeBytes: fileB.sizeBytes });

    const availableKeys = getCommonKeyColumns(tableA, tableB);

    if (availableKeys.length === 0) {
      const response: WorkerOutputMessage = {
        type: 'ERROR',
        error: `No common columns found between "${fileA.name}" and "${fileB.name}". Table A columns: [${tableA.headers.join(', ')}], Table B columns: [${tableB.headers.join(', ')}]`,
        code: 'SCHEMA_MISMATCH',
      };
      self.postMessage(response);
      return;
    }

    const selectedKey = keyColumn || availableKeys[0];
    recovery = { tableA, tableB, availableKeys, keyColumn: selectedKey };
    const result = computeTableDiff(tableA, tableB, selectedKey);

    const response: WorkerOutputMessage = {
      type: 'SUCCESS',
      tableA,
      tableB,
      availableKeys,
      result,
    };
    self.postMessage(response);
  } catch (err: unknown) {
    if (err instanceof ParseError) {
      const response: WorkerOutputMessage = {
        type: 'ERROR',
        error: err.message,
        code: err.code,
      };
      self.postMessage(response);
    } else if (err instanceof DiffError) {
      const response: WorkerOutputMessage = {
        type: 'ERROR',
        error: err.message,
        code: err.code,
        details: err.details,
        recovery,
      };
      self.postMessage(response);
    } else {
      const response: WorkerOutputMessage = {
        type: 'ERROR',
        error: err instanceof Error ? err.message : 'An unexpected error occurred during diff calculation.',
        code: 'GENERAL',
      };
      self.postMessage(response);
    }
  }
};
