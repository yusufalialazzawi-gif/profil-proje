import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, ArrowLeft, Home as HomeIcon } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function NotFound() {
  const { language } = useContext(LanguageContext);
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
      <div className="space-y-6 max-w-md">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto animate-float">
          <Compass className="w-10 h-10" />
        </div>

        <span className="block text-6xl font-extrabold text-primary">404</span>
        <h1 className="text-2xl font-extrabold text-text">
          {language === 'tr' ? 'Sayfa Bulunamadı' : 'Page Not Found'}
        </h1>
        <p className="text-xs text-textSecondary leading-relaxed">
          {language === 'tr'
            ? 'Aradığınız sayfa kaldırılmış, adı değiştirilmiş veya geçici olarak kullanım dışı olabilir.'
            : 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.'}
        </p>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl bg-surface border border-border text-text text-xs font-bold hover:bg-bg transition-colors flex items-center space-x-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'tr' ? 'Geri Dön' : 'Go Back'}</span>
          </button>

          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center space-x-1.5 shadow-md shadow-primary/20"
          >
            <HomeIcon className="w-4 h-4" />
            <span>{language === 'tr' ? 'Ana Sayfa' : 'Back Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
