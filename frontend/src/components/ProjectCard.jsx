import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import { pickLang, translateCategoryChip } from '../utils/i18n';

export default function ProjectCard({ project }) {
  const { language, t } = useContext(LanguageContext);

  let technologies = [];
  try {
    technologies =
      typeof project.technologies === 'string'
        ? JSON.parse(project.technologies)
        : project.technologies;
  } catch {}

  const title = t(project, 'titleEn', 'titleTr', '', 'titleAr');

  return (
    <div className="group rounded-2xl bg-surface border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-0.5 flex flex-col h-full">
      {/* Image Thumbnail */}
      <Link to={`/projects/${project.id}`} className="relative h-48 sm:h-52 overflow-hidden bg-card block">
        <img
          src={
            project.featuredImage ||
            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'
          }
          alt={title}
          width={600}
          height={380}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-primary/90 text-white text-[11px] font-bold shadow-md backdrop-blur-sm">
          {translateCategoryChip(project.category, language)}
        </div>
      </Link>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-textSecondary line-clamp-2 leading-relaxed">
            {t(project, 'descriptionEn', 'descriptionTr', '', 'descriptionAr')}
          </p>
        </div>

        {/* Tech Stack Badges */}
        {Array.isArray(technologies) && technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {technologies.slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-lg bg-card border border-border text-[11px] font-semibold text-textSecondary"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
          <Link
            to={`/projects/${project.id}`}
            className="font-bold text-primary hover:underline inline-flex items-center gap-1.5"
          >
            <span>{pickLang(language, 'تفاصيل المشروع', 'View Details', 'Proje Detayı')}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>

          <div className="flex items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-card text-textSecondary hover:text-text border border-border transition-colors"
                title="GitHub"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target={project.liveUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noreferrer"
                className="p-2 rounded-xl bg-primary text-white hover:opacity-90 shadow-sm transition-opacity"
                title={pickLang(language, 'معاينة حية', 'Live Preview', 'Canlı Önizleme')}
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
