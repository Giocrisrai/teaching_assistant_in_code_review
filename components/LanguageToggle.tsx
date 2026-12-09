import React from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { LANGUAGES, type Lang } from '../i18n/language';

/** Selector EN/ES: dos botones con aria-pressed dentro de un grupo rotulado. */
export const LanguageToggle: React.FC = () => {
  const { lang, setLang, t } = useI18n();
  const names: Record<Lang, string> = { en: t.header.english, es: t.header.spanish };

  return (
    <div role="group" aria-label={t.header.languageGroup} className="shrink-0 flex bg-gray-800/70 p-1 rounded-full border border-white/10">
      {LANGUAGES.map(code => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            aria-label={`${names[code]} (${code.toUpperCase()})`}
            title={names[code]}
            onClick={() => setLang(code)}
            className={`min-h-[40px] min-w-[44px] px-3 text-sm font-semibold rounded-full transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 ${
              active ? 'bg-cyan-500 text-gray-950' : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
};
