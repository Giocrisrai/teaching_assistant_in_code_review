import { IGNORED_PATTERNS, RELEVANT_EXTENSIONS } from '../constants';

/**
 * Indica si un archivo de la entrega debe analizarse. Las carpetas ignoradas se
 * buscan en cualquier nivel: un ZIP suele traer todo dentro de `mi-proyecto/`.
 */
export function isRelevantPath(path: string): boolean {
  const lower = path.toLowerCase();
  const ignored = IGNORED_PATTERNS.some(pattern =>
    pattern.endsWith('/') ? `/${lower}`.includes(`/${pattern}`) : lower.endsWith(pattern),
  );
  return !ignored && RELEVANT_EXTENSIONS.some(ext => lower.endsWith(ext));
}

/** Aviso para el prompt si la entrega incluye un `.env`, que suele exponer claves. */
export function envFileWarningFor(paths: string[]): string {
  if (!paths.some(path => path.split('/').pop() === '.env')) return '';
  return "\n--- ALERTA DE SEGURIDAD CRÍTICA ---\nSe detectó un archivo `.env` en la entrega. Este es un anti-patrón de seguridad grave, ya que expone secretos. Este hecho debe ser mencionado en el feedback y penalizado severamente en la categoría de 'Buenas Prácticas'.\n---------------------------------\n";
}
