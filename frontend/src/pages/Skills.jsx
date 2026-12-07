import React, { useEffect, useState, useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Skills() {
  const { language } = useContext(LanguageContext);
  const [skills, setSkills] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    API.post('/analytics/track', { path: '/skills' }).catch(() => {});
    API.get('/meta/skills/public').then((res) => setSkills(res.data)).catch(() => {});
  }, []);

  const categories = ['All', 'Frontend', 'Backend', 'Database', 'Tools', 'Video Editing', 'Other'];

  const filtered = activeCategory === 'All'
    ? skills
    : skills.filter((s) => s.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Yetenek Haritası' : 'Skillset Breakdown'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Teknik Beceriler & Uzmanlıklar' : 'Technical Skills & Capabilities'}
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-md'
                : 'bg-surface border border-border text-textSecondary hover:text-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((skill) => (
          <div key={skill.id} className="p-5 rounded-2xl bg-card border border-border space-y-3 shadow-sm">
            <div className="flex justify-between items-center text-sm font-bold text-text">
              <span>{skill.name}</span>
              <span className="text-primary">{skill.proficiency}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary via-accent to-secondary rounded-full transition-all duration-1000"
                style={{ width: `${skill.proficiency}%` }}
              />
            </div>
            <span className="inline-block text-[10px] font-semibold text-textSecondary uppercase tracking-wider pt-1">
              Category: {skill.category}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
