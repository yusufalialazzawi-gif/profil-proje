import React, { useState, useEffect, useContext } from 'react';
import { Save, CheckCircle, Palette, RefreshCw } from 'lucide-react';
import { ThemeContext } from '../../contexts/ThemeContext';
import API from '../../services/api';

export default function ThemeEditor() {
  const { updateDynamicColors } = useContext(ThemeContext);

  const [theme, setTheme] = useState({
    light: {
      primary: '#2563eb',
      secondary: '#4f46e5',
      background: '#f8fafc',
      surface: '#ffffff',
      text: '#0f172a',
      textSecondary: '#475569',
      border: '#e2e8f0',
      accent: '#06b6d4',
      card: '#ffffff',
    },
    dark: {
      primary: '#3b82f6',
      secondary: '#6366f1',
      background: '#090d16',
      surface: '#111827',
      text: '#f8fafc',
      textSecondary: '#94a3b8',
      border: '#1f2937',
      accent: '#22d3ee',
      card: '#131b2e',
    },
  });

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/content/settings').then((res) => {
      if (res.data && res.data.color_theme) {
        setTheme(res.data.color_theme);
      }
    }).catch(() => {});
  }, []);

  const handleColorChange = (mode, key, value) => {
    setTheme((prev) => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/color_theme', { value: theme });
      updateDynamicColors(theme);
      setMsg('Dynamic Color Theme updated and applied live!');
    } catch (e) {
      alert('Error saving colors.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Theme & Dynamic Color Customizer</h1>
        <p className="text-xs text-textSecondary">Customize primary, secondary, background, card, button, and text colors for Light & Dark modes live</p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Light Mode Colors */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base flex items-center gap-2">
          <Palette className="w-5 h-5 text-amber-500" /> Light Mode Color Palette
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          {Object.keys(theme.light).map((key) => (
            <div key={key} className="space-y-1">
              <label className="block font-semibold text-textSecondary capitalize">{key}</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={theme.light[key]}
                  onChange={(e) => handleColorChange('light', key, e.target.value)}
                  className="w-9 h-9 rounded-lg border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={theme.light[key]}
                  onChange={(e) => handleColorChange('light', key, e.target.value)}
                  className="flex-1 bg-bg border border-border rounded-xl p-2 text-text text-xs uppercase"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dark Mode Colors */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" /> Dark Mode Color Palette
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          {Object.keys(theme.dark).map((key) => (
            <div key={key} className="space-y-1">
              <label className="block font-semibold text-textSecondary capitalize">{key}</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={theme.dark[key]}
                  onChange={(e) => handleColorChange('dark', key, e.target.value)}
                  className="w-9 h-9 rounded-lg border border-border cursor-pointer"
                />
                <input
                  type="text"
                  value={theme.dark[key]}
                  onChange={(e) => handleColorChange('dark', key, e.target.value)}
                  className="flex-1 bg-bg border border-border rounded-xl p-2 text-text text-xs uppercase"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center space-x-2 shadow-lg shadow-primary/20"
      >
        <Save className="w-4 h-4" />
        <span>Save & Apply Theme Colors Live</span>
      </button>
    </div>
  );
}
