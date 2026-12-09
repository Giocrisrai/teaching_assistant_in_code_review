import { useState, useCallback } from 'react';
import type { EvaluationResult, AnalysisInput, GitHubFile } from '../types';
import { listRepoFiles, getFilesContent, FILE_LIMIT } from '../services/githubService';
import { extractFilesFromZip } from '../services/zipService';
import { evaluateRepoWithGemini, selectRelevantFilesWithGemini } from '../services/geminiService';
import { getCriteriaFromRubric } from '../utils/rubricParser';
import { extractTextFromPdf } from '../utils/pdfParser';
import { extractTextFromOfficeXml } from '../utils/officeParser';
import { getLanguage, msgs } from '../i18n/language';

export function useEvaluation() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [repoName, setRepoName] = useState<string>('');
  // El informe de ejemplo no se guarda aquí: App lo elige según el idioma activo.
  const [isDemo, setIsDemo] = useState<boolean>(false);

  const analyzeRepo = useCallback(async (input: AnalysisInput, supplementaryFiles: File[] = []) => {
    setIsLoading(true);
    setError(null);
    setEvaluationResult(null);
    setRepoName('');
    setIsDemo(false);
    const t = msgs();

    const onProgress = (message: string) => {
        setLoadingMessage(message);
    };

    try {
      // Step 1: Validate Rubric
      onProgress(t.progress.validatingRubric);
      const criteria = getCriteriaFromRubric(input.rubric);
      if (criteria.length === 0) {
        throw new Error(t.errors.invalidRubric);
      }

      let repoFiles: GitHubFile[];
      let fetchedRepoName: string;
      let envFileWarning: string;
      
      // Step 2: Fetch files from the selected source
      if (input.source === 'github') {
        const listMessage = input.githubToken ? t.progress.listingPrivate : t.progress.listingPublic;
        onProgress(listMessage);
        
        const { files: listedFiles, repoName, envFileWarning: warning, defaultBranch, owner } = await listRepoFiles(input.repoUrl, input.githubToken);
        fetchedRepoName = repoName;
        envFileWarning = warning;

        onProgress(t.progress.fetchingContent(listedFiles.length));
        repoFiles = await getFilesContent(owner, repoName, defaultBranch, listedFiles, input.githubToken);

      } else { // source is 'zip'
        onProgress(t.progress.processingZip(input.archiveFile.name));
        
        const extractionResult = await extractFilesFromZip(input.archiveFile);
        repoFiles = extractionResult.files;
        fetchedRepoName = extractionResult.repoName;
        envFileWarning = extractionResult.envFileWarning;
      }
      
      // Step 2.5: Process supplementary files
      onProgress(t.progress.processingSupplementary);
      const supplementaryParsedFiles: GitHubFile[] = [];
      for (const file of supplementaryFiles) {
          // macOS resource fork files start with '._' and are not the actual file.
          // They are not valid PDFs, DOCXs, etc., and will cause parsing errors.
          // Silently ignore them to prevent crashes.
          if (file.name.startsWith('._')) {
              console.warn(`Ignorando archivo de metadatos de macOS: ${file.name}`);
              continue;
          }
          try {
              const buffer = await file.arrayBuffer();
              let content = '';
              const lowerName = file.name.toLowerCase();

              if (lowerName.endsWith('.pdf')) {
                  content = await extractTextFromPdf(buffer);
              } else if (lowerName.endsWith('.docx') || lowerName.endsWith('.pptx')) {
                  content = await extractTextFromOfficeXml(buffer, file.name);
              } else {
                  console.warn(`Archivo complementario no soportado: ${file.name}, se omitirá.`);
                  continue; // Skip unsupported files
              }
              supplementaryParsedFiles.push({
                  path: `archivo_complementario/${file.name}`,
                  content: content
              });
          } catch (e) {
              console.error(`Error al procesar el archivo complementario ${file.name}:`, e);
          }
      }

      const allFiles = [...repoFiles, ...supplementaryParsedFiles];
      setRepoName(fetchedRepoName);
      console.log(`Se encontraron ${repoFiles.length} archivos de repo y ${supplementaryParsedFiles.length} archivos complementarios. Total: ${allFiles.length}.`);


      let filesToProcess = allFiles;

      // Step 3: AI-powered Triage if file count exceeds the limit
      if (allFiles.length > FILE_LIMIT) {
        onProgress(t.progress.triage(allFiles.length));
        const allFilePaths = allFiles.map(f => f.path);
        const selectedPaths = await selectRelevantFilesWithGemini(allFilePaths, input.rubric);
        filesToProcess = allFiles.filter(f => selectedPaths.includes(f.path));
        console.log(`La IA seleccionó ${filesToProcess.length} archivos de ${allFiles.length} para el análisis.`);
        onProgress(t.progress.triageDone(filesToProcess.length));
      }

      if (filesToProcess.length === 0) {
        throw new Error(t.errors.noRelevantFiles);
      }
      
      // Step 4: Call Gemini API for evaluation
      onProgress(t.progress.preparing(filesToProcess.length));
      const result = await evaluateRepoWithGemini(filesToProcess, input.rubric, envFileWarning, onProgress, getLanguage());
      console.log('Evaluación completada:', result);

      // Final Step: Set result
      setEvaluationResult(result);

    } catch (e: any) {
      console.error('Error durante el proceso de evaluación:', e);
      let displayError = t.errors.unknown;
      if (e instanceof Error && e.message) {
        const rawMessage = e.message;
        const jsonMatch = rawMessage.match(/{\s*"error":[\s\S]*}/);
        
        if (jsonMatch && jsonMatch[0]) {
          try {
            const errorJson = JSON.parse(jsonMatch[0]);
            const details = errorJson.error;
            if (details && details.message) {
              displayError = t.errors.geminiApi(details.message);
              if (details.status) {
                displayError += t.errors.status(details.status);
              }
              if (details.status === 'INTERNAL') {
                displayError += t.errors.internalHint;
              }
            } else {
              displayError = rawMessage;
            }
          } catch (parseErr) {
            displayError = rawMessage;
          }
        } else {
          displayError = rawMessage;
        }
      }
      setError(displayError);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, []);

  /** Muestra una evaluación de ejemplo, sin llamar a Gemini. */
  const loadDemo = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setEvaluationResult(null);
    setRepoName('');
    setIsDemo(false);
    for (const paso of msgs().progress.demoSteps) {
      setLoadingMessage(paso);
      await new Promise(resolve => setTimeout(resolve, 700));
    }
    setIsDemo(true);
    setIsLoading(false);
    setLoadingMessage('');
  }, []);

  return {
    loadDemo,
    isLoading,
    error,
    evaluationResult,
    loadingMessage,
    repoName,
    isDemo,
    analyzeRepo,
  };
}