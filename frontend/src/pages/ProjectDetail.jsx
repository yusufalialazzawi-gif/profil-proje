import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalLink, Github, ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang, translateCategoryChip } from '../utils/i18n';

export default function ProjectDetail() {
  const { id } = useParams();
  const { language, t } = useContext(LanguageContext);

  const [project, setProject] = useState(null);
  const [similarProjects, setSimilarProjects] = useState([]);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: `/projects/${id}` }).catch(() => {});
    API.get(`/projects/public/${id}`)
      .then((res) => {
        setProject(res.data.project);
        setSimilarProjects(res.data.similarProjects || []);
        if (res.data.project) {
          setActiveImage(res.data.project.featuredImage);
        }
      })
      .catch(() => {});
  }, [id]);

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-textSecondary text-sm">
        {pickLang(language, 'جاري تحميل تفاصيل المشروع...', 'Loading project details...', 'Proje detayları yükleniyor...')}
      </div>
    );
  }

  let technologies = [];
  try {
    technologies =
      typeof project.technologies === 'string'
        ? JSON.parse(project.technologies)
        : project.technologies;
  } catch {}

  let features = [];
  try {
    features =
      typeof project.features === 'string' ? JSON.parse(project.features) : project.features;
  } catch {}

  let additionalImages = [];
  try {
    additionalImages =
      typeof project.additionalImages === 'string'
        ? JSON.parse(project.additionalImages)
        : project.additionalImages;
  } catch {}

  const title = t(project, 'titleEn', 'titleTr', '', 'titleAr');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-primary hover:underline"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        <span>{pickLang(language, 'العودة للمشاريع', 'Back to Projects', 'Projelere Dön')}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-border bg-surface h-80 sm:h-96">
            <img
              src={activeImage || project.featuredImage}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          {additionalImages.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              <img
                src={project.featuredImage}
                alt="thumb"
                onClick={() => setActiveImage(project.featuredImage)}
                className={`w-20 h-16 object-cover rounded-xl border cursor-pointer ${
                  activeImage === project.featuredImage
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border'
                }`}
              />
              {additionalImages.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`thumb-${i}`}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-16 object-cover rounded-xl border cursor-pointer ${
                    activeImage === img
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-border'
                  }`}
                />
              ))}
            </div>
          )}

          {project.videoUrl && (
            <div className="pt-4 space-y-2">
              <h4 className="text-sm font-bold text-text">
                {pickLang(language, 'فيديو استعراض المشروع', 'Project Video Demo', 'Proje Tanıtım Videosu')}
              </h4>
              <div className="rounded-2xl overflow-hidden border border-border bg-black">
                <video src={project.videoUrl} controls preload="metadata" className="w-full max-h-80" />
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
              {translateCategoryChip(project.category, language)}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text leading-tight">{title}</h1>
            <p className="text-xs text-textSecondary flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(project.createdAt).toLocaleDateString()}</span>
            </p>
          </div>

          <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
            {t(project, 'descriptionEn', 'descriptionTr', '', 'descriptionAr')}
          </p>

          {features.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-text">
                {pickLang(language, 'أبرز المميزات', 'Key Features', 'Öne Çıkan Özellikler')}
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-textSecondary">
                {features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {technologies.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-text">
                {pickLang(language, 'التقنيات المستخدمة', 'Technologies Used', 'Kullanılan Teknolojiler')}
              </h4>
              <div className="flex flex-wrap gap-2">
                {technologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-xl bg-surface border border-border text-xs font-semibold text-text"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target={project.liveUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noreferrer"
                className="px-6 py-3 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold hover:opacity-95 transition-opacity shadow-md flex items-center gap-2"
              >
                <span>{pickLang(language, 'معاينة المشروع', 'Live Demo', 'Canlı Önizleme')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl bg-surface border border-border text-text text-xs sm:text-sm font-bold hover:bg-card transition-colors flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                <span>{pickLang(language, 'الكود المصدري', 'Source Code', 'Kaynak Kodu')}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {similarProjects.length > 0 && (
        <div className="pt-12 border-t border-border space-y-6">
          <h3 className="text-xl font-bold text-text">
            {pickLang(language, 'مشاريع مشابهة', 'Similar Projects', 'Benzer Projeler')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarProjects.map((sp) => (
              <ProjectCard key={sp.id} project={sp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
