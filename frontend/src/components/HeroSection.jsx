import React, { useContext, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Code, Video, Calendar, Award, CheckCircle2, Zap, Monitor, Terminal, Database, Cpu, FileCode, Layers, Film } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';
import { LanguageContext } from '../contexts/LanguageContext';

export default function HeroSection() {
  const { language, siteSettings } = useContext(LanguageContext);
  const canvasRef = useRef(null);

  let hero = {
    name: 'Sayif',
    titleEn: 'Full-Stack Developer & Video Editor',
    titleTr: 'Full-Stack Geliştirici & Video Editörü',
    bioEn: 'Driven developer and creative video editor who started programming in 2025. Focused on mastering software craftsmanship, building robust full-stack applications, and delivering high-quality work to clients.',
    bioTr: '2025 yılında yazılıma başlayan istekli geliştirici ve yaratıcı video editörü. Yazılım ustalığında uzmanlaşmaya, sağlam full-stack uygulamalar inşa etmeye ve danışanlarına yüksek kaliteli işler sunmaya odaklanmaktadır.',
    profileImage: '/profile.jpg',
    programmingStartYear: '2025',
  };

  if (siteSettings && siteSettings.hero_content) {
    try {
      hero = { ...hero, ...siteSettings.hero_content };
    } catch (e) {}
  }

  // Canvas floating neon particles animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 30 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.5 + 1,
      dx: (Math.random() - 0.5) * 0.5,
      dy: (Math.random() - 0.5) * 0.5,
      alpha: Math.random() * 0.5 + 0.1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;

        if (p.x < 0 || p.x > width) p.dx *= -1;
        if (p.y < 0 || p.y > height) p.dy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 242, 254, ${p.alpha})`; // Neon Cyan matching dark theme
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#f093fb'; // Neon Pink glow
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      
      {/* Animated Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0 opacity-50" />

      {/* Floating Tech Icons in Background */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {[
          { Icon: Monitor, left: '10%', top: '20%', delay: 0, duration: 20 },
          { Icon: FileCode, left: '85%', top: '15%', delay: 2, duration: 25 },
          { Icon: Film, left: '75%', top: '80%', delay: 4, duration: 22 },
          { Icon: Database, left: '15%', top: '75%', delay: 1, duration: 28 },
          { Icon: Terminal, left: '50%', top: '10%', delay: 3, duration: 24 },
          { Icon: Cpu, left: '45%', top: '85%', delay: 5, duration: 26 },
          { Icon: Layers, left: '80%', top: '45%', delay: 1.5, duration: 21 },
          { Icon: Code, left: '5%', top: '50%', delay: 3.5, duration: 27 },
        ].map((item, index) => (
          <motion.div
            key={index}
            className="absolute text-primary/20"
            style={{ left: item.left, top: item.top }}
            initial={{ opacity: 0, rotate: 0, y: 0 }}
            animate={{ 
              y: [0, -40, 0],
              rotate: [0, 90, 180, 270, 360],
              opacity: [0.1, 0.4, 0.1]
            }}
            transition={{
              duration: item.duration,
              repeat: Infinity,
              ease: "linear",
              delay: item.delay,
            }}
          >
            <item.Icon size={56} strokeWidth={1.5} />
          </motion.div>
        ))}
      </div>

      {/* Decorative Glow Blobs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none animate-pulse-subtle" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-accent/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            
            {/* Animated Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-primary/15 via-accent/15 to-secondary/15 border border-primary/30 text-primary text-xs font-extrabold uppercase tracking-wider shadow-sm hover:scale-105 transition-transform cursor-pointer">
              <Sparkles className="w-3.5 h-3.5 text-accent animate-spin-slow" />
              <span>{language === 'tr' ? `2025'ten Beri Geliştirici` : `Programming Since ${hero.programmingStartYear}`}</span>
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-current" />
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text tracking-tight leading-tight">
              {language === 'tr' ? 'Merhaba, Ben ' : "Hi, I'm "}
              <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-gradient">
                {hero.name}
              </span>
            </h1>

            {/* Subtitle */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 text-base sm:text-xl font-extrabold text-textSecondary">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-surface border border-border shadow-sm">
                <Code className="w-5 h-5 text-primary" /> Full-Stack Developer
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-surface border border-border shadow-sm">
                <Video className="w-5 h-5 text-accent" /> Video Editor (No Music)
              </span>
            </div>

            {/* Biography */}
            <p className="text-sm sm:text-base text-textSecondary leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {language === 'tr' ? hero.bioTr : hero.bioEn}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to="/projects"
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-extrabold text-sm hover:opacity-95 shadow-xl shadow-primary/30 transition-all hover:scale-105 active:scale-95 flex items-center space-x-2 group"
              >
                <span>{language === 'tr' ? 'Projeleri İncele' : 'Explore Projects'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </Link>

              <Link
                to="/service-request"
                className="px-7 py-3.5 rounded-2xl bg-surface border-2 border-border text-text font-extrabold text-sm hover:border-primary transition-all shadow-sm hover:scale-105 active:scale-95 flex items-center space-x-2"
              >
                <Calendar className="w-4 h-4 text-primary" />
                <span>{language === 'tr' ? 'Hizmet Talebi Oluştur' : 'Request Service'}</span>
              </Link>
            </div>

            {/* DYNAMIC ANIMATED STATISTICS COUNTER */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-border max-w-lg mx-auto lg:mx-0">
              <div className="text-center lg:text-left space-y-0.5">
                <span className="block text-3xl sm:text-4xl font-black text-primary tracking-tight">
                  <AnimatedCounter target={100} suffix="%" />
                </span>
                <span className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  {language === 'tr' ? 'Müşteri Memnuniyeti' : 'Satisfaction'}
                </span>
              </div>

              <div className="text-center lg:text-left space-y-0.5">
                <span className="block text-3xl sm:text-4xl font-black text-accent tracking-tight">
                  <AnimatedCounter target={15} suffix="+" />
                </span>
                <span className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  {language === 'tr' ? 'Tamamlanan Proje' : 'Projects Done'}
                </span>
              </div>

              <div className="text-center lg:text-left space-y-0.5">
                <span className="block text-3xl sm:text-4xl font-black text-secondary tracking-tight">
                  <AnimatedCounter target={2025} />
                </span>
                <span className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">
                  {language === 'tr' ? 'Başlangıç Yılı' : 'Started 2025'}
                </span>
              </div>
            </div>

          </motion.div>

          {/* Right Column (Hero Card Showcase) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative group max-w-sm sm:max-w-md w-full">
              
              {/* Outer Animated Glow Border */}
              <div className="absolute -inset-1.5 rounded-[32px] bg-gradient-to-r from-primary via-accent to-secondary opacity-70 blur-xl group-hover:opacity-100 transition duration-500 animate-pulse-subtle" />

              {/* Main Profile Card */}
              <div className="relative rounded-[28px] bg-surface p-4 border border-border shadow-2xl overflow-hidden space-y-4">
                <img
                  src={hero.profileImage}
                  alt={hero.name}
                  className="w-full h-80 sm:h-96 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 shadow-md"
                />

                {/* Floating Badge Card Overlay */}
                <div className="absolute bottom-6 left-6 right-6 glass p-4 rounded-2xl flex items-center justify-between border border-white/20 shadow-2xl backdrop-blur-md">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500" />
                      <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping" />
                    </div>
                    <div>
                      <span className="block text-xs font-extrabold text-text">Sayif</span>
                      <span className="text-[10px] text-textSecondary font-semibold">
                        {language === 'tr' ? 'Müşteri Kabulü Açık' : 'Available for Clients'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/contact"
                    className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity shadow-md"
                  >
                    {language === 'tr' ? 'İletişim' : 'Contact'}
                  </Link>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
