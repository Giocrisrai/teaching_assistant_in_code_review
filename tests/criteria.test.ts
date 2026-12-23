import { describe, expect, it } from 'vitest';
import { DEFAULT_RUBRIC, PREDEFINED_RUBRICS } from '../constants';
import { getSampleEvaluation } from '../demo/sampleEvaluation';
import { compareCriteria, getCriteriaFromRubric } from '../utils/rubricParser';

const RUBRICA = '## 1. Código (50%)\n## 2. Pruebas (50%)';

describe('criterios del informe frente a la rúbrica', () => {
  it('tolera diferencias de formato', () => {
    expect(compareCriteria(RUBRICA, ['Codigo', '2. PRUEBAS'])).toEqual({ missing: [], extra: [] });
  });

  it('el informe de ejemplo cumple su rúbrica, y toda plantilla coincide consigo misma', () => {
    const nombres = getSampleEvaluation('es').report.map(item => item.criterion);
    expect(compareCriteria(DEFAULT_RUBRIC, nombres)).toEqual({ missing: [], extra: [] });
    for (const { content } of PREDEFINED_RUBRICS) {
      expect(compareCriteria(content, getCriteriaFromRubric(content))).toEqual({ missing: [], extra: [] });
    }
  });

  it('detecta un criterio repetido o inventado aunque la cantidad coincida', () => {
    expect(compareCriteria(RUBRICA, ['1. Código', '1. Código'])).toEqual({ missing: ['2. Pruebas (50%)'], extra: ['1. Código'] });
    expect(compareCriteria(RUBRICA, ['1. Código', '2. Creatividad']).extra).toEqual(['2. Creatividad']);
  });

  it('en un hackathon también revisa, salvo la categoría E', () => {
    const rubrica = '# Hackathon Desafío Salud\n## A. Rigor (Total 30 pts)\n## B. RAG (Total 25 pts)\n## E. Pitch (Total 5 pts)';
    expect(compareCriteria(rubrica, ['A. Rigor', 'B. RAG'])).toEqual({ missing: [], extra: [] });
    expect(compareCriteria(rubrica, ['A. Rigor']).missing).toEqual(['B. RAG (Total 25 pts)']);
  });
});
