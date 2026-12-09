import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import type { Messages } from './messages';
import { type Lang, initialLanguage, messagesFor, setCurrentLanguage, storeLanguage } from './language';

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Messages;
}

const I18nContext = createContext<I18nValue | null>(null);

/** Aplica el idioma al documento: `<html lang>`, título y descripción. */
function applyToDocument(lang: Lang, t: Messages) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.title = t.meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
}

export const I18nProvider: React.FC<{ children: React.ReactNode; initial?: Lang }> = ({ children, initial }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const start = initial ?? initialLanguage();
    setCurrentLanguage(start);
    return start;
  });
  const t = messagesFor(lang);

  useLayoutEffect(() => {
    setCurrentLanguage(lang);
    applyToDocument(lang, t);
  }, [lang, t]);

  const setLang = useCallback((next: Lang) => {
    setCurrentLanguage(next);
    storeLanguage(next);
    setLangState(next);
  }, []);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
