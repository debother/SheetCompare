import React from 'react';
import { Lock } from 'lucide-react';
import { useI18n } from '../i18n';

export const PrivacyNotice: React.FC = () => {
  const { t } = useI18n();
  return (
    <div className="sc-privacy flex items-center justify-center gap-2 py-2 px-4 rounded-lg border text-xs text-center">
      <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
      <span>
        <strong className="sc-privacy__lead font-medium">{t.privacy}</strong> {t.noBackend}
      </span>
    </div>
  );
};
