import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    // Fetch DB settings
    API.get('/content/settings')
      .then((res) => {
        setSiteSettings(res.data);
      })
      .catch(() => {});
  }, []);

  const switchLanguage = (lang) => {
    if (lang === 'en' || lang === 'tr') {
      setLanguage(lang);
      localStorage.setItem('language', lang);
    }
  };

  /**
   * Helper function to get text based on current language
   * e.g. getText(obj, 'titleEn', 'titleTr')
   */
  const t = (obj, fieldEn, fieldTr, fallback = '') => {
    if (!obj) return fallback;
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
