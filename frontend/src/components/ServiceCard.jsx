import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Code, Layers, Video, Presentation, ArrowRight } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function ServiceCard({ service }) {
  const { t } = useContext(LanguageContext);

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Layers': return <Layers className="w-6 h-6 text-primary" />;
      case 'Video': return <Video className="w-6 h-6 text-accent" />;
      case 'Presentation': return <Presentation className="w-6 h-6 text-secondary" />;
      default: return <Code className="w-6 h-6 text-primary" />;
    }
  };

  return (
    <div className="group rounded-2xl bg-card border border-border p-6 hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col justify-between space-y-6">
      <div className="space-y-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
          {getIcon(service.icon)}
        </div>
        <h3 className="text-lg font-bold text-text group-hover:text-primary transition-colors">
          {t(service, 'titleEn', 'titleTr')}
        </h3>
        <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
          {t(service, 'descriptionEn', 'descriptionTr')}
        </p>
      </div>

      <Link
        to={`/service-request?serviceId=${service.id}`}
        className="inline-flex items-center space-x-2 text-xs font-bold text-primary hover:underline"
      >
        <span>Request This Service</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
