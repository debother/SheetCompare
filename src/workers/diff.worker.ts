import { compareFiles } from '../core/compare';
import type { WorkerInputMessage } from '../types/diff';

self.onmessage = (e: MessageEvent<WorkerInputMessage>) => {
  self.postMessage({ ...compareFiles(e.data), requestId: e.data.requestId });
};
