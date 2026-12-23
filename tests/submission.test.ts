import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { extractFilesFromZip } from '../services/zipService';
import { toEvaluationResult } from '../utils/evaluationResult';
import { isRelevantPath } from '../utils/submission';

describe('archivos de la entrega', () => {
  it('ignora dependencias aunque el ZIP traiga una carpeta raíz', () => {
    expect(isRelevantPath('mi-proyecto/node_modules/x/index.js')).toBe(false);
    expect(isRelevantPath('venv/lib/a.py')).toBe(false);
    expect(isRelevantPath('mi-proyecto/src/a.py')).toBe(true);
    expect(isRelevantPath('src/preventa/a.py')).toBe(true);
    expect(isRelevantPath('src/myenv/a.py')).toBe(true);
  });

  it('detecta un .env dentro del ZIP sin leer su contenido', async () => {
    const zip = new JSZip();
    zip.file('mi-proyecto/.env', 'CLAVE=secreta');
    zip.file('mi-proyecto/src/main.py', 'print(1)');
    const datos = await zip.generateAsync({ type: 'uint8array' });
    const archivo = Object.assign(datos, { name: 'mi-proyecto.zip' }) as unknown as File;
    const { files, repoName, envFileWarning } = await extractFilesFromZip(archivo);
    expect(files.map(f => f.path)).toEqual(['mi-proyecto/src/main.py']);
    expect(repoName).toBe('mi-proyecto');
    expect(envFileWarning).toContain('.env');
    expect(envFileWarning).not.toContain('secreta');
  });
});

describe('validación de la respuesta del modelo', () => {
  const item = (score: unknown) => ({ criterion: 'c', score, feedback: 'f' });

  it('acepta puntajes en texto y los limita a 0-100', () => {
    const r = toEvaluationResult({ report: [item('80'), item(250), item(-5)], overallScore: 100, finalChileanGrade: 7 })!;
    expect(r.report.map(i => i.score)).toEqual([80, 100, 0]);
    expect(r.overallScore).toBe(60);
    expect(r.finalChileanGrade).toBe(4.6);
  });

  it.each([null, {}, { report: [] }, { report: [item('alto')] }, { report: [item(null)] }, { report: [item('')] }])(
    'no pone nota si la respuesta no es válida: %j',
    respuesta => expect(toEvaluationResult(respuesta)).toBeNull(),
  );
});
