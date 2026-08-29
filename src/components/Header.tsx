import React from 'react';
import { Table, RefreshCw, Sun, Moon } from 'lucide-react';
import { useI18n } from '../i18n';

interface HeaderProps {
  onLoadSample: () => void;
  onReset: () => void;
  hasFiles: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onLoadSample, onReset, hasFiles }) => {
  const { lang, setLang, theme, setTheme, t } = useI18n();
  return (
    <header className="sc-header sticky top-0 z-30 border-b px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="sc-identity flex items-center gap-3 min-w-0">
        <span className="sc-brand-mark shrink-0" aria-hidden="true">
          <Table className="w-5 h-5" />
        </span>
        <span className="min-w-0">
          <h1 className="sc-wordmark">SheetCompare</h1>
          <span className="sc-identity__meta">
            <span className="sc-tagline">{t.tagline}</span>
            <a className="sc-madeby" href="https://debother.com/">{t.madeBy}</a>
          </span>
        </span>
      </div>

      <div className="sc-utilities flex items-center gap-2 shrink-0">
        <div className="sc-segmented" role="group" aria-label={t.languageGroup}>
          <button
            type="button"
            className={`sc-lang ${lang === 'en' ? 'sc-lang--active' : ''}`}
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
          >
            EN
          </button>
          <button
            type="button"
            className={`sc-lang ${lang === 'de' ? 'sc-lang--active' : ''}`}
            onClick={() => setLang('de')}
            aria-pressed={lang === 'de'}
          >
            DE
          </button>
        </div>

        <button
          type="button"
          className="sc-icon-btn"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {!hasFiles ? (
          <button type="button" onClick={onLoadSample} className="sc-control sc-control--quiet">
            {t.loadSample}
          </button>
        ) : (
          <button type="button" onClick={onReset} className="sc-control sc-control--quiet">
            <RefreshCw className="w-3.5 h-3.5" />
            {t.startOver}
          </button>
        )}
      </div>
    </header>
  );
};
