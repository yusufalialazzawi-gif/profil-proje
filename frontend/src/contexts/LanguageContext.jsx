import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved && ['ar', 'en', 'tr'].includes(saved) ? saved : 'ar';
  });

  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    const isRtl = language === 'ar';
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    API.get('/content/settings')
      .then((res) => {
        setSiteSettings(res.data);
      })
      .catch(() => {});
  }, []);

  const switchLanguage = (lang) => {
    if (lang === 'ar' || lang === 'en' || lang === 'tr') {
      setLanguage(lang);
      localStorage.setItem('language', lang);
    }
  };

  /**
   * Helper function to get text based on current language.
   * Supports optional Arabic field (fieldAr) while preserving full backward compatibility.
   */
  const t = (obj, fieldEn, fieldTr, fallback = '', fieldAr = null) => {
    if (!obj) return fallback;
    if (language === 'ar') {
      const inferredAr = fieldAr || (fieldEn && fieldEn.endsWith('En') ? `${fieldEn.slice(0, -2)}Ar` : null);
      if (inferredAr && obj[inferredAr]) return obj[inferredAr];
      return obj[fieldEn] || obj[fieldTr] || fallback;
    }
    if (language === 'tr') {
      return obj[fieldTr] || obj[fieldEn] || fallback;
    }
    return obj[fieldEn] || obj[fieldTr] || fallback;
  };

  return (
    <LanguageContext.Provider value={{ language, switchLanguage, siteSettings, setSiteSettings, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
