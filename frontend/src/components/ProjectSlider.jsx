import React, { useContext } from 'react';
import ProjectCard from './ProjectCard';
import { LanguageContext } from '../contexts/LanguageContext';

/**
 * ProjectSlider — Clean RTL/LTR-safe responsive grid & horizontal snap showcase.
 * Avoids off-screen translateX bugs in RTL when total items <= 3 while supporting smooth snap scrolling for larger sets.
 */
export default function ProjectSlider({ projects = [] }) {
  const { language } = useContext(LanguageContext);

  if (!Array.isArray(projects) || projects.length === 0) return null;

  if (projects.length <= 3) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <ProjectCard key={proj.id} project={proj} />
        ))}
      </div>
    );
  }

  return (
    <div
      key={language}
      className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
    >
      {projects.map((proj) => (
        <div
          key={proj.id}
          className="snap-start shrink-0 w-[88%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
        >
          <ProjectCard project={proj} />
        </div>
      ))}
    </div>
  );
}
