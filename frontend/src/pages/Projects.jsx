import React, { useEffect, useState, useContext } from 'react';
import ProjectCard from '../components/ProjectCard';
import { Search } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Projects() {
  const { language } = useContext(LanguageContext);
  const [projects, setProjects] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/projects' }).catch(() => {});
    fetchProjects();
  }, [category, search]);

  const fetchProjects = () => {
    let url = `/projects/public?category=${category}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    API.get(url).then((res) => setProjects(res.data)).catch(() => {});
  };

  const categories = ['All', 'Web', 'Full-Stack', 'Video', 'Presentation', 'Other'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Portföy Vitrini' : 'Portfolio Showcase'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Tüm Projeler' : 'All Projects'}
        </h1>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border">
        
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                category === cat
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-bg text-textSecondary hover:text-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <div className="text-center py-16 text-textSecondary text-xs">
          No projects found matching the selected filter.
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
