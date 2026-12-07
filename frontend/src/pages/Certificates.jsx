import React, { useEffect, useState, useContext } from 'react';
import { Award, ExternalLink, Download } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Certificates() {
  const { language, t } = useContext(LanguageContext);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/certificates' }).catch(() => {});
    API.get('/meta/certificates/public').then((res) => setCertificates(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, 'الشهادات والدورات التدريبية', 'Certificates & Courses', 'Sertifikalar & Eğitimler')}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary">
          {pickLang(
            language,
            'الاعتمادات الأكاديمية والدورات التخصصية في هندسة البرمجيات وتطوير الويب.',
            'Verified certifications and completed technical training milestones.',
            'Yazılım mühendisliği ve web geliştirme alanında tamamlanan sertifika ve eğitimler.'
          )}
        </p>
      </header>

      {certificates.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-border p-12 text-center space-y-2">
          <Award className="w-10 h-10 text-primary mx-auto opacity-70" />
          <p className="text-sm font-bold text-text">
            {pickLang(
              language,
              'سيتم تحديث قائمة الشهادات قريباً.',
              'Certificates list is being updated.',
              'Sertifika listesi yakında güncellenecektir.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="p-6 rounded-2xl bg-surface border border-border space-y-4 shadow-sm hover:border-primary/50 transition-all"
            >
              {cert.imageUrl ? (
                <img
                  src={cert.imageUrl}
                  alt={t(cert, 'titleEn', 'titleTr')}
                  className="w-full h-44 object-cover rounded-xl border border-border"
                />
              ) : (
                <div className="w-full h-44 rounded-xl bg-card border border-border flex items-center justify-center text-primary">
                  <Award className="w-12 h-12 opacity-60" />
                </div>
              )}

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-primary">{cert.organization}</span>
                <h3 className="font-bold text-text text-base">{t(cert, 'titleEn', 'titleTr')}</h3>
                <span className="text-xs text-textSecondary block">{cert.issueDate}</span>
              </div>

              {(cert.verifyUrl || cert.pdfUrl) && (
                <div className="flex items-center gap-4 pt-2 border-t border-border">
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <span>{pickLang(language, 'رابط التحقق', 'Verify', 'Doğrula')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {cert.pdfUrl && (
                    <a
                      href={cert.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-textSecondary hover:text-text flex items-center gap-1"
                    >
                      <span>PDF</span>
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
