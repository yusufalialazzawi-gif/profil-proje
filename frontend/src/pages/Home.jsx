import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeroSection from '../components/HeroSection';
import ProjectSlider from '../components/ProjectSlider';
import VideoCard from '../components/VideoCard';
import ServiceCard from '../components/ServiceCard';
import AppointmentModal from '../components/AppointmentModal';
import { ArrowRight, Star, Calendar } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { fetchPortfolioVideos } from '../services/videoService';
import { pickLang, translateSkillName } from '../utils/i18n';

export default function Home() {
  const { language, t } = useContext(LanguageContext);

  const [projects, setProjects] = useState([]);
  const [videos, setVideos] = useState([]);
  const [services, setServices] = useState([]);
  const [skills, setSkills] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);

  useEffect(() => {
    API.post('/analytics/track', { path: '/' }).catch(() => {});
    API.get('/projects/public').then((res) => setProjects(res.data)).catch(() => {});
    fetchPortfolioVideos()
      .then(({ videos: list }) => setVideos(list.slice(0, 4)))
      .catch(() => {});
    API.get('/services/public').then((res) => setServices(res.data)).catch(() => {});
    API.get('/meta/skills/public').then((res) => setSkills(res.data)).catch(() => {});
    API.get('/testimonials/public').then((res) => setTestimonials(res.data)).catch(() => {});
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-20 sm:space-y-24 pb-20"
    >
      {/* 1. Hero Showcase with Portrait */}
      <HeroSection />

      {/* 2. Featured Video Reels Showcase */}
      {videos.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
                {pickLang(
                  language,
                  'مختارات من معرض الفيديوهات',
                  'Selected Video & Motion Works',
                  'Seçkin Video & Hareketli Grafik Çalışmaları'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-textSecondary">
                {pickLang(
                  language,
                  'أعمال أصلية بدقة 60 إطار/ثانية ومونتاج صوتي نقي بدون موسيقى.',
                  'Original 60fps reels and explainers crafted without background music.',
                  'Arka plan müziği olmadan 60fps olarak hazırlanmış özgün kurgular.'
                )}
              </p>
            </div>
            <Link
              to="/videos"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:underline"
            >
              <span>
                {pickLang(
                  language,
                  'عرض جميع الفيديوهات (16)',
                  'View All 16 Videos',
                  'Tüm Videoları Gör (16)'
                )}
              </span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Services & Appointment Booking */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
              {pickLang(
                language,
                'الخدمات والتخصصات',
                'Services & Capabilities',
                'Hizmetler & Uzmanlık Alanları'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-textSecondary">
              {pickLang(
                language,
                'حلول متكاملة في تطوير الويب، المونتاج الاحترافي، والعروض التقديمية.',
                'End-to-end web engineering, clean video editing, and structured slide design.',
                'Uçtan uca web geliştirme, temiz video kurgu ve profesyonel sunum tasarımı.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAppointmentModalOpen(true)}
            className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-primary/10 text-primary border border-primary/25 text-xs sm:text-sm font-bold hover:bg-primary hover:text-white transition-all flex items-center gap-2 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            <span>{pickLang(language, 'احجز موعد استشارة', 'Book Appointment', 'Randevu Al')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>

      {/* 4. Featured Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            {pickLang(
              language,
              'أبرز المشاريع البرمجية والمرئية',
              'Featured Projects',
              'Öne Çıkan Projeler'
            )}
          </h2>
          <Link
            to="/projects"
            className="text-xs sm:text-sm font-bold text-primary hover:underline flex items-center gap-1.5"
          >
            <span>{pickLang(language, 'كل المشاريع', 'All Projects', 'Tüm Projeler')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>

        <ProjectSlider projects={projects} />
      </section>

      {/* 5. Core Skills Snapshot */}
      {skills.length > 0 && (
        <section className="bg-surface border-y border-border py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
                  {pickLang(
                    language,
                    'المهارات التقنية والأدوات',
                    'Technical Skills & Stack',
                    'Teknik Beceriler & Araçlar'
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-textSecondary">
                  {pickLang(
                    language,
                    'التقنيات التي أعتمد عليها لبناء مشاريع موثوقة وسريعة.',
                    'Core technologies I use to build reliable applications and media.',
                    'Güvenilir uygulamalar ve medya içerikleri üretirken kullandığım teknolojiler.'
                  )}
                </p>
              </div>
              <Link
                to="/skills"
                className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1.5"
              >
                <span>{pickLang(language, 'عرض كل المهارات', 'All Skills', 'Tüm Yetenekler')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {skills.slice(0, 6).map((skill) => (
                <div
                  key={skill.id}
                  className="p-5 rounded-2xl bg-card border border-border space-y-3 shadow-sm hover:border-primary/40 transition-colors"
                >
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-text gap-2">
                    <span>{translateSkillName(skill.name, language)}</span>
                    <span className="text-primary tabular-nums">{skill.proficiency}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-700"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Client Testimonials */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
              {pickLang(
                language,
                'آراء وتقييمات العملاء',
                'Client Testimonials',
                'Müşteri Yorumları'
              )}
            </h2>
            <Link
              to="/testimonials"
              className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1.5"
            >
              <span>{pickLang(language, 'أضف تقييمك', 'All Reviews', 'Tüm Yorumlar')}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((tItem) => (
              <div
                key={tItem.id}
                className="p-6 rounded-2xl bg-surface border border-border space-y-4 shadow-sm hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: tItem.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-textSecondary leading-relaxed">
                  “{t(tItem, 'reviewEn', 'reviewTr', '', 'reviewAr')}”
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-border/60">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-bold text-primary">
                    {tItem.clientName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-text">{tItem.clientName}</h4>
                    <span className="text-[11px] text-textSecondary">
                      {tItem.serviceName || tItem.clientTitle}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <AppointmentModal
        isOpen={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
      />
    </motion.div>
  );
}
