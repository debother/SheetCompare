import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n';

interface ErrorAlertProps {
  error: string;
  details?: string[];
  onDismiss?: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, details, onDismiss }) => {
  const { t } = useI18n();
  return (
    <div className="bg-rose-950/50 border border-rose-800/80 rounded-xl p-4 sm:p-5 text-rose-200 shadow-lg">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-rose-900/50 text-rose-300 border border-rose-800 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-rose-100 tracking-tight">
            {t.error}
          </h3>
          <p className="text-xs text-rose-300/90 mt-1 leading-relaxed">{error}</p>

          {details && details.length > 0 && (
            <div className="mt-3 bg-rose-950/80 rounded-lg p-3 border border-rose-900/80 font-mono text-[11px] text-rose-200/90 max-h-40 overflow-y-auto space-y-1">
              {details.map((detail, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs text-rose-400 hover:text-rose-200 transition-colors"
          >
            {t.dismiss}
          </button>
        )}
      </div>
    </div>
  );
};
