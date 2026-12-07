import React, { useEffect, useState, useContext } from 'react';
import ServiceCard from '../components/ServiceCard';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Services() {
  const { language } = useContext(LanguageContext);
  const [services, setServices] = useState([]);

  useEffect(() => {
    API.post('/analytics/track', { path: '/services' }).catch(() => {});
    API.get('/services/public').then((res) => setServices(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Hizmet Kataloğu' : 'Service Offerings'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Profesyonel Çözümler' : 'Professional Services'}
        </h1>
        <p className="text-xs sm:text-sm text-textSecondary">
          {language === 'tr'
            ? 'Web geliştirmeden müziksiz video kurgusuna ve okul sunumlarına kadar yüksek kaliteli hizmetler.'
            : 'Tailored solutions in full-stack development, music-free video edits, and school presentations.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </div>
  );
}
