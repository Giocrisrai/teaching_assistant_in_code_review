import { msgs } from '../i18n/language';
import type { GitHubFile } from '../types';
import { envFileWarningFor, isRelevantPath } from '../utils/submission';
import { extractTextFromPdf } from '../utils/pdfParser';
import { extractTextFromOfficeXml } from '../utils/officeParser';
import { parseAndFormatNotebook } from '../utils/notebookParser';

/**
 * Extracts relevant files and their content from a user-uploaded ZIP file.
 * @param zipFile - The File object uploaded by the user.
 * @returns A promise that resolves to an object containing the files, repo name, and a security warning.
 */
export async function extractFilesFromZip(zipFile: File): Promise<{ files: GitHubFile[], repoName: string, envFileWarning: string }> {
  try {
    // JSZip se descarga solo cuando se analiza un .zip.
    const { default: JSZip } = await import('jszip');
    const jszip = new JSZip();
    const zip = await jszip.loadAsync(zipFile);
    const filePromises: Promise<GitHubFile | null>[] = [];
    const paths: string[] = [];

    // Remove the .zip extension for a cleaner repo name
    const repoName = zipFile.name.endsWith('.zip') ? zipFile.name.slice(0, -4) : zipFile.name;

    zip.forEach((relativePath, zipEntry) => {
      if (zipEntry.dir) return;
      paths.push(zipEntry.name);
      if (!isRelevantPath(zipEntry.name)) return;

      const promise = (async (): Promise<GitHubFile | null> => {
        try {
            const lowerName = zipEntry.name.toLowerCase();
            if (lowerName.endsWith('.pdf')) {
                const contentBuffer = await zipEntry.async('arraybuffer');
                const textContent = await extractTextFromPdf(contentBuffer);
                return { path: zipEntry.name, content: textContent };
            } else if (lowerName.endsWith('.docx') || lowerName.endsWith('.pptx')) {
                const contentBuffer = await zipEntry.async('arraybuffer');
                const textContent = await extractTextFromOfficeXml(contentBuffer, zipEntry.name);
                return { path: zipEntry.name, content: textContent };
            } else {
                const content = await zipEntry.async('string');
                if (lowerName.endsWith('.ipynb')) {
                    return { path: zipEntry.name, content: parseAndFormatNotebook(content) };
                }
                return { path: zipEntry.name, content: content };
            }
        } catch (err) {
            console.warn(`No se pudo leer el archivo ${zipEntry.name} del ZIP, se omitirá. Error:`, err);
            return null;
        }
      })();
      
      filePromises.push(promise);
    });

    const allFiles = await Promise.all(filePromises);
    const files = allFiles.filter((f): f is GitHubFile => f !== null);

    return { files, repoName, envFileWarning: envFileWarningFor(paths) };

  } catch (error) {
    console.error("Error al procesar el archivo ZIP:", error);
    throw new Error(msgs().errors.invalidZip);
  }
}