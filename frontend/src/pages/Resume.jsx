import React, { useEffect, useState, useContext } from 'react';
import { Briefcase, GraduationCap, Download, Calendar } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Resume() {
  const { language, t, siteSettings } = useContext(LanguageContext);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/resume' }).catch(() => {});
    API.get('/meta/resume/public').then((res) => {
      setExperiences(res.data.experiences || []);
      setEducation(res.data.education || []);
    }).catch(() => {});
  }, []);

  const handleDownloadCv = () => {
    if (siteSettings && siteSettings.cv_files) {
      const cv = siteSettings.cv_files;
      const target = language === 'tr' ? (cv.cvTrUrl || cv.cvEnUrl) : (cv.cvEnUrl || cv.cvTrUrl);
      if (target) {
        window.open(target, '_blank');
        return;
      }
    }
    alert(language === 'tr' ? 'CV henüz yüklenmedi.' : 'CV PDF will be uploaded shortly by admin.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-primary uppercase tracking-wider">
            {language === 'tr' ? 'Kariyer & Eğitim' : 'Career & Education'}
          </span>
          <h1 className="text-3xl font-extrabold text-text mt-1">
            {language === 'tr' ? 'Özgeçmiş / CV' : 'Resume / CV'}
          </h1>
        </div>

        <button
          onClick={handleDownloadCv}
          className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 shadow-md shadow-primary/20 self-start"
        >
          <Download className="w-4 h-4" />
          <span>{language === 'tr' ? 'Özgeçmiş İndir (PDF)' : 'Download Resume (PDF)'}</span>
        </button>
      </div>

      {/* Experience Section */}
      <div className="space-y-6">
        <div className="flex items-center space-x-2 text-primary">
          <Briefcase className="w-5 h-5" />
          <h2 className="text-xl font-bold text-text">Work Experience</h2>
        </div>

        <div className="space-y-4">
          {experiences.length === 0 ? (
            <div className="p-6 rounded-2xl bg-card border border-border text-xs text-textSecondary">
              No work experience entries added yet.
            </div>
          ) : (
            experiences.map((exp) => (
              <div key={exp.id} className="p-6 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="font-bold text-text text-base">{t(exp, 'jobTitleEn', 'jobTitleTr')}</h3>
                  <span className="text-xs font-semibold text-primary flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-textSecondary">{exp.company}</h4>
                <p className="text-xs text-textSecondary leading-relaxed pt-1">
                  {t(exp, 'descriptionEn', 'descriptionTr')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Education Section */}
      <div className="space-y-6">
        <div className="flex items-center space-x-2 text-accent">
          <GraduationCap className="w-5 h-5" />
          <h2 className="text-xl font-bold text-text">Education</h2>
        </div>

        <div className="space-y-4">
          {education.length === 0 ? (
            <div className="p-6 rounded-2xl bg-card border border-border text-xs text-textSecondary">
              No education entries added yet.
            </div>
          ) : (
            education.map((edu) => (
              <div key={edu.id} className="p-6 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="font-bold text-text text-base">{t(edu, 'degreeEn', 'degreeTr')}</h3>
                  <span className="text-xs font-semibold text-accent flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {edu.startDate} - {edu.endDate || 'Present'}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-textSecondary">{edu.institution}</h4>
                <p className="text-xs text-textSecondary leading-relaxed pt-1">
                  {t(edu, 'descriptionEn', 'descriptionTr')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
