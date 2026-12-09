import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Code, Video, Target, Compass, ArrowRight } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function About() {
  const { language, siteSettings } = useContext(LanguageContext);
  const [cvFiles, setCvFiles] = useState(null);

  const defaults = {
    titleAr: 'نبذة عن سيف',
    titleEn: 'About Sayif',
    titleTr: 'Sayif Hakkında',
    subtitleAr: 'هندسة برمجية نظيفة وسرد بصري متقن',
    subtitleEn: 'Clean Software Engineering & Sharp Visual Storytelling',
    subtitleTr: 'Temiz Yazılım Mühendisliği & Net Görsel Anlatım',
    bioAr:
      'بدأت رحلتي في تطوير البرمجيات عام 2025 بهدف واضح: بناء تطبيقات ومواقع إلكترونية متكاملة تجمع بين الأداء العالي، وهياكل البيانات السليمة، وتجربة المستخدم الراقية. وإلى جانب البرمجة، أقدّم أعمال مونتاج وموشن جرافيك احترافية بدقة 60fps خالية من الموسيقى تركز على نقاء الصوت وقوة الرسالة البصرية.',
    bioEn:
      'I started software development in 2025 with a clear goal: building reliable, high-speed full-stack web applications engineered with clean architecture and thoughtful UX. Alongside coding, I produce crisp 60fps motion graphics and video edits without distracting background music.',
    bioTr:
      '2025 yılında yazılım geliştirmeye net bir hedefle başladım: Temiz mimari ve özenli kullanıcı deneyimiyle hızlı, güvenilir full-stack web uygulamaları geliştirmek. Yazılımın yanında, dikkat dağıtıcı müzikler olmadan 60fps profesyonel video kurgu ve hareketli grafikler üretiyorum.',
    approachAr: 'كود منظم وقابل للصيانة يقترن بتصميم حديث وسرد بصري واضح.',
    approachEn: 'Modular, maintainable code paired with clean visual storytelling.',
    approachTr: 'Modüler, sürdürülebilir kod ile net görsel anlatımın birleşimi.',
    goalsAr: 'تطوير حلول رقمية عالية الجودة تضيف قيمة حقيقية ومستدامة لكل عميل ومشروع.',
    goalsEn: 'To deliver high-craft digital products and visual content that create lasting value.',
    goalsTr: 'Danışanlar ve projeler için kalıcı değer üreten yüksek kaliteli dijital ürünler sunmak.',
  };

  const about =
    siteSettings && siteSettings.about_content
      ? { ...defaults, ...siteSettings.about_content }
      : defaults;

  useEffect(() => {
    API.post('/analytics/track', { path: '/about' }).catch(() => {});
    if (siteSettings && siteSettings.cv_files) {
      setCvFiles(siteSettings.cv_files);
    }
  }, [siteSettings]);

  const handleDownloadCv = () => {
    if (cvFiles) {
      const targetUrl =
        language === 'tr' ? cvFiles.cvTrUrl || cvFiles.cvEnUrl : cvFiles.cvEnUrl || cvFiles.cvTrUrl;
      if (targetUrl) {
        window.open(targetUrl, '_blank');
        return;
      }
    }
    alert(
      pickLang(
        language,
        'سيتم رفع ملف السيرة الذاتية (PDF) قريباً.',
        'CV PDF will be uploaded shortly.',
        'CV dosyası yakında yüklenecektir.'
      )
    );
  };

  const displayName = pickLang(language, 'سيف', 'Sayif', 'Sayif');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Header */}
      <header className="border-b border-border pb-7 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, about.titleAr || defaults.titleAr, about.titleEn, about.titleTr)}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary max-w-2xl">
          {pickLang(
            language,
            about.subtitleAr || defaults.subtitleAr,
            about.subtitleEn,
            about.subtitleTr
          )}
        </p>
      </header>

      {/* Portrait + Biography Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Real Cropped Portrait */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[340px] rounded-3xl bg-surface p-3.5 border border-border shadow-xl space-y-3">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-card">
              <img
                src="/profile.webp"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/profile.jpg';
                }}
                alt={displayName}
                width={400}
                height={500}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="px-2 py-1 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-text">{displayName}</h2>
                <p className="text-xs text-primary font-semibold">
                  {pickLang(
                    language,
                    'تطوير ويب وموشن جرافيك منذ 2025',
                    'Software & Motion Craft Since 2025',
                    '2025’ten Beri Yazılım & Kurgu'
                  )}
                </p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Active" />
            </div>
          </div>
        </div>

        {/* Bio & Pillars */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-2xl font-extrabold text-text">
              {pickLang(language, 'من هو سيف؟', 'Who is Sayif?', 'Sayif Kimdir?')}
            </h2>
            <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
              {pickLang(language, about.bioAr || defaults.bioAr, about.bioEn, about.bioTr)}
            </p>
          </div>

          {/* Specialties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-surface border border-border space-y-2 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Code className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-text">
                {pickLang(language, 'تطوير Full-Stack', 'Full-Stack Engineering', 'Full-Stack Geliştirme')}
              </h3>
              <p className="text-xs text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  'بناء تطبيقات React.js وNode.js/Express مع قواعد بيانات علائقية وهياكل بيانات فعالة.',
                  'Modern React.js interfaces backed by Node.js/Express APIs and relational databases.',
                  'React.js, Node.js, Express ve sağlam veritabanı mimarisiyle uçtan uca uygulamalar.'
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-surface border border-border space-y-2 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-text">
                {pickLang(
                  language,
                  'مونتاج وموشن 60fps (بدون موسيقى)',
                  '60fps Motion & Video (No Music)',
                  '60fps Müziksiz Video & Hareketli Grafik'
                )}
              </h3>
              <p className="text-xs text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  'إنتاج مرئي سلس يركز على وضوح الصوت والإيقاع البصري دون أي موسيقى خلفية.',
                  'Clean pacing, kinetic typography, and crisp voice clarity without background music.',
                  'Dikkat dağıtıcı müzik olmadan net ses, kinetik tipografi ve akıcı görsel ritim.'
                )}
              </p>
            </div>
          </div>

          {/* Approach & Vision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-primary">
                <Compass className="w-4 h-4" />
                <span>{pickLang(language, 'منهجية العمل', 'My Approach', 'Çalışma Yaklaşımım')}</span>
              </div>
              <p className="text-xs text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  about.approachAr || defaults.approachAr,
                  about.approachEn,
                  about.approachTr
                )}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-card border border-border space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-accent">
                <Target className="w-4 h-4" />
                <span>{pickLang(language, 'الهدف والرؤية', 'Vision & Goal', 'Hedef & Vizyon')}</span>
              </div>
              <p className="text-xs text-textSecondary leading-relaxed">
                {pickLang(
                  language,
                  about.goalsAr || defaults.goalsAr,
                  about.goalsEn,
                  about.goalsTr
                )}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadCv}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm hover:opacity-95 transition-opacity flex items-center gap-2 shadow-md shadow-primary/20"
            >
              <Download className="w-4 h-4" />
              <span>
                {pickLang(
                  language,
                  'تحميل السيرة الذاتية (PDF)',
                  'Download Resume (PDF)',
                  'Özgeçmiş İndir (PDF)'
                )}
              </span>
            </button>

            <Link
              to="/videos"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-surface border border-border hover:border-primary text-xs sm:text-sm font-bold text-text flex items-center gap-2 transition-colors"
            >
              <span>
                {pickLang(language, 'تصفح الفيديوهات', 'Browse Videos', 'Videolara Göz At')}
              </span>
              <ArrowRight className="w-4 h-4 text-primary rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
