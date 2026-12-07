import React, { useContext } from 'react';
import { Wrench } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function Maintenance() {
  const { language, siteSettings } = useContext(LanguageContext);

  let messageEn = 'Sayif Portfolio is currently undergoing scheduled maintenance. Please check back shortly!';
  let messageTr = 'Sayif Portföyü şu anda planlı bakım aşamasındadır. Lütfen kısa süre sonra tekrar ziyaret edin!';

  if (siteSettings && siteSettings.system_flags) {
    try {
      const flags = siteSettings.system_flags;
      if (flags.maintenanceMessageEn) messageEn = flags.maintenanceMessageEn;
      if (flags.maintenanceMessageTr) messageTr = flags.maintenanceMessageTr;
    } catch (e) {}
  }

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6 bg-card border border-border p-8 rounded-3xl shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto animate-bounce">
          <Wrench className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold">Under Maintenance</h1>
        <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
          {language === 'tr' ? messageTr : messageEn}
        </p>
        <span className="inline-block text-[10px] font-bold text-primary uppercase tracking-widest pt-2">
          Sayif — Full-Stack Developer & Video Editor
        </span>
      </div>
    </div>
  );
}
