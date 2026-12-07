import React, { useState, useEffect, useContext } from 'react';
import { Save, CheckCircle, Eye, EyeOff, MoveUp, MoveDown } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import API from '../../services/api';

export default function ContentEditor() {
  const { siteSettings, setSiteSettings } = useContext(LanguageContext);

  const [hero, setHero] = useState({
    name: 'Sayif',
    titleEn: 'Full-Stack Developer & Video Editor',
    titleTr: 'Full-Stack Geliştirici & Video Editörü',
    bioEn: '',
    bioTr: '',
    profileImage: '',
    programmingStartYear: '2025',
  });

  const [about, setAbout] = useState({
    titleEn: '',
    titleTr: '',
    subtitleEn: '',
    subtitleTr: '',
    bioEn: '',
    bioTr: '',
  });

  const [sections, setSections] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/content/settings').then((res) => {
      const data = res.data;
      if (data.hero_content) setHero((prev) => ({ ...prev, ...data.hero_content }));
      if (data.about_content) setAbout((prev) => ({ ...prev, ...data.about_content }));
      if (data.section_config) setSections(data.section_config);
    }).catch(() => {});
  }, []);

  const handleSaveHero = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/hero_content', { value: hero });
      setMsg('Hero content updated successfully!');
    } catch (e) {
      alert('Error updating hero content.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAbout = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/about_content', { value: about });
      setMsg('About content updated successfully!');
    } catch (e) {
      alert('Error updating about content.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSections = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/section_config', { value: sections });
      setMsg('Section order and visibility saved!');
    } catch (e) {
      alert('Error updating section config.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSectionVisibility = (index) => {
    const updated = [...sections];
    updated[index].isVisible = !updated[index].isVisible;
    setSections(updated);
  };

  const moveSection = (index, direction) => {
    const updated = [...sections];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= updated.length) return;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    
    // Update order numbers
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Global Content & Text Editor</h1>
        <p className="text-xs text-textSecondary">Edit all texts, bio details, section order and visibility without changing code</p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Hero Content Form */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Hero Section Texts</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-textSecondary mb-1">Name</label>
            <input
              type="text"
              value={hero.name}
              onChange={(e) => setHero({ ...hero, name: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">Programming Start Year</label>
            <input
              type="text"
              value={hero.programmingStartYear}
              onChange={(e) => setHero({ ...hero, programmingStartYear: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">Title (English)</label>
            <input
              type="text"
              value={hero.titleEn}
              onChange={(e) => setHero({ ...hero, titleEn: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">Title (Turkish)</label>
            <input
              type="text"
              value={hero.titleTr}
              onChange={(e) => setHero({ ...hero, titleTr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">Bio (English)</label>
            <textarea
              rows={3}
              value={hero.bioEn}
              onChange={(e) => setHero({ ...hero, bioEn: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">Bio (Turkish)</label>
            <textarea
              rows={3}
              value={hero.bioTr}
              onChange={(e) => setHero({ ...hero, bioTr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
        </div>

        <button
          onClick={handleSaveHero}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Hero Content</span>
        </button>
      </div>

      {/* About Section Form */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">About Section Texts</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-textSecondary mb-1">Title (English)</label>
            <input
              type="text"
              value={about.titleEn}
              onChange={(e) => setAbout({ ...about, titleEn: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
          <div>
            <label className="block font-semibold text-textSecondary mb-1">Title (Turkish)</label>
            <input
              type="text"
              value={about.titleTr}
              onChange={(e) => setAbout({ ...about, titleTr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">Biography (English)</label>
            <textarea
              rows={4}
              value={about.bioEn}
              onChange={(e) => setAbout({ ...about, bioEn: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">Biography (Turkish)</label>
            <textarea
              rows={4}
              value={about.bioTr}
              onChange={(e) => setAbout({ ...about, bioTr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
        </div>

        <button
          onClick={handleSaveAbout}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save About Content</span>
        </button>
      </div>

      {/* Section Order & Visibility Controls */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Homepage & Navbar Section Manager</h3>
        <p className="text-xs text-textSecondary">Show/Hide or Reorder website sections</p>

        <div className="space-y-2 text-xs">
          {sections.map((sec, idx) => (
            <div key={sec.id} className="p-3.5 rounded-xl bg-bg border border-border flex items-center justify-between">
              <span className="font-bold text-text">{sec.nameEn} ({sec.nameTr})</span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-surface border border-border text-textSecondary hover:text-text disabled:opacity-40"
                >
                  <MoveUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1.5 rounded-lg bg-surface border border-border text-textSecondary hover:text-text disabled:opacity-40"
                >
                  <MoveDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => toggleSectionVisibility(idx)}
                  className={`p-1.5 rounded-lg border flex items-center space-x-1 ${
                    sec.isVisible ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-red-500/10 text-red-500 border-red-500/30'
                  }`}
                >
                  {sec.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.isVisible ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveSections}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Section Configuration</span>
        </button>
      </div>

    </div>
  );
}
