import React, { useState, useCallback, useMemo } from 'react';
import { GithubIcon, KeyIcon, EyeIcon, EyeOffIcon, UploadIcon, ZipIcon, DocumentTextIcon, PdfIcon, XIcon } from './icons';
import type { AnalysisSource } from '../types';
import { PREDEFINED_RUBRICS } from '../constants';
import { useI18n } from '../i18n/I18nProvider';

/** Valor interno del selector cuando la rúbrica no coincide con ninguna plantilla. */
const CUSTOM = '__custom__';

interface RepoInputFormProps {
  analysisSource: AnalysisSource;
  setAnalysisSource: (source: AnalysisSource) => void;
  repoUrl: string;
  setRepoUrl: (url: string) => void;
  githubToken: string;
  setGithubToken: (token: string) => void;
  archiveFile: File | null;
  setArchiveFile: (file: File | null) => void;
  supplementaryFiles: File[];
  setSupplementaryFiles: (files: File[]) => void;
  rubric: string;
  setRubric: (rubric: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const RepoInputForm: React.FC<RepoInputFormProps> = ({
  analysisSource,
  setAnalysisSource,
  repoUrl,
  setRepoUrl,
  githubToken,
  setGithubToken,
  archiveFile,
  setArchiveFile,
  supplementaryFiles,
  setSupplementaryFiles,
  rubric,
  setRubric,
  onAnalyze,
  isLoading,
}) => {
  const { t, lang } = useI18n();
  const [showToken, setShowToken] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const selectedRubricName = useMemo(() => {
    const matchingRubric = PREDEFINED_RUBRICS.find(r => r.content.trim() === rubric.trim());
    return matchingRubric ? matchingRubric.name : CUSTOM;
  }, [rubric]);

  const handleRubricSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    const selectedRubric = PREDEFINED_RUBRICS.find(r => r.name === selectedName);
    if (selectedRubric) {
      setRubric(selectedRubric.content);
    }
  };

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      const acceptedTypes = ['application/zip', 'application/x-zip-compressed'];
      const acceptedExtensions = ['.zip'];
      
      const fileTypeIsAccepted = acceptedTypes.includes(file.type);
      const fileNameIsAccepted = acceptedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

      if (fileTypeIsAccepted || fileNameIsAccepted) {
        setArchiveFile(file);
      } else {
        alert(t.form.zipUnsupported);
      }
    }
  };
  
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [t]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };
  
  const isSubmitDisabled = isLoading || (analysisSource === 'github' && !repoUrl.trim()) || (analysisSource === 'zip' && !archiveFile);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-gray-900/40 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-gray-700/80 shadow-2xl shadow-cyan-900/10">
      
      <div>
        <div role="group" aria-label={t.form.sourceGroup} className="flex justify-center bg-gray-800/60 p-1 rounded-full">
           <TabButton
            label={t.form.tabZip}
            icon={<ZipIcon className="h-5 w-5 mr-2" />}
            isActive={analysisSource === 'zip'}
            onClick={() => setAnalysisSource('zip')}
            disabled={isLoading}
          />
          <TabButton
            label={t.form.tabGithub}
            icon={<GithubIcon className="h-5 w-5 mr-2" />}
            isActive={analysisSource === 'github'}
            onClick={() => setAnalysisSource('github')}
            disabled={isLoading}
          />
        </div>

        <div className="pt-6">
          {analysisSource === 'github' ? (
            <GitHubInputFields
              repoUrl={repoUrl}
              setRepoUrl={setRepoUrl}
              githubToken={githubToken}
              setGithubToken={setGithubToken}
              showToken={showToken}
              setShowToken={setShowToken}
              isLoading={isLoading}
            />
          ) : (
            <ZipInputField
              archiveFile={archiveFile}
              setArchiveFile={setArchiveFile}
              isLoading={isLoading}
              isDragging={isDragging}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onFileChange={handleFileChange}
            />
          )}
        </div>
      </div>
      
      <SupplementaryFilesInput
        files={supplementaryFiles}
        setFiles={setSupplementaryFiles}
        isLoading={isLoading}
      />

      <div>
        <div className="flex justify-between items-center gap-3 mb-2">
            <label htmlFor="rubric" className="block text-sm font-medium text-gray-300">
                {t.form.rubricLabel}
            </label>
            <select
                id="rubric-selector"
                value={selectedRubricName}
                onChange={handleRubricSelectionChange}
                disabled={isLoading}
                aria-label={t.form.rubricTemplate}
                className="min-h-[40px] max-w-[60%] rounded-md border border-gray-600 bg-gray-800/80 py-1 px-2 text-gray-200 focus:outline-hidden focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 sm:text-sm text-xs"
            >
                {PREDEFINED_RUBRICS.map(r => (
                    <option key={r.name} value={r.name}>{lang === 'en' ? r.nameEn : r.name}</option>
                ))}
                {selectedRubricName === CUSTOM && (
                  <option value={CUSTOM}>{t.form.customRubric}</option>
                )}
            </select>
        </div>
        <textarea
          id="rubric"
          name="rubric"
          rows={10}
          value={rubric}
          onChange={(e) => setRubric(e.target.value)}
          className="block w-full rounded-md border-gray-600 bg-gray-800/50 py-2 px-3 text-gray-200 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 sm:text-sm font-mono text-xs"
          aria-describedby="rubric-hint"
          required
          disabled={isLoading}
        />
        <p id="rubric-hint" className="mt-2 text-xs text-gray-400">{t.form.rubricHint}</p>
      </div>

      <div>
        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-xs text-base font-semibold text-white bg-linear-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 focus-visible:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform motion-safe:hover:scale-105"
        >
          {isLoading ? t.status.analyzing : (analysisSource === 'github' ? t.form.analyzeRepo : t.form.analyzeZip)}
        </button>
      </div>
    </form>
  );
};

// --- Sub-components for clarity ---

const TabButton: React.FC<{ label: string; icon: React.ReactNode; isActive: boolean; onClick: () => void; disabled: boolean }> = ({ label, icon, isActive, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={isActive}
    className={`flex-1 flex items-center justify-center min-h-[44px] px-4 py-2 text-sm font-semibold rounded-full
      ${isActive
        ? 'bg-cyan-500 text-gray-950 shadow-sm'
        : 'text-gray-300 hover:bg-white/5'
      }
      focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-800 focus-visible:ring-cyan-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
  >
    {icon}
    {label}
  </button>
);

const GitHubInputFields: React.FC<any> = ({ repoUrl, setRepoUrl, githubToken, setGithubToken, showToken, setShowToken, isLoading }) => {
  const { t } = useI18n();
  return (
  <div className="space-y-6">
    <div>
      <label htmlFor="repoUrl" className="block text-sm font-medium text-gray-300 mb-2">
        {t.form.repoUrlLabel}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <GithubIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="url"
          id="repoUrl"
          name="repoUrl"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          className="block w-full rounded-md border-gray-600 bg-gray-800/50 pl-10 pr-3 py-2 text-gray-200 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 sm:text-sm"
          placeholder="https://github.com/owner/repo"
          required
          disabled={isLoading}
        />
      </div>
    </div>
    <div>
      <label htmlFor="githubToken" className="block text-sm font-medium text-gray-300 mb-2">
        {t.form.tokenLabel}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <KeyIcon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type={showToken ? 'text' : 'password'}
          id="githubToken"
          name="githubToken"
          value={githubToken}
          onChange={(e) => setGithubToken(e.target.value)}
          autoComplete="off"
          className="block w-full rounded-md border-gray-600 bg-gray-800/50 pl-10 pr-10 py-2 text-gray-200 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 sm:text-sm"
          placeholder="ghp_..."
          disabled={isLoading}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex items-center justify-center w-11 rounded-r-md focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-500"
          onClick={() => setShowToken(!showToken)}
          aria-label={showToken ? t.form.hideToken : t.form.showToken}
        >
          {showToken ? <EyeOffIcon className="h-5 w-5 text-gray-400 hover:text-gray-200" /> : <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-200" />}
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-400">
        {t.form.tokenHelp}
      </p>
    </div>
  </div>
  );
};

const ZipInputField: React.FC<any> = ({ archiveFile, setArchiveFile, isLoading, isDragging, onDragEnter, onDragLeave, onDragOver, onDrop, onFileChange }) => {
  const { t } = useI18n();
  return (
  <div>
    <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300 mb-2">
      {t.form.zipLabel}
    </label>
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-colors
        ${isDragging ? 'border-cyan-500 bg-cyan-900/20' : 'border-gray-600 hover:border-gray-500'}
        ${isLoading ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <div className="space-y-1 text-center">
        {archiveFile ? (
            <>
                <ZipIcon className="mx-auto h-12 w-12 text-cyan-400" />
                <p className="text-sm text-gray-300 font-semibold">{archiveFile.name}</p>
                <p className="text-xs text-gray-400">{(archiveFile.size / 1024 / 1024).toFixed(2)} MB</p>
                <button
                    type="button"
                    onClick={() => setArchiveFile(null)}
                    disabled={isLoading}
                    className="min-h-[40px] px-3 text-xs text-red-300 hover:text-red-200 disabled:opacity-50 rounded-sm focus:outline-hidden focus-visible:ring-2 focus-visible:ring-red-400"
                >
                    {t.form.removeFile}
                </button>
            </>
        ) : (
            <>
                <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
                <div className="flex flex-wrap justify-center items-center text-sm text-gray-400">
                  <label
                    htmlFor="file-upload"
                    className="relative inline-block py-2.5 px-1 -my-2.5 cursor-pointer rounded-md font-medium text-cyan-400 hover:text-cyan-300 focus-within:outline-hidden focus-within:ring-2 focus-within:ring-cyan-400 focus-within:ring-offset-2 focus-within:ring-offset-gray-900"
                  >
                    <span>{t.form.uploadZip}</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".zip,application/zip,application/x-zip-compressed" onChange={(e) => onFileChange(e.target.files)} disabled={isLoading} />
                  </label>
                  <p className="pl-1">{t.form.dragZip}</p>
                </div>
                <p className="text-xs text-gray-400">{t.form.zipRecommended}</p>
            </>
        )}
      </div>
    </div>
  </div>
  );
};

const SupplementaryFilesInput: React.FC<{ files: File[], setFiles: (files: File[]) => void, isLoading: boolean }> = ({ files, setFiles, isLoading }) => {
  const { t } = useI18n();
  const [isDragging, setIsDragging] = useState(false);
  const acceptedExtensions = ['.pdf', '.docx', '.pptx'];

  const handleFilesChange = (newFiles: FileList | null) => {
    if (!newFiles) return;

    const addedFiles = Array.from(newFiles).filter(file => {
      const isAccepted = acceptedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      if (!isAccepted) {
        alert(t.form.fileUnsupported(file.name, acceptedExtensions.join(', ')));
      }
      return isAccepted;
    });

    setFiles([...files, ...addedFiles]);
  };

  const handleRemoveFile = (fileNameToRemove: string) => {
    setFiles(files.filter(file => file.name !== fileNameToRemove));
  };

  const onDragEnter = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }, []);
  const onDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }, []);
  const onDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); }, []);
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFilesChange(e.dataTransfer.files);
  }, [files, t]);

  const getFileIcon = (fileName: string) => {
    const lowerName = fileName.toLowerCase();
    if (lowerName.endsWith('.pdf')) return <PdfIcon className="w-6 h-6 text-red-400" />;
    if (lowerName.endsWith('.docx')) return <DocumentTextIcon className="w-6 h-6 text-blue-400" />;
    if (lowerName.endsWith('.pptx')) return <DocumentTextIcon className="w-6 h-6 text-orange-400" />;
    return <DocumentTextIcon className="w-6 h-6 text-gray-400" />;
  };

  return (
    <div>
      <label htmlFor="supplementary-file-upload" className="block text-sm font-medium text-gray-300 mb-2">
        {t.form.supplementaryLabel}
      </label>
      <div
        onDragEnter={onDragEnter} onDragLeave={onDragLeave} onDragOver={onDragOver} onDrop={onDrop}
        className={`mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-colors
        ${isDragging ? 'border-cyan-500 bg-cyan-900/20' : 'border-gray-600 hover:border-gray-500'}
        ${isLoading ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <div className="space-y-1 text-center">
          <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
          <div className="flex flex-wrap justify-center items-center text-sm text-gray-400">
            <label htmlFor="supplementary-file-upload" className="relative inline-block py-2.5 px-1 -my-2.5 cursor-pointer rounded-md font-medium text-cyan-400 hover:text-cyan-300 focus-within:outline-hidden focus-within:ring-2 focus-within:ring-cyan-400 focus-within:ring-offset-2 focus-within:ring-offset-gray-900">
              <span>{t.form.uploadFiles}</span>
              <input id="supplementary-file-upload" name="supplementary-file-upload" type="file" className="sr-only" multiple accept=".pdf,.docx,.pptx" onChange={(e) => handleFilesChange(e.target.files)} disabled={isLoading} />
            </label>
            <p className="pl-1">{t.form.dragFiles}</p>
          </div>
          <p className="text-xs text-gray-400">{t.form.supplementaryFormats}</p>
        </div>
      </div>
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map(file => (
            <div key={file.name} className="flex items-center justify-between bg-gray-800/60 p-2 rounded-md">
              <div className="flex items-center gap-3 min-w-0">
                {getFileIcon(file.name)}
                <span className="text-sm text-gray-300 truncate">{file.name}</span>
              </div>
              <button type="button" onClick={() => handleRemoveFile(file.name)} disabled={isLoading} aria-label={t.form.removeNamed(file.name)} className="shrink-0 flex items-center justify-center w-10 h-10 rounded-sm text-gray-400 hover:text-red-400 disabled:opacity-50 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-red-400">
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};