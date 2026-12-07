import React, { useEffect, useState, useContext } from 'react';
import ServiceCard from '../components/ServiceCard';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Services() {
  const { language } = useContext(LanguageContext);
  const [services, setServices] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/services' }).catch(() => {});
    API.get('/services/public').then((res) => setServices(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(
            language,
            'الخدمات والحلول الاحترافية',
            'Professional Services',
            'Profesyonel Hizmetler'
          )}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
          {pickLang(
            language,
            'من تطوير المواقع والتطبيقات المتكاملة إلى المونتاج والموشن جرافيك بدون موسيقى وتصميم العروض التقديمية.',
            'Tailored solutions across full-stack web engineering, music-free 60fps video production, and structured presentations.',
            'Full-stack web geliştirmeden 60fps müziksiz video kurgusuna ve profesyonel sunum tasarımına kadar uçtan uca çözümler.'
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </div>
  );
}
