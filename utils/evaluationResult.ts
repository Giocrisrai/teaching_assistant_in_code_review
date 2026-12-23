import type { EvaluationItem, EvaluationResult } from '../types';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * Valida la respuesta del modelo y calcula aquí el puntaje y la nota inicial, sin
 * confiar en sus cuentas. Devuelve `null` si algún puntaje no es un número: es
 * preferible no dar nota a dar una equivocada.
 */
export function toEvaluationResult(raw: unknown): EvaluationResult | null {
  const data = raw as Partial<Record<keyof EvaluationResult, unknown>> | null;
  if (!data || !Array.isArray(data.report) || data.report.length === 0) return null;

  const report: EvaluationItem[] = [];
  for (const item of data.report) {
    const value = item?.score;
    const score = typeof value === 'string' && value.trim() ? Number(value) : value;
    if (typeof score !== 'number' || !Number.isFinite(score)) return null;
    report.push({
      criterion: text(item.criterion),
      score: Math.min(100, Math.max(0, score)),
      feedback: text(item.feedback),
    });
  }

  const average = report.reduce((sum, item) => sum + item.score, 0) / report.length;
  const overallScore = Math.round(average * 10) / 10;
  return {
    overallScore,
    summary: text(data.summary),
    professionalismSummary: text(data.professionalismSummary),
    report,
    finalChileanGrade: Math.round(((overallScore / 100) * 6 + 1) * 10) / 10,
  };
}
