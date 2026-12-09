import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code, Film, Calendar, Play } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import { pickLang } from '../utils/i18n';

export default function HeroSection() {
  const { language, siteSettings } = useContext(LanguageContext);

  const defaults = {
    name: 'Sayif',
    nameAr: 'سيف',
    titleAr: 'مطور مواقع Full-Stack ومصمم موشن جرافيك',
    titleEn: 'Full-Stack Developer & Motion Video Editor',
    titleTr: 'Full-Stack Geliştirici & Video Editörü',
    bioAr:
      'أبني تطبيقات ومواقع ويب متكاملة تجمع بين السرعة، نظافة الكود، وتجربة المستخدم الراقية، وأصنع أعمال مونتاج وموشن جرافيك احترافية بدقة 60fps بدون موسيقى وبسرد بصري واضح.',
    bioEn:
      'I build fast, scalable full-stack web applications with clean software architecture and craft high-impact 60fps motion graphics & video edits with crisp, music-free audio.',
    bioTr:
      'Temiz yazılım mimarisiyle hızlı ve ölçeklenebilir full-stack web uygulamaları geliştiriyor; müziksiz, net ses tasarımına sahip 60fps hareketli grafik ve video kurguları üretiyorum.',
    profileImage: '/profile.webp',
    programmingStartYear: '2025',
  };

  const hero =
    siteSettings && siteSettings.hero_content
      ? { ...defaults, ...siteSettings.hero_content }
      : defaults;

  const displayName = language === 'ar' ? hero.nameAr || 'سيف' : hero.name || 'Sayif';
  const displayBio = pickLang(language, hero.bioAr || defaults.bioAr, hero.bioEn, hero.bioTr);
  const portraitSrc =
    hero.profileImage && hero.profileImage !== '/profile.jpg'
      ? hero.profileImage
      : '/profile.webp';

  return (
    <section className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24 border-b border-border/60">
      {/* Subtle architectural background glow & grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.16), transparent 45%), radial-gradient(circle at 80% 30%, rgba(16,185,129,0.12), transparent 42%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Text & Actions Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6 text-center lg:text-start order-2 lg:order-1"
          >
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border shadow-sm text-xs font-semibold text-textSecondary">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span>
                {pickLang(
                  language,
                  'متاح للمشاريع والتعاون التقني',
                  'Available for New Projects',
                  'Yeni Projeler İçin Uygun'
                )}
              </span>
            </div>

            {/* Main Display Heading (Clean high-contrast typography, no gradient-text cliché) */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-text tracking-tight leading-[1.16]">
                {pickLang(
                  language,
                  `مرحباً، أنا ${displayName}`,
                  `Hi, I'm ${displayName}`,
                  `Merhaba, Ben ${displayName}`
                )}
              </h1>
              <p className="text-lg sm:text-2xl font-bold text-primary">
                {pickLang(
                  language,
                  hero.titleAr || defaults.titleAr,
                  hero.titleEn || defaults.titleEn,
                  hero.titleTr || defaults.titleTr
                )}
              </p>
            </div>

            {/* Core Craft Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm font-semibold text-text">
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-border shadow-sm">
                <Code className="w-4 h-4 text-primary" />
                {pickLang(
                  language,
                  'تطوير مواقع وتطبيقات Full-Stack',
                  'Full-Stack Web Engineering',
                  'Full-Stack Web Geliştirme'
                )}
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-border shadow-sm">
                <Film className="w-4 h-4 text-accent" />
                {pickLang(
                  language,
                  'موشن جرافيك ومونتاج 60fps (بدون موسيقى)',
                  '60fps Motion & Video (Music-Free)',
                  '60fps Müziksiz Video & Hareketli Grafik'
                )}
              </span>
            </div>

            {/* Biography */}
            <p className="text-sm sm:text-base text-textSecondary leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {displayBio}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to="/videos"
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-primary text-white font-bold text-sm hover:opacity-95 shadow-lg shadow-primary/25 transition-all flex items-center gap-2 group"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {pickLang(
                    language,
                    'مشاهدة معرض الفيديوهات',
                    'Watch Video Portfolio',
                    'Video Portföyünü İzle'
                  )}
                </span>
              </Link>

              <Link
                to="/projects"
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-surface border border-border hover:border-primary text-text font-bold text-sm transition-all shadow-sm flex items-center gap-2 group"
              >
                <span>
                  {pickLang(language, 'استكشف المشاريع', 'Explore Projects', 'Projeleri İncele')}
                </span>
                <ArrowRight className="w-4 h-4 text-primary rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>

              <Link
                to="/service-request"
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 text-textSecondary hover:text-text font-bold text-sm transition-all flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-accent" />
                <span>
                  {pickLang(language, 'اطلب خدمة', 'Request a Service', 'Hizmet Talebi')}
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Portrait Showcase Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="lg:col-span-5 flex justify-center order-1 lg:order-2"
          >
            <div className="relative w-full max-w-[320px] sm:max-w-[370px]">
              {/* Soft depth backdrop frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[32px] bg-gradient-to-b from-primary/20 via-transparent to-accent/15 blur-2xl"
              />

              <div className="relative rounded-[28px] bg-surface p-3 sm:p-3.5 border border-border shadow-2xl">
                <div className="relative aspect-[4/5] w-full rounded-[20px] overflow-hidden bg-card">
                  <img
                    src={portraitSrc}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/profile.jpg';
                    }}
                    alt={displayName}
                    width={400}
                    height={500}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />

                  {/* Subtle lower vignette for legibility */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />

                  {/* Bottom Editorial Caption inside frame */}
                  <div className="absolute bottom-3 inset-x-3 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 text-start">
                      <p className="text-sm font-extrabold text-white truncate">{displayName}</p>
                      <p className="text-[11px] text-white/80 truncate">
                        {pickLang(
                          language,
                          'تطوير ويب · مونتاج وموشن جرافيك',
                          'Full-Stack · Motion Graphics',
                          'Full-Stack · Video & Hareketli Grafik'
                        )}
                      </p>
                    </div>
                    <Link
                      to="/contact"
                      className="shrink-0 px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 transition-opacity shadow"
                    >
                      {pickLang(language, 'تواصل', 'Contact', 'İletişim')}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
