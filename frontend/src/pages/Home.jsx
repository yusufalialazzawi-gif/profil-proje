import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeroSection from '../components/HeroSection';
import ProjectSlider from '../components/ProjectSlider';
import VideoCard from '../components/VideoCard';
import ServiceCard from '../components/ServiceCard';
import AppointmentModal from '../components/AppointmentModal';
import { ArrowRight, Code, Video, Layers, Star, Calendar, Sparkles } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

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
    API.get('/videos/public?limit=3').then((res) => setVideos(res.data.slice(0, 3))).catch(() => {});
    API.get('/services/public').then((res) => setServices(res.data)).catch(() => {});
    API.get('/meta/skills/public').then((res) => setSkills(res.data)).catch(() => {});
    API.get('/testimonials/public').then((res) => setTestimonials(res.data)).catch(() => {});
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-24 pb-20"
    >
      
      {/* 1. Hero Section with Animated Counters */}
      <HeroSection />

      {/* 2. Offered Services Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-10"
        >
          <div>
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              {language === 'tr' ? 'Neler Sunuyorum?' : 'What I Offer'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text mt-1 tracking-tight">
              {language === 'tr' ? 'Hizmetler & Uzmanlıklar' : 'Services & Capabilities'}
            </h2>
          </div>
          <button
            onClick={() => setAppointmentModalOpen(true)}
            className="mt-4 md:mt-0 px-5 py-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 text-xs font-bold hover:bg-primary hover:text-white transition-all flex items-center space-x-2 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            <span>{language === 'tr' ? 'Randevu Al' : 'Book Appointment'}</span>
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </motion.div>
      </section>

      {/* 3. Dynamic Horizontal Sliding Projects Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider">
              {language === 'tr' ? 'Seçkin Portföy' : 'Selected Portfolio'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text mt-1 tracking-tight">
              {language === 'tr' ? 'Öne Çıkan Projeler' : 'Featured Projects Showcase'}
            </h2>
          </div>
          <Link
            to="/projects"
            className="text-xs font-extrabold text-primary hover:underline flex items-center space-x-1"
          >
            <span>{language === 'tr' ? 'Tüm Projeler' : 'View All Projects'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Project Slider Carousel */}
        <ProjectSlider projects={projects} />
      </section>

      {/* 4. Featured Videos (No Music) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <span className="text-xs font-extrabold text-accent uppercase tracking-wider">
              {language === 'tr' ? 'Müziksiz Kurgular' : 'Video Editing Without Music'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text mt-1 tracking-tight">
              {language === 'tr' ? 'Öne Çıkan Videolar' : 'Featured Video Edits'}
            </h2>
          </div>
          <Link
            to="/videos"
            className="text-xs font-extrabold text-accent hover:underline flex items-center space-x-1"
          >
            <span>{language === 'tr' ? 'Tüm Videolar' : 'View All Videos'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </motion.div>
      </section>

      {/* 5. Core Proficiencies Snapshot */}
      <section className="bg-surface border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider">
              {language === 'tr' ? 'Teknoloji & Araçlar' : 'Tech Stack & Skills'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text mt-1 tracking-tight">
              {language === 'tr' ? 'Uzmanlık Alanlarım' : 'Core Skills'}
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {skills.slice(0, 6).map((skill) => (
              <div key={skill.id} className="p-5 rounded-2xl bg-card border border-border space-y-3 shadow-sm hover:border-primary/50 transition-all">
                <div className="flex justify-between items-center text-xs font-bold text-text">
                  <span>{skill.name}</span>
                  <span className="text-primary">{skill.proficiency}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-border overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary via-accent to-secondary rounded-full transition-all duration-1000"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 6. Testimonials */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider">
              {language === 'tr' ? 'Müşteri Memnuniyeti' : 'Client Feedback'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text mt-1 tracking-tight">
              {language === 'tr' ? 'Referanslar & Değerlendirmeler' : 'Testimonials & Reviews'}
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {testimonials.map((tItem) => (
              <div key={tItem.id} className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm hover:border-primary/50 transition-all">
                <div className="flex items-center space-x-1 text-amber-400">
                  {Array.from({ length: tItem.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-textSecondary italic leading-relaxed">
                  "{t(tItem, 'reviewEn', 'reviewTr')}"
                </p>
                <div className="flex items-center space-x-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                    {tItem.clientName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-text">{tItem.clientName}</h4>
                    <span className="text-[10px] text-textSecondary">{tItem.serviceName || tItem.clientTitle}</span>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </section>
      )}

      <AppointmentModal
        isOpen={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
      />
    </motion.div>
  );
}
