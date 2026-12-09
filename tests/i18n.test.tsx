// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { en, es } from '../i18n/messages';
import { STORAGE_KEY, detectLanguage, getLanguage } from '../i18n/language';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import { LanguageToggle } from '../components/LanguageToggle';
import { SAMPLE_EVALUATION, SAMPLE_EVALUATION_EN } from '../demo/sampleEvaluation';
import { generateMarkdownReport } from '../utils/markdownGenerator';
import { REPORT_LANGUAGE_INSTRUCTION } from '../services/geminiService';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Recorre el diccionario y devuelve "ruta: tipo" de cada hoja (con la aridad de las funciones). */
function shape(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) return [`${prefix}: array(${obj.length})`];
  if (typeof obj === 'function') return [`${prefix}: function(${obj.length})`];
  if (obj && typeof obj === 'object') {
    return Object.keys(obj)
      .sort()
      .flatMap(key => shape((obj as Record<string, unknown>)[key], prefix ? `${prefix}.${key}` : key));
  }
  return [`${prefix}: ${typeof obj}`];
}

describe('diccionarios es/en', () => {
  it('tienen exactamente las mismas claves, tipos y parámetros', () => {
    expect(shape(en)).toEqual(shape(es));
  });

  it('ningún texto queda vacío en inglés ni en español', () => {
    const vacios = (obj: unknown): boolean =>
      typeof obj === 'string'
        ? obj.trim() === ''
        : Array.isArray(obj)
          ? obj.some(vacios)
          : typeof obj === 'object' && obj !== null && Object.values(obj).some(vacios);
    expect(vacios(es)).toBe(false);
    expect(vacios(en)).toBe(false);
  });
});

describe('detección del idioma', () => {
  it('cualquier variante es* del navegador da español; el resto, inglés', () => {
    expect(detectLanguage('es-CL')).toBe('es');
    expect(detectLanguage('es')).toBe('es');
    expect(detectLanguage('ES-419')).toBe('es');
    expect(detectLanguage('en-US')).toBe('en');
    expect(detectLanguage('pt-BR')).toBe('en');
    expect(detectLanguage(undefined)).toBe('en');
  });

  it('el idioma guardado manda sobre el del navegador; un valor inválido se ignora', () => {
    expect(detectLanguage('en-US', 'es')).toBe('es');
    expect(detectLanguage('es-CL', 'en')).toBe('en');
    expect(detectLanguage('es-CL', 'fr')).toBe('es');
  });
});

describe('selector de idioma', () => {
  let container: HTMLDivElement | null = null;
  afterEach(() => {
    container?.remove();
    container = null;
    localStorage.clear();
  });

  const Titulo = () => <h1>{useI18n().t.header.title}</h1>;

  it('cambia la interfaz, <html lang> y lo recuerda en localStorage', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <I18nProvider initial="es">
          <Titulo />
          <LanguageToggle />
        </I18nProvider>,
      );
    });

    const boton = (code: string) =>
      Array.from(container!.querySelectorAll('button')).find(b => b.textContent === code)!;
    expect(document.documentElement.lang).toBe('es');
    expect(container.querySelector('h1')!.textContent).toBe(es.header.title);
    expect(boton('ES').getAttribute('aria-pressed')).toBe('true');

    await act(async () => boton('EN').click());

    expect(container.querySelector('h1')!.textContent).toBe(en.header.title);
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe(en.meta.title);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(getLanguage()).toBe('en');
    expect(boton('EN').getAttribute('aria-pressed')).toBe('true');
    expect(boton('ES').getAttribute('aria-pressed')).toBe('false');
    await act(async () => root.unmount());
  });
});

describe('informe de ejemplo en inglés', () => {
  it('tiene los mismos criterios, puntajes y nota que el original en español', () => {
    expect(SAMPLE_EVALUATION_EN.report.map(i => i.score)).toEqual(SAMPLE_EVALUATION.report.map(i => i.score));
    expect(SAMPLE_EVALUATION_EN.report.map(i => i.criterion.split('.')[0])).toEqual(
      SAMPLE_EVALUATION.report.map(i => i.criterion.split('.')[0]),
    );
    expect(SAMPLE_EVALUATION_EN.overallScore).toBe(SAMPLE_EVALUATION.overallScore);
    expect(SAMPLE_EVALUATION_EN.finalChileanGrade).toBe(SAMPLE_EVALUATION.finalChileanGrade);
  });
});

describe('idioma del informe generado', () => {
  it('en español el prompt no cambia; en inglés se añade solo la instrucción de idioma', () => {
    expect(REPORT_LANGUAGE_INSTRUCTION.es).toBe('');
    expect(REPORT_LANGUAGE_INSTRUCTION.en).toContain('in English');
  });

  it('la exportación usa los títulos del idioma; por defecto, español', () => {
    expect(generateMarkdownReport(SAMPLE_EVALUATION, 'demo')).toContain('**Nota Final (Escala Chilena):** 5.1');
    const md = generateMarkdownReport(SAMPLE_EVALUATION_EN, 'demo', en.export);
    expect(md).toContain('# Evaluation report for: demo');
    expect(md).toContain('**Grade (Chilean scale 1.0–7.0):** 5.1');
  });
});
