import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github, ArrowRight, Code } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function ProjectCard({ project }) {
  const { t } = useContext(LanguageContext);

  let technologies = [];
  try {
    technologies = typeof project.technologies === 'string' ? JSON.parse(project.technologies) : project.technologies;
  } catch (e) {}

  return (
    <div className="group rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col h-full">
      {/* Image Thumbnail */}
      <div className="relative h-48 sm:h-52 overflow-hidden bg-surface">
        <img
          src={project.featuredImage || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
          alt={t(project, 'titleEn', 'titleTr')}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-primary/90 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-md">
          {project.category}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
            {t(project, 'titleEn', 'titleTr')}
          </h3>
          <p className="text-xs text-textSecondary line-clamp-2 leading-relaxed">
            {t(project, 'descriptionEn', 'descriptionTr')}
          </p>
        </div>

        {/* Tech Stack Badges */}
        {technologies && technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {technologies.slice(0, 4).map((tech, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded-md bg-bg border border-border text-[10px] font-semibold text-textSecondary">
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
          <Link
            to={`/projects/${project.id}`}
            className="font-bold text-primary hover:underline flex items-center space-x-1"
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center space-x-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-bg text-textSecondary hover:text-text border border-border"
                title="GitHub Repository"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-primary text-white hover:opacity-90 shadow-sm"
                title="Live Demo"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
