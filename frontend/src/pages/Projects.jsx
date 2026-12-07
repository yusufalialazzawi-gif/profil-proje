import React, { useEffect, useState, useContext } from 'react';
import ProjectCard from '../components/ProjectCard';
import { Search } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang, translateCategoryChip } from '../utils/i18n';

export default function Projects() {
  const { language } = useContext(LanguageContext);
  const [projects, setProjects] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/projects' }).catch(() => {});
  }, []);

  useEffect(() => {
    let url = `/projects/public?category=${category}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    API.get(url).then((res) => setProjects(res.data)).catch(() => {});
  }, [category, search]);

  const categories = ['All', 'Web', 'Full-Stack', 'Video', 'Presentation', 'Other'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, 'معرض المشاريع والأعمال', 'Projects Portfolio', 'Tüm Projeler')}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary max-w-2xl">
          {pickLang(
            language,
            'تطبيقات ويب متكاملة، مشاريع موشن جرافيك، وعروض تقديمية مصممة بعناية.',
            'Full-stack web applications, visual showcases, and presentation systems.',
            'Özenle geliştirilmiş full-stack web uygulamaları, video vitrinleri ve sunum projeleri.'
          )}
        </p>
      </header>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                category === cat
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-card text-textSecondary hover:text-text'
              }`}
            >
              {translateCategoryChip(cat, language)}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-textSecondary absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder={pickLang(language, 'ابحث في المشاريع...', 'Search projects...', 'Projelerde ara...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg border border-border rounded-xl ps-10 pe-3 py-2 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-surface border border-border text-textSecondary text-sm">
          {pickLang(
            language,
            'لا توجد مشاريع مطابقة للفلتر المحدد.',
            'No projects found matching the selected filter.',
            'Seçilen filtreye uygun proje bulunamadı.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
