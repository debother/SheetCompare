import React from 'react';
import { Lock } from 'lucide-react';

export const PrivacyNotice: React.FC = () => {
  return (
    <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-400 text-center">
      <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
      <span>
        <strong className="text-slate-200 font-medium">Files are processed locally in your browser.</strong> User data never leaves your device. No login, no backend, no database.
      </span>
    </div>
  );
};
