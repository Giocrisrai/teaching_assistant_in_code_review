/**
 * Textos de la interfaz en español e inglés.
 *
 * `es` define la forma del diccionario; `en` debe tener exactamente las mismas
 * claves (lo exige el tipo `Messages` y lo comprueba `tests/i18n.test.ts`).
 * Los valores con parámetros son funciones.
 */

export const es = {
  meta: {
    title: 'Revisor de Código con IA — evalúa código con rúbrica y Gemini',
    description:
      'Evalúa código de estudiantes contra una rúbrica con IA: puntaje por criterio, retroalimentación y nota en escala chilena. Demo pública sin clave.',
  },
  header: {
    title: 'Revisor de Código con IA',
    subtitle: 'Evaluación de Proyectos Automatizada con Gemini',
    languageGroup: 'Idioma',
    english: 'Inglés',
    spanish: 'Español',
  },
  start: {
    title: 'Inicia tu Análisis',
    subtitle: 'Selecciona una fuente, proporciona los detalles y deja que la IA haga el resto.',
    noKey:
      'Demo pública: esta instancia no tiene clave de Gemini, así que no evalúa entregas reales. Mira un informe de ejemplo, o ejecuta la aplicación en local con tu clave.',
    firstTime: '¿Primera vez? Mira un informe de ejemplo antes de evaluar una entrega.',
    viewSample: 'Ver ejemplo',
    sampleDisclaimer:
      'Informe de ejemplo: caso ficticio escrito a mano, no una evaluación real ni generada en vivo.',
  },
  status: {
    analyzing: 'Analizando...',
    loading: 'Cargando...',
    reportReady: 'Informe de evaluación listo.',
    errorTitle: 'Error en el Análisis',
  },
  footer: {
    credits: 'Revisor de Código con IA. Creado con React, TypeScript y Gemini.',
    source: 'Código fuente en GitHub',
  },
  form: {
    sourceGroup: 'Fuente de la entrega',
    tabZip: 'Subir .ZIP',
    tabGithub: 'GitHub',
    repoUrlLabel: 'URL del Repositorio de GitHub',
    tokenLabel: 'Token de Acceso de GitHub (Opcional, pero recomendado)',
    showToken: 'Mostrar token',
    hideToken: 'Ocultar token',
    tokenHelp:
      'Requerido para repositorios privados. Recomendado para repositorios públicos para evitar límites de la API.',
    zipLabel: 'Archivo del Proyecto (.zip)',
    removeFile: 'Quitar archivo',
    uploadZip: 'Sube un archivo .ZIP',
    dragZip: 'o arrástralo y suéltalo aquí',
    zipRecommended: 'Método recomendado y más robusto',
    zipUnsupported: 'Formato no soportado. Por favor, sube un archivo .zip.',
    supplementaryLabel: 'Archivos Complementarios (Opcional)',
    uploadFiles: 'Sube tus archivos',
    dragFiles: 'o arrástralos y suéltalos aquí',
    supplementaryFormats: 'Soporta PDF, DOCX, y PPTX',
    fileUnsupported: (name: string, extensions: string) =>
      `Archivo no soportado: ${name}. Solo se aceptan ${extensions}.`,
    removeNamed: (name: string) => `Quitar ${name}`,
    rubricLabel: 'Rúbrica de Evaluación',
    rubricTemplate: 'Seleccionar plantilla de rúbrica',
    customRubric: 'Personalizada',
    rubricHint: "Cada criterio debe comenzar con «## 1. ...». Puedes editar la plantilla o pegar tu propia rúbrica.",
    analyzeRepo: 'Analizar Repositorio',
    analyzeZip: 'Analizar Archivo .ZIP',
  },
  report: {
    regionLabel: 'Informe de evaluación',
    title: 'Reporte de Evaluación',
    repository: 'Repositorio:',
    save: 'Guardar Cambios',
    cancel: 'Cancelar',
    edit: 'Editar',
    downloadMarkdown: 'Descargar informe en Markdown (.md)',
    downloadPdf: 'Descargar informe en PDF',
    overallScore: 'Puntaje General',
    overallScoreLabel: (score: string) => `Puntaje general: ${score} de 100`,
    finalGrade: 'Nota Final (Escala Chilena)',
    summary: 'Resumen de la Evaluación',
    professionalism: 'Profesionalismo y Buenas Prácticas',
    breakdown: 'Desglose por Criterio',
    scoreFor: (criterion: string) => `Puntaje de ${criterion}`,
    feedbackFor: (criterion: string) => `Retroalimentación de ${criterion}`,
    warningsTitle: 'Revisa esto antes de usar la nota',
    suspiciousFiles: (paths: string[]) =>
      `Hay texto que parece dirigido a quien evalúa, o texto invisible, en: ${paths.join(', ')}. Puede ser legítimo; revísalo a mano.`,
    missingCriteria: (names: string[]) =>
      `Faltan criterios de la rúbrica, así que el promedio puede no ser correcto: ${names.join('; ')}.`,
    extraCriteria: (names: string[]) =>
      `Hay criterios repetidos o que no están en la rúbrica, y alteran el promedio: ${names.join('; ')}.`,
  },
  export: {
    title: (repoName: string) => `Reporte de Evaluación para: ${repoName}`,
    overview: 'Resumen General',
    overallScore: 'Puntaje General',
    finalGrade: 'Nota Final (Escala Chilena)',
    professionalism: 'Profesionalismo y Buenas Prácticas',
    breakdown: 'Desglose por Criterio',
    score: 'Puntaje',
    feedback: 'Feedback',
    filePrefix: 'Evaluacion',
    pdfError:
      'Hubo un error al generar el reporte en PDF. Por favor, intente descargar el formato Markdown en su lugar.',
  },
  progress: {
    validatingRubric: 'Validando la rúbrica...',
    listingPrivate: 'Autenticando y listando archivos del repositorio privado...',
    listingPublic: 'Listando archivos del repositorio público...',
    fetchingContent: (count: number) => `Obteniendo el contenido de ${count} archivos...`,
    processingZip: (name: string) => `Procesando el archivo ${name}...`,
    processingSupplementary: 'Procesando archivos complementarios...',
    triage: (count: number) =>
      `El proyecto es muy grande (${count} archivos). Usando IA para seleccionar los más relevantes...`,
    triageDone: (count: number) => `La IA seleccionó ${count} archivos clave. Preparando el análisis...`,
    preparing: (count: number) => `Preparando el análisis de ${count} archivos con el modelo de IA...`,
    chunking: (count: number) => `Dividiendo ${count} archivos en fragmentos manejables...`,
    chunksCreated: (count: number) => `Se crearon ${count} fragmentos. Resumiendo cada uno con IA...`,
    summarizingChunk: (index: number, total: number) =>
      `Analizando y resumiendo el fragmento ${index} de ${total}...`,
    finalEvaluation: 'Resúmenes completos. Realizando la evaluación final...',
    demoSteps: [
      'Validando la rúbrica...',
      'Leyendo los archivos del proyecto de ejemplo...',
      'Evaluando cada criterio de la rúbrica...',
    ],
  },
  errors: {
    invalidRubric:
      "La rúbrica proporcionada no tiene un formato válido o no contiene criterios. Asegúrate de que cada criterio comience con '## X. ...'.",
    noRelevantFiles:
      "No se encontraron archivos relevantes para analizar. Revisa si el proyecto está vacío o si los archivos están en carpetas ignoradas (como 'clases/' o 'venv/').",
    unknown: 'Ocurrió un error desconocido.',
    geminiApi: (message: string) => `Error de la API de Gemini: ${message}`,
    status: (status: string) => ` (Estado: ${status})`,
    internalHint:
      '. Esto suele ser un problema temporal del servidor, a menudo causado por una solicitud muy grande o compleja. Inténtalo de nuevo más tarde.',
    noKey:
      'Esta instancia no tiene una clave de Gemini configurada. Usa «Ver ejemplo» para conocer el informe, o ejecuta la aplicación en local con tu propia clave (ver README).',
    noJson: 'La respuesta de la IA no contenía un objeto JSON válido. Por favor, inténtalo de nuevo.',
    badJson: 'La IA devolvió un JSON con formato incorrecto. No se pudo procesar la evaluación.',
    summaryFailed: 'No se pudo leer una parte del código, así que no se puso nota. Inténtalo de nuevo.',
    evaluationFailed: 'No se pudo completar la evaluación debido a un error con el servicio de IA.',
    details: (message: string) => ` Detalles: ${message}`,
    repoNotFound: 'Repositorio no encontrado. Verifica la URL o los permisos del token.',
    repoDetails: (status: number) =>
      `Error al obtener detalles del repo (Estado: ${status}). Asegúrate de que el token tenga permisos de 'repo'.`,
    treeFailed: (branch: string) =>
      `No se pudo obtener el árbol de archivos del repositorio para la rama '${branch}'. Verifica que la rama exista y que el token tenga acceso.`,
    noBranch: (attempted: string) =>
      `No se pudo encontrar una rama válida para el repositorio. Se intentó con: ${attempted}.`,
    rateLimitCause:
      '\n\nCausa probable:\nSe ha alcanzado el límite de solicitudes a la API pública de GitHub, lo que impidió listar los archivos. Esto es común en redes compartidas.',
    branchCause: (branch: string) =>
      `\n\nCausa probable:\nLa rama '${branch}' especificada en la URL no existe o el repositorio es privado.`,
    branchSolutions:
      "\n\nSoluciones recomendadas:\n1. Especificar la rama en la URL: Si tu rama no es 'main' o 'master', añádela a la URL (ej. .../tree/develop).\n2. Proporcionar un Token de Acceso de GitHub: Es la solución más fiable. Evita los límites de la API y permite analizar repositorios privados.",
    invalidRepoUrl:
      'URL de repositorio de GitHub inválida. Por favor, usa un formato válido como https://github.com/owner/repo.',
    invalidZip: 'El archivo proporcionado no es un ZIP válido o está corrupto.',
  },
};

/** Forma del diccionario: mismas claves y firmas que `es`. */
export type Messages = typeof es;

export const en: Messages = {
  meta: {
    title: 'AI Code Reviewer — rubric-based grading of student code with Gemini',
    description:
      'Grade student code against a rubric with AI: per-criterion scores, feedback and a grade on the Chilean 1.0–7.0 scale. Public demo, no API key needed.',
  },
  header: {
    title: 'AI Code Reviewer',
    subtitle: 'Automated project grading with Gemini',
    languageGroup: 'Language',
    english: 'English',
    spanish: 'Spanish',
  },
  start: {
    title: 'Start your analysis',
    subtitle: 'Choose a source, provide the details and let the AI do the rest.',
    noKey:
      'Public demo: this instance has no Gemini key, so it does not grade real submissions. View a sample report, or run the app locally with your own key.',
    firstTime: 'First time here? View a sample report before grading a submission.',
    viewSample: 'View sample',
    sampleDisclaimer:
      'Sample report: a fictional, hand-written case, not a real evaluation or one generated live.',
  },
  status: {
    analyzing: 'Analyzing...',
    loading: 'Loading...',
    reportReady: 'Evaluation report ready.',
    errorTitle: 'Analysis error',
  },
  footer: {
    credits: 'AI Code Reviewer. Built with React, TypeScript and Gemini.',
    source: 'Source code on GitHub',
  },
  form: {
    sourceGroup: 'Submission source',
    tabZip: 'Upload .ZIP',
    tabGithub: 'GitHub',
    repoUrlLabel: 'GitHub repository URL',
    tokenLabel: 'GitHub access token (optional, but recommended)',
    showToken: 'Show token',
    hideToken: 'Hide token',
    tokenHelp: 'Required for private repositories. Recommended for public ones to avoid API rate limits.',
    zipLabel: 'Project file (.zip)',
    removeFile: 'Remove file',
    uploadZip: 'Upload a .ZIP file',
    dragZip: 'or drag and drop it here',
    zipRecommended: 'Recommended and most reliable method',
    zipUnsupported: 'Unsupported format. Please upload a .zip file.',
    supplementaryLabel: 'Supplementary files (optional)',
    uploadFiles: 'Upload your files',
    dragFiles: 'or drag and drop them here',
    supplementaryFormats: 'Supports PDF, DOCX and PPTX',
    fileUnsupported: (name: string, extensions: string) =>
      `Unsupported file: ${name}. Only ${extensions} are accepted.`,
    removeNamed: (name: string) => `Remove ${name}`,
    rubricLabel: 'Evaluation rubric',
    rubricTemplate: 'Choose a rubric template',
    customRubric: 'Custom',
    rubricHint:
      'The templates are in Spanish, as used in real courses. Edit one or paste your own rubric in any language; each criterion must start with «## 1. ...».',
    analyzeRepo: 'Analyze repository',
    analyzeZip: 'Analyze .ZIP file',
  },
  report: {
    regionLabel: 'Evaluation report',
    title: 'Evaluation report',
    repository: 'Repository:',
    save: 'Save changes',
    cancel: 'Cancel',
    edit: 'Edit',
    downloadMarkdown: 'Download report as Markdown (.md)',
    downloadPdf: 'Download report as PDF',
    overallScore: 'Overall score',
    overallScoreLabel: (score: string) => `Overall score: ${score} out of 100`,
    finalGrade: 'Grade (Chilean scale 1.0–7.0)',
    summary: 'Evaluation summary',
    professionalism: 'Professionalism and best practices',
    breakdown: 'Breakdown by criterion',
    scoreFor: (criterion: string) => `Score for ${criterion}`,
    feedbackFor: (criterion: string) => `Feedback for ${criterion}`,
    warningsTitle: 'Check this before using the grade',
    suspiciousFiles: (paths: string[]) =>
      `Text that seems addressed to the grader, or invisible text, was found in: ${paths.join(', ')}. It may be legitimate; review it by hand.`,
    missingCriteria: (names: string[]) =>
      `Rubric criteria are missing, so the average may be wrong: ${names.join('; ')}.`,
    extraCriteria: (names: string[]) =>
      `Some criteria are repeated or not in the rubric, which changes the average: ${names.join('; ')}.`,
  },
  export: {
    title: (repoName: string) => `Evaluation report for: ${repoName}`,
    overview: 'Overview',
    overallScore: 'Overall score',
    finalGrade: 'Grade (Chilean scale 1.0–7.0)',
    professionalism: 'Professionalism and best practices',
    breakdown: 'Breakdown by criterion',
    score: 'Score',
    feedback: 'Feedback',
    filePrefix: 'Evaluation',
    pdfError: 'There was an error generating the PDF report. Please download the Markdown version instead.',
  },
  progress: {
    validatingRubric: 'Validating the rubric...',
    listingPrivate: 'Authenticating and listing files in the private repository...',
    listingPublic: 'Listing files in the public repository...',
    fetchingContent: (count: number) => `Fetching the content of ${count} files...`,
    processingZip: (name: string) => `Processing ${name}...`,
    processingSupplementary: 'Processing supplementary files...',
    triage: (count: number) =>
      `The project is very large (${count} files). Using AI to select the most relevant ones...`,
    triageDone: (count: number) => `The AI selected ${count} key files. Preparing the analysis...`,
    preparing: (count: number) => `Preparing the analysis of ${count} files with the AI model...`,
    chunking: (count: number) => `Splitting ${count} files into manageable chunks...`,
    chunksCreated: (count: number) => `Created ${count} chunks. Summarizing each one with AI...`,
    summarizingChunk: (index: number, total: number) => `Analyzing and summarizing chunk ${index} of ${total}...`,
    finalEvaluation: 'Summaries complete. Running the final evaluation...',
    demoSteps: [
      'Validating the rubric...',
      'Reading the sample project files...',
      'Evaluating each rubric criterion...',
    ],
  },
  errors: {
    invalidRubric:
      "The rubric is not in a valid format or contains no criteria. Make sure each criterion starts with '## X. ...'.",
    noRelevantFiles:
      "No relevant files were found to analyze. Check whether the project is empty or the files are in ignored folders (such as 'clases/' or 'venv/').",
    unknown: 'An unknown error occurred.',
    geminiApi: (message: string) => `Gemini API error: ${message}`,
    status: (status: string) => ` (Status: ${status})`,
    internalHint:
      '. This is usually a temporary server problem, often caused by a very large or complex request. Please try again later.',
    noKey:
      'This instance has no Gemini key configured. Use «View sample» to see a report, or run the app locally with your own key (see the README).',
    noJson: 'The AI response did not contain a valid JSON object. Please try again.',
    badJson: 'The AI returned malformed JSON. The evaluation could not be processed.',
    summaryFailed: 'Part of the code could not be read, so no grade was given. Please try again.',
    evaluationFailed: 'The evaluation could not be completed because of an error with the AI service.',
    details: (message: string) => ` Details: ${message}`,
    repoNotFound: 'Repository not found. Check the URL or the token permissions.',
    repoDetails: (status: number) =>
      `Error fetching repository details (Status: ${status}). Make sure the token has 'repo' permissions.`,
    treeFailed: (branch: string) =>
      `Could not fetch the repository file tree for branch '${branch}'. Check that the branch exists and the token has access.`,
    noBranch: (attempted: string) => `Could not find a valid branch for the repository. Tried: ${attempted}.`,
    rateLimitCause:
      '\n\nLikely cause:\nThe public GitHub API rate limit was reached, so the files could not be listed. This is common on shared networks.',
    branchCause: (branch: string) =>
      `\n\nLikely cause:\nThe branch '${branch}' given in the URL does not exist, or the repository is private.`,
    branchSolutions:
      "\n\nRecommended fixes:\n1. Specify the branch in the URL: if your branch is not 'main' or 'master', add it to the URL (e.g. .../tree/develop).\n2. Provide a GitHub access token: the most reliable option. It avoids API rate limits and allows private repositories.",
    invalidRepoUrl: 'Invalid GitHub repository URL. Please use a valid format such as https://github.com/owner/repo.',
    invalidZip: 'The file provided is not a valid ZIP or is corrupted.',
  },
};
