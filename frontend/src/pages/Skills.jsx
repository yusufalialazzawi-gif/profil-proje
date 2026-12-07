import React, { useEffect, useState, useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang, translateCategoryChip, translateSkillName } from '../utils/i18n';

export default function Skills() {
  const { language } = useContext(LanguageContext);
  const [skills, setSkills] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    API.post('/analytics/track', { path: '/skills' }).catch(() => {});
    API.get('/meta/skills/public').then((res) => setSkills(res.data)).catch(() => {});
  }, []);

  const categories = ['All', 'Frontend', 'Backend', 'Database', 'Video Editing', 'Tools'];

  const filtered =
    activeCategory === 'All' ? skills : skills.filter((s) => s.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(
            language,
            'المهارات التقنية والخبرات',
            'Technical Skills & Stack',
            'Teknik Beceriler & Uzmanlıklar'
          )}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary max-w-2xl">
          {pickLang(
            language,
            'الأدوات واللغات البرمجية وبرامج الإنتاج المرئي التي أستخدمها يومياً.',
            'Languages, frameworks, databases, and creative production tools I work with.',
            'Günlük projelerimde kullandığım programlama dilleri, kütüphaneler ve kurgu araçları.'
          )}
        </p>
      </header>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-border text-textSecondary hover:text-text'
            }`}
          >
            {translateCategoryChip(cat, language)}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((skill) => (
          <div
            key={skill.id}
            className="p-5 rounded-2xl bg-surface border border-border space-y-3 shadow-sm hover:border-primary/40 transition-colors"
          >
            <div className="flex justify-between items-center text-sm font-bold text-text gap-2">
              <span>{translateSkillName(skill.name, language)}</span>
              <span className="text-primary tabular-nums">{skill.proficiency}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-700"
                style={{ width: `${skill.proficiency}%` }}
              />
            </div>
            <span className="inline-block text-[11px] font-semibold text-textSecondary">
              {translateCategoryChip(skill.category, language)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
