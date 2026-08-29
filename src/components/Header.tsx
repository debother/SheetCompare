import React from 'react';
import { ShieldCheck, Table, Sparkles, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n';

interface HeaderProps {
  onLoadSample: () => void;
  onReset: () => void;
  hasFiles: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onLoadSample, onReset, hasFiles }) => {
  const { lang, setLang, theme, setTheme, t } = useI18n();
  return (
    <header className="sc-header relative border-b backdrop-blur sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="sc-brand-mark w-9 h-9 flex items-center justify-center">
          <Table className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-lg tracking-tight text-white">SheetCompare</h1>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-slate-800 text-slate-400 border border-slate-700">
              {t.mvp}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xs text-slate-400">{t.tagline}</p>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <a className="sc-kicker text-[10px] text-slate-500 hover:text-slate-300 transition-colors" href="https://debother.com/">{t.debotherTool}</a>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-950/50 text-emerald-300 border border-emerald-800/40">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t.localFirst}</span>
        </div>

        {!hasFiles ? (
          <button
            type="button"
            onClick={onLoadSample}
            className="sc-control flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            {t.loadSample}
          </button>
        ) : (
          <button
            type="button"
            onClick={onReset}
            className="sc-control flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            {t.startOver}
          </button>
        )}
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-mono" role="group" aria-label="Language and theme">
        <button type="button" className={`px-1.5 py-0.5 rounded ${lang === 'en' ? 'bg-slate-700 text-white' : 'text-slate-500'}`} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>EN</button>
        <button type="button" className={`px-1.5 py-0.5 rounded ${lang === 'de' ? 'bg-slate-700 text-white' : 'text-slate-500'}`} onClick={() => setLang('de')} aria-pressed={lang === 'de'}>DE</button>
        <button type="button" className="ml-1 px-1.5 py-0.5 rounded text-slate-400 hover:text-white" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t.themeLight : t.themeDark}>{theme === 'dark' ? '☼' : '☾'}</button>
      </div>
    </header>
  );
};
