import React, { useContext, useEffect, useState } from 'react';
import { Download, Sparkles, Code, Video, Award, Target, CheckCircle2 } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function About() {
  const { language, siteSettings } = useContext(LanguageContext);
  const [cvFiles, setCvFiles] = useState(null);

  let about = {
    titleEn: 'About Sayif',
    titleTr: 'Sayif Hakkımda',
    subtitleEn: 'Full-Stack Developer & Video Editor',
    subtitleTr: 'Full-Stack Geliştirici & Video Editörü',
    bioEn: 'I started learning software development in 2025 with a clear mission: to master full-stack web architectures while building modern, responsive applications. Alongside programming, I craft clean video edits without background music for educational, corporate, and social media content, as well as creative presentation slides for academic and business topics.',
    bioTr: '2025 yılında yazılım öğrenmeye net bir görevle başladım: Modern ve duyarlı uygulamalar inşa ederken full-stack web mimarilerinde uzmanlaşmak. Yazılımın yanı sıra, eğitici, kurumsal ve sosyal medya içerikleri için müziksiz net video kurguları ve akademik/ticari konular için yaratıcı sunum slaytları hazırlıyorum.',
    approachEn: 'Modular, maintainable code paired with clean visual storytelling.',
    approachTr: 'Modüler, sürdürülebilir kod ile net görsel anlatımın birleşimi.',
    goalsEn: 'To constantly expand software capabilities and build intuitive products that bring real value to clients.',
    goalsTr: 'Yazılım yeteneklerini sürekli genişletmek ve danışanlara gerçek değer sunan sezgisel ürünler inşa etmek.',
  };

  if (siteSettings && siteSettings.about_content) {
    try {
      about = { ...about, ...siteSettings.about_content };
    } catch (e) {}
  }

  useEffect(() => {
    API.post('/analytics/track', { path: '/about' }).catch(() => {});
    if (siteSettings && siteSettings.cv_files) {
      try { setCvFiles(siteSettings.cv_files); } catch (e) {}
    }
  }, [siteSettings]);

  const handleDownloadCv = () => {
    if (cvFiles) {
      const targetUrl = language === 'tr' ? (cvFiles.cvTrUrl || cvFiles.cvEnUrl) : (cvFiles.cvEnUrl || cvFiles.cvTrUrl);
      if (targetUrl) {
        window.open(targetUrl, '_blank');
        return;
      }
    }
    alert(language === 'tr' ? 'CV dosyası yakında yüklenecektir.' : 'CV PDF will be uploaded shortly by admin.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Page Title */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Hikayem & Misyonum' : 'My Story & Mission'}
        </span>
        <h1 className="text-4xl font-extrabold text-text">{about.titleEn}</h1>
        <p className="text-base text-textSecondary">{about.subtitleEn}</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-xl">
            <img
              src="/profile.jpg"
              alt="Sayif"
              className="w-full h-80 sm:h-96 object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 glass p-3 rounded-xl border border-white/20 text-center">
              <span className="block text-xs font-bold text-text">Sayif</span>
              <span className="text-[10px] text-primary font-semibold">Programming Since 2025</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 space-y-6">
          <h2 className="text-2xl font-bold text-text">
            {language === 'tr' ? 'Sayif Kimdir?' : 'Who is Sayif?'}
          </h2>
          <p className="text-sm text-textSecondary leading-relaxed">
            {language === 'tr' ? about.bioTr : about.bioEn}
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-surface border border-border">
              <Code className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-text">{language === 'tr' ? 'Full-Stack Geliştirme' : 'Full-Stack Development'}</h4>
                <p className="text-[11px] text-textSecondary">{language === 'tr' ? 'React.js, Node.js, Express ve Veritabanı mimarisi.' : 'React.js, Node.js, Express & production databases.'}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-surface border border-border">
              <Video className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-text">{language === 'tr' ? 'Müziksiz Video Kurgu' : 'Video Editing Without Music'}</h4>
                <p className="text-[11px] text-textSecondary">{language === 'tr' ? 'Dikkat dağıtıcı sesler olmadan temiz ve net video montajı.' : 'Clean pacing, noise removal, and clear voice focus.'}</p>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleDownloadCv}
              className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center space-x-2 shadow-md shadow-primary/20"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'tr' ? 'Özgeçmiş / CV İndir (PDF)' : 'Download Resume / CV (PDF)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
