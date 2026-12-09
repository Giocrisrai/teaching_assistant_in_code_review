import type { EvaluationResult } from '../types';
import { es, type Messages } from '../i18n/messages';

/** Títulos del informe exportado (Markdown y PDF). */
export type ExportLabels = Messages['export'];

/**
 * Generates a Markdown formatted report from an evaluation result.
 * @param result The evaluation result object.
 * @param repoName The name of the repository that was evaluated.
 * @param labels Headings in the UI language (Spanish by default).
 * @returns A string containing the report in Markdown format.
 */
export function generateMarkdownReport(result: EvaluationResult, repoName: string, labels: ExportLabels = es.export): string {
  let markdown = `# ${labels.title(repoName)}\n\n`;

  markdown += `## ${labels.overview}\n\n`;
  markdown += `**${labels.overallScore}:** ${result.overallScore.toFixed(1)} / 100\n`;
  markdown += `**${labels.finalGrade}:** ${result.finalChileanGrade.toFixed(1)}\n\n`;
  markdown += `${result.summary}\n\n`;

  markdown += `### ${labels.professionalism}\n\n`;
  markdown += `${result.professionalismSummary}\n\n`;

  markdown += `## ${labels.breakdown}\n\n`;

  result.report.forEach(item => {
    markdown += `### ${item.criterion}\n\n`;
    markdown += `**${labels.score}:** ${item.score} / 100\n\n`;
    markdown += `**${labels.feedback}:**\n`;
    markdown += `${item.feedback}\n\n`;
    markdown += `---\n\n`;
  });

  return markdown;
}

/**
 * Triggers a file download in the browser for the given text content.
 * @param filename The name of the file to be downloaded.
 * @param content The text content of the file.
 */
export function downloadFile(filename: string, content: string) {
  const element = document.createElement('a');
  const file = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element); // Required for this to work in FireFox
  element.click();
  document.body.removeChild(element);
}
