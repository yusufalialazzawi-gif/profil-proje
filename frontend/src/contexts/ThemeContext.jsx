import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('themeMode') || 'dark';
  });

  const [colorSettings, setColorSettings] = useState(null);

  useEffect(() => {
    // Fetch dynamic site colors from server
    API.get('/content/settings')
      .then((res) => {
        if (res.data && res.data.color_theme) {
          setColorSettings(res.data.color_theme);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    localStorage.setItem('themeMode', themeMode);

    // Apply dynamic CSS root variables from Admin DB settings if present
    if (colorSettings && colorSettings[themeMode]) {
      const palette = colorSettings[themeMode];
      if (palette.primary) root.style.setProperty('--color-primary', palette.primary);
      if (palette.secondary) root.style.setProperty('--color-secondary', palette.secondary);
      if (palette.background) root.style.setProperty('--color-bg', palette.background);
      if (palette.surface) root.style.setProperty('--color-surface', palette.surface);
      if (palette.card) root.style.setProperty('--color-card', palette.card);
      if (palette.text) root.style.setProperty('--color-text', palette.text);
      if (palette.textSecondary) root.style.setProperty('--color-text-secondary', palette.textSecondary);
      if (palette.border) root.style.setProperty('--color-border', palette.border);
      if (palette.accent) root.style.setProperty('--color-accent', palette.accent);
    }
  }, [themeMode, colorSettings]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const updateDynamicColors = (newColorSettings) => {
    setColorSettings(newColorSettings);
  };

  return (
    <ThemeContext.Provider value={{ themeMode, toggleTheme, colorSettings, updateDynamicColors }}>
      {children}
    </ThemeContext.Provider>
  );
}
