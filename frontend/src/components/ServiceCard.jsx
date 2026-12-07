import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Code, Layers, Video, Presentation, ArrowRight } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import { pickLang } from '../utils/i18n';

export default function ServiceCard({ service }) {
  const { language, t } = useContext(LanguageContext);

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Layers':
        return <Layers className="w-6 h-6 text-primary" />;
      case 'Video':
        return <Video className="w-6 h-6 text-accent" />;
      case 'Presentation':
        return <Presentation className="w-6 h-6 text-secondary" />;
      default:
        return <Code className="w-6 h-6 text-primary" />;
    }
  };

  return (
    <div className="group rounded-2xl bg-surface border border-border p-6 hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-0.5 flex flex-col justify-between gap-6">
      <div className="space-y-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform">
          {getIcon(service.icon)}
        </div>
        <h3 className="text-lg font-bold text-text group-hover:text-primary transition-colors leading-snug">
          {t(service, 'titleEn', 'titleTr', '', 'titleAr')}
        </h3>
        <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
          {t(service, 'descriptionEn', 'descriptionTr', '', 'descriptionAr')}
        </p>
      </div>

      <Link
        to={`/service-request?serviceId=${service.id}`}
        className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline pt-2 border-t border-border/60"
      >
        <span>
          {pickLang(language, 'اطلب هذه الخدمة', 'Request This Service', 'Bu Hizmeti Talep Et')}
        </span>
        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
      </Link>
    </div>
  );
}
