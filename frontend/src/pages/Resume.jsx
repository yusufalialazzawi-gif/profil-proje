import React, { useEffect, useState, useContext } from 'react';
import { Briefcase, GraduationCap, Download, Calendar } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Resume() {
  const { language, t, siteSettings } = useContext(LanguageContext);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/resume' }).catch(() => {});
    API.get('/meta/resume/public')
      .then((res) => {
        setExperiences(res.data.experiences || []);
        setEducation(res.data.education || []);
      })
      .catch(() => {});
  }, []);

  const handleDownloadCv = () => {
    if (siteSettings && siteSettings.cv_files) {
      const cv = siteSettings.cv_files;
      const target =
        language === 'tr' ? cv.cvTrUrl || cv.cvEnUrl : cv.cvEnUrl || cv.cvTrUrl;
      if (target) {
        window.open(target, '_blank');
        return;
      }
    }
    alert(
      pickLang(
        language,
        'سيتم رفع ملف السيرة الذاتية (PDF) قريباً.',
        'CV PDF will be uploaded shortly.',
        'CV henüz yüklenmedi.'
      )
    );
  };

  const displayName = pickLang(language, 'سيف', 'Sayif', 'Sayif');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Header with Mini Portrait */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-border pb-7">
        <div className="flex items-center gap-4">
          <img
            src="/profile-avatar.webp"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/profile.jpg';
            }}
            alt={displayName}
            className="w-16 h-16 rounded-2xl object-cover object-top border border-border shadow-md"
          />
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
              {pickLang(language, 'السيرة الذاتية', 'Resume & CV', 'Özgeçmiş / CV')}
            </h1>
            <p className="text-xs sm:text-sm text-textSecondary">
              {pickLang(
                language,
                'الخبرات العملية والمسار التعليمي والتقني.',
                'Professional experience, software projects, and academic background.',
                'İş deneyimleri, yazılım projeleri ve eğitim geçmişi.'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadCv}
          className="self-start sm:self-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold hover:opacity-95 transition-opacity flex items-center gap-2 shadow-md shadow-primary/20"
        >
          <Download className="w-4 h-4" />
          <span>
            {pickLang(language, 'تحميل السيرة (PDF)', 'Download CV (PDF)', 'CV İndir (PDF)')}
          </span>
        </button>
      </header>

      {/* Experience Section */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5 text-primary">
          <Briefcase className="w-5 h-5" />
          <h2 className="text-xl font-bold text-text">
            {pickLang(language, 'الخبرة العملية', 'Work Experience', 'İş Deneyimi')}
          </h2>
        </div>

        <div className="space-y-4">
          {experiences.length === 0 ? (
            <div className="p-6 rounded-2xl bg-surface border border-border space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h3 className="font-bold text-text text-base">
                  {pickLang(
                    language,
                    'مطور ويب متكامل ومونتير موشن جرافيك مستقل',
                    'Freelance Full-Stack Developer & Motion Video Editor',
                    'Serbest Full-Stack Geliştirici & Video Editörü'
                  )}
                </h3>
                <span className="text-xs font-semibold text-primary flex items-center gap-1 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" /> 2025 –{' '}
                  {pickLang(language, 'حتى الآن', 'Present', 'Günümüz')}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  'تطوير مواقع وتطبيقات ويب باستخدام React وNode.js، وإنتاج فيديوهات وموشن جرافيك احترافية بدقة 60fps بدون موسيقى.',
                  'Building responsive React & Node.js web platforms and producing 60fps music-free motion graphics & technical explainers.',
                  'React ve Node.js ile modern web platformları geliştirme ve 60fps müziksiz profesyonel hareketli grafik / video kurguları üretme.'
                )}
              </p>
            </div>
          ) : (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className="p-6 rounded-2xl bg-surface border border-border space-y-2 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="font-bold text-text text-base">
                    {t(exp, 'jobTitleEn', 'jobTitleTr', '', 'jobTitleAr')}
                  </h3>
                  <span className="text-xs font-semibold text-primary flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" /> {exp.startDate} –{' '}
                    {exp.isCurrent
                      ? pickLang(language, 'حتى الآن', 'Present', 'Günümüz')
                      : exp.endDate}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-textSecondary">{exp.company}</h4>
                <p className="text-xs sm:text-sm text-textSecondary leading-relaxed pt-1">
                  {t(exp, 'descriptionEn', 'descriptionTr', '', 'descriptionAr')}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Education Section */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5 text-accent">
          <GraduationCap className="w-5 h-5" />
          <h2 className="text-xl font-bold text-text">
            {pickLang(language, 'التعليم والتأهيل', 'Education', 'Eğitim')}
          </h2>
        </div>

        <div className="space-y-4">
          {education.length === 0 ? (
            <div className="p-6 rounded-2xl bg-surface border border-border space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h3 className="font-bold text-text text-base">
                  {pickLang(
                    language,
                    'هندسة البرمجيات وتطوير الويب الحديث',
                    'Computer Engineering & Software Development',
                    'Bilgisayar Mühendisliği & Yazılım Geliştirme'
                  )}
                </h3>
                <span className="text-xs font-semibold text-accent flex items-center gap-1 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" /> 2025 –{' '}
                  {pickLang(language, 'مستمر', 'Ongoing', 'Devam Ediyor')}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  'تركيز عملي على هياكل البيانات والخوارزميات، هندسة تطبيقات الويب المتكاملة، وتقنيات الإنتاج المرئي.',
                  'Focused study on data structures, algorithms, full-stack web architecture, and digital media systems.',
                  'Veri yapıları, algoritmalar, full-stack web mimarisi ve dijital medya sistemleri üzerine yoğunlaşmış eğitim.'
                )}
              </p>
            </div>
          ) : (
            education.map((edu) => (
              <div
                key={edu.id}
                className="p-6 rounded-2xl bg-surface border border-border space-y-2 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="font-bold text-text text-base">
                    {t(edu, 'degreeEn', 'degreeTr', '', 'degreeAr')}
                  </h3>
                  <span className="text-xs font-semibold text-accent flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" /> {edu.startDate} –{' '}
                    {edu.endDate || pickLang(language, 'مستمر', 'Present', 'Günümüz')}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-textSecondary">{edu.institution}</h4>
                <p className="text-xs sm:text-sm text-textSecondary leading-relaxed pt-1">
                  {t(edu, 'descriptionEn', 'descriptionTr', '', 'descriptionAr')}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
