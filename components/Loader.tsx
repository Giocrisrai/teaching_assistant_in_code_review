import React from 'react';
import { useI18n } from '../i18n/I18nProvider';

interface LoaderProps {
  message: string;
}

export const Loader: React.FC<LoaderProps> = ({ message }) => {
  const { t } = useI18n();
  return (
    <div className="mt-8 flex flex-col items-center justify-center p-4">
      {/* El anuncio para lectores de pantalla vive en App (región aria-live persistente). */}
      <div aria-hidden="true" className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-300 text-center">{message || t.status.loading}</p>
    </div>
  );
};