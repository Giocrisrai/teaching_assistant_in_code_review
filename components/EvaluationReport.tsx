import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { EvaluationResult } from '../types';
import { ScoreDonut } from './ScoreDonut';
import { RubricItem } from './RubricItem';
import { FeedbackRenderer } from './FeedbackRenderer';
import { calculateChileanGrade } from '../utils/gradingScales';
import { generateMarkdownReport, downloadFile } from '../utils/markdownGenerator';
import { PencilSquareIcon, SaveIcon, DownloadIcon, MarkdownIcon, XIcon } from './icons';
import { getScoreHexColor } from '../utils/colors';
import { useI18n } from '../i18n/I18nProvider';

interface EvaluationReportProps {
  result: EvaluationResult;
  repoName: string;
}

export const EvaluationReport: React.FC<EvaluationReportProps> = ({ result, repoName }) => {
  const { t } = useI18n();
  const [isEditing, setIsEditing] = useState(false);
  const [editableResult, setEditableResult] = useState<EvaluationResult>(result);

  useEffect(() => {
    // Sync state if the original result prop changes
    setEditableResult(result);
  }, [result]);

  const calculatedScores = useMemo(() => {
    if (!editableResult.report || editableResult.report.length === 0) {
      return { overallScore: 0, finalChileanGrade: 1.0 };
    }
    const totalScore = editableResult.report.reduce((acc, item) => acc + item.score, 0);
    const overallScore = totalScore / editableResult.report.length;
    // Use the standard 60% demand scale by default
    const finalChileanGrade = calculateChileanGrade(overallScore, 60);
    return { overallScore, finalChileanGrade };
  }, [editableResult.report]);

  const handleScoreChange = (index: number, newScore: number) => {
    const newReport = [...editableResult.report];
    newReport[index] = { ...newReport[index], score: newScore };
    setEditableResult({ ...editableResult, report: newReport });
  };

  const handleFeedbackChange = (index: number, newFeedback: string) => {
    const newReport = [...editableResult.report];
    newReport[index] = { ...newReport[index], feedback: newFeedback };
    setEditableResult({ ...editableResult, report: newReport });
  };
  
  const handleSummaryChange = (field: 'summary' | 'professionalismSummary', value: string) => {
    setEditableResult({ ...editableResult, [field]: value });
  };

  const handleSaveChanges = () => {
     setEditableResult(prev => ({
        ...prev,
        overallScore: calculatedScores.overallScore,
        finalChileanGrade: calculatedScores.finalChileanGrade,
     }));
    setIsEditing(false);
  };
  
  const handleCancelChanges = () => {
    setEditableResult(result); // Revert to original prop
    setIsEditing(false);
  }

  const handleDownloadMarkdown = useCallback(() => {
    const finalResult = {
        ...editableResult,
        overallScore: calculatedScores.overallScore,
        finalChileanGrade: calculatedScores.finalChileanGrade,
    };
    const markdownContent = generateMarkdownReport(finalResult, repoName, t.export);
    downloadFile(`${t.export.filePrefix}-${repoName}.md`, markdownContent);
  }, [editableResult, repoName, calculatedScores, t]);

  const handleDownloadPdf = useCallback(async () => {
    const finalResult = {
        ...editableResult,
        overallScore: calculatedScores.overallScore,
        finalChileanGrade: calculatedScores.finalChileanGrade,
    };
    // jsPDF (y html2canvas) solo se descargan al pedir el PDF.
    const { generatePdfReport } = await import('../utils/pdfGenerator');
    await generatePdfReport(finalResult, repoName, t.export);
  }, [editableResult, repoName, calculatedScores, t]);

  const scoreGlowColor = getScoreHexColor(calculatedScores.overallScore);

  return (
    <div className="mt-12">
      <div className="bg-gray-900/40 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-gray-700/80">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b border-gray-700 pb-6 mb-6">
            <div className="min-w-0">
                <h2 className="text-3xl font-bold text-white">{t.report.title}</h2>
                <p className="text-gray-400 wrap-break-word">{t.report.repository} <span className="font-semibold text-cyan-400">{repoName}</span></p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
                {isEditing ? (
                     <>
                        <button type="button" onClick={handleSaveChanges} className="flex items-center gap-2 min-h-[40px] px-3 py-2 text-sm font-medium text-white bg-green-700 hover:bg-green-800 rounded-md transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-400">
                            <SaveIcon className="w-4 h-4" /> {t.report.save}
                        </button>
                        <button type="button" onClick={handleCancelChanges} className="flex items-center gap-2 min-h-[40px] px-3 py-2 text-sm font-medium text-white bg-gray-600 hover:bg-gray-500 rounded-md transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-400">
                            <XIcon className="w-4 h-4" /> {t.report.cancel}
                        </button>
                    </>
                ) : (
                    <>
                        <ActionButton onClick={() => setIsEditing(true)} icon={<PencilSquareIcon className="w-4 h-4" />} label={t.report.edit} />
                        <ActionButton onClick={handleDownloadMarkdown} icon={<MarkdownIcon className="w-4 h-4" />} label=".md" ariaLabel={t.report.downloadMarkdown} />
                        <ActionButton onClick={handleDownloadPdf} icon={<DownloadIcon className="w-4 h-4" />} label=".pdf" ariaLabel={t.report.downloadPdf} />
                    </>
                )}
            </div>
        </div>

        {result.warnings && result.warnings.length > 0 && (
          <div role="alert" className="mb-6 p-4 bg-amber-950/40 border border-amber-600/60 rounded-lg text-sm text-amber-100">
            <h3 className="font-semibold text-amber-300">{t.report.warningsTitle}</h3>
            <ul className="mt-1 list-disc pl-5 space-y-1">
              {result.warnings.map(warning => <li key={warning} className="wrap-break-word">{warning}</li>)}
            </ul>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            <div 
              className="md:col-span-2 flex flex-col items-center justify-center bg-gray-900/50 p-6 rounded-xl relative overflow-hidden border border-gray-700"
              style={{ '--glow-color': scoreGlowColor } as React.CSSProperties}
            >
              <div 
                className="absolute -inset-2 rounded-xl opacity-20 blur-xl transition-colors duration-1000"
                style={{ background: `radial-gradient(circle, var(--glow-color) 0%, transparent 70%)` }}
              ></div>
                <h3 className="text-lg font-semibold text-gray-200 mb-4">{t.report.overallScore}</h3>
                <ScoreDonut score={calculatedScores.overallScore} label={t.report.overallScoreLabel(calculatedScores.overallScore.toFixed(1))} />
                <div className="mt-4 text-center">
                    <p className="text-gray-400">{t.report.finalGrade}</p>
                    <p className="text-5xl font-bold text-white tracking-tight">{calculatedScores.finalChileanGrade.toFixed(1)}</p>
                </div>
            </div>

            <div className="md:col-span-3 space-y-4">
                <SummaryCard title={t.report.summary} content={editableResult.summary} isEditing={isEditing} onChange={(val) => handleSummaryChange('summary', val)} />
                <SummaryCard title={t.report.professionalism} content={editableResult.professionalismSummary} isEditing={isEditing} onChange={(val) => handleSummaryChange('professionalismSummary', val)} />
            </div>
        </div>
      </div>
      
      <div className="mt-10">
        <h3 className="text-2xl font-bold text-white mb-6">{t.report.breakdown}</h3>
        <div className="space-y-4">
          {editableResult.report.map((item, index) => (
            <RubricItem
              key={index}
              item={item}
              isEditing={isEditing}
              onScoreChange={(newScore) => handleScoreChange(index, newScore)}
              onFeedbackChange={(newFeedback) => handleFeedbackChange(index, newFeedback)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ActionButton: React.FC<{onClick: () => void; icon: React.ReactNode; label: string; ariaLabel?: string}> = ({ onClick, icon, label, ariaLabel }) => (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className="flex items-center gap-2 min-h-[40px] px-3 py-2 text-sm font-medium text-gray-200 bg-gray-700/50 hover:bg-gray-700 rounded-md transition-colors border border-gray-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-400">
        {icon} {label}
    </button>
);

const SummaryCard: React.FC<{title: string; content: string; isEditing: boolean; onChange: (value: string) => void}> = ({ title, content, isEditing, onChange }) => {
    return (
        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/70">
            <h3 className="font-semibold text-gray-200 mb-2">{title}</h3>
            {isEditing ? (
                <textarea
                    aria-label={title}
                    value={content}
                    onChange={(e) => onChange(e.target.value)}
                    rows={8}
                    className="w-full bg-gray-800/80 p-2 rounded-md border border-gray-600 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 focus:outline-hidden transition-colors font-sans text-sm text-gray-300"
                />
            ) : (
                <div className="prose prose-sm prose-invert max-w-none prose-p:text-gray-300">
                    <FeedbackRenderer text={content} />
                </div>
            )}
        </div>
    );
};