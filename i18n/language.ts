import { en, es, type Messages } from './messages';

export type Lang = 'es' | 'en';

export const LANGUAGES: readonly Lang[] = ['en', 'es'];

/** Clave de localStorage donde se recuerda el idioma elegido. */
export const STORAGE_KEY = 'ai-code-reviewer.lang';

const DICTIONARIES: Record<Lang, Messages> = { es, en };

export const isLang = (value: unknown): value is Lang => value === 'es' || value === 'en';

/**
 * Idioma inicial: el guardado por el usuario si existe; si no, el del navegador
 * (cualquier variante `es*` → español; todo lo demás → inglés).
 */
export function detectLanguage(navigatorLanguage: string | undefined | null, stored?: string | null): Lang {
  if (isLang(stored)) return stored;
  return navigatorLanguage?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function readStoredLanguage(): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeLanguage(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* almacenamiento no disponible (modo privado): se ignora */
  }
}

export function initialLanguage(): Lang {
  const nav = typeof navigator === 'undefined' ? undefined : navigator.language;
  return detectLanguage(nav, readStoredLanguage());
}

/**
 * Idioma activo para código fuera de React (servicios, hook de evaluación).
 * El proveedor de idioma lo mantiene sincronizado con la interfaz.
 */
let currentLang: Lang = 'es';

export const getLanguage = (): Lang => currentLang;
export const setCurrentLanguage = (lang: Lang): void => {
  currentLang = lang;
};

export const messagesFor = (lang: Lang): Messages => DICTIONARIES[lang];

/** Textos del idioma activo, para servicios y utilidades. */
export const msgs = (): Messages => DICTIONARIES[currentLang];
