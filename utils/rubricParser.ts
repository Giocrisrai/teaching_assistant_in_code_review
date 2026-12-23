/**
 * Parses a markdown rubric to extract the main criteria titles.
 * Criteria are expected to be H2 markdown headers (e.g., "## 1. Criterio...").
 * @param rubricText The full text of the rubric.
 * @returns An array of strings, where each string is a criterion title.
 */
export function getCriteriaFromRubric(rubricText: string): string[] {
    if (!rubricText) {
        return [];
    }
    
    // This regex looks for lines starting with '##' (markdown H2), followed by a space,
    // and captures the rest of the line as the criterion title.
    const criteriaRegex = /^##\s.*$/gm;
    const matches = rubricText.match(criteriaRegex);

    if (!matches) {
        return [];
    }

    // Clean up the matched strings by removing the leading '## '
    return matches.map(match => match.replace(/^##\s+/, '').trim());
}

/** Nombre comparable: sin numeración, ponderación, tildes, mayúsculas ni puntuación. */
const criterionKey = (title: string): string =>
  title
    .replace(/\([^()]*(%|pts|puntos)[^()]*\)\s*$/i, '')
    .replace(/^\s*(\d+|[A-Z])[.)]\s+/, '')
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .toLowerCase();

/**
 * Compara los criterios del informe con los de la rúbrica. Un criterio repetido
 * cuenta como sobrante: también altera el promedio.
 */
export function compareCriteria(rubric: string, reported: string[]): { missing: string[]; extra: string[] } {
  // La presentación de los hackathones (categoría E) se evalúa por otros medios.
  const isHackathon = /Hackathon Desafío (Salud|Educación|Ciudades)/.test(rubric);
  const missing = getCriteriaFromRubric(rubric).filter(title => !(isHackathon && /^E\./.test(title)));
  const extra: string[] = [];
  for (const title of reported) {
    const index = missing.findIndex(expected => criterionKey(expected) === criterionKey(title));
    if (index === -1) extra.push(title);
    else missing.splice(index, 1);
  }
  return { missing, extra };
}
