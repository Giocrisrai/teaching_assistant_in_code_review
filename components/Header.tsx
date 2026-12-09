import React from 'react';
import { AcademicCapIcon } from './icons';
import { LanguageToggle } from './LanguageToggle';
import { useI18n } from '../i18n/I18nProvider';

export const Header: React.FC = () => {
  const { t } = useI18n();
  return (
    <header className="bg-gray-950/30 backdrop-blur-lg sticky top-0 z-50 border-b border-white/10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-3 max-w-5xl">
        <div className="flex items-center min-w-0">
          <AcademicCapIcon className="w-8 h-8 mr-3 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{t.header.title}</h1>
            <p className="text-xs sm:text-sm text-gray-400">{t.header.subtitle}</p>
          </div>
        </div>
        <LanguageToggle />
      </div>
    </header>
  );
};
