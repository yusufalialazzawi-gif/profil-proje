import React, { useEffect, useState, useContext } from 'react';
import { Award, ExternalLink, Download } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Certificates() {
  const { language, t } = useContext(LanguageContext);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/certificates' }).catch(() => {});
    API.get('/meta/certificates/public').then((res) => setCertificates(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Başarılar & Sertifikalar' : 'Achievements & Certificates'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Sertifika Vitrini' : 'Certificates & Courses'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <div key={cert.id} className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm hover:border-primary/50 transition-all">
            {cert.imageUrl ? (
              <img
                src={cert.imageUrl}
                alt={t(cert, 'titleEn', 'titleTr')}
                className="w-full h-44 object-cover rounded-xl border border-border"
              />
            ) : (
              <div className="w-full h-44 rounded-xl bg-surface border border-border flex items-center justify-center text-primary">
                <Award className="w-12 h-12 opacity-50" />
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{cert.organization}</span>
              <h3 className="font-bold text-text text-base">{t(cert, 'titleEn', 'titleTr')}</h3>
              <span className="text-xs text-textSecondary block">Issued: {cert.issueDate}</span>
            </div>

            {(cert.verifyUrl || cert.pdfUrl) && (
              <div className="flex items-center space-x-3 pt-2 border-t border-border">
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-primary hover:underline flex items-center space-x-1"
                  >
                    <span>Verify Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {cert.pdfUrl && (
                  <a
                    href={cert.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-textSecondary hover:text-text flex items-center space-x-1"
                  >
                    <span>Download PDF</span>
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
