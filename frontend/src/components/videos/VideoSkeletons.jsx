import React, { useContext } from 'react';
import { Film, RotateCcw, AlertTriangle } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang } from '../../utils/i18n';

export function VideoGridSkeleton({ viewMode = 'grid', count = 8 }) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-surface border border-border animate-pulse"
          >
            <div className="w-full sm:w-48 h-44 rounded-xl bg-card shrink-0" />
            <div className="flex-1 space-y-3 py-2">
              <div className="h-4 w-28 rounded-full bg-card" />
              <div className="h-5 w-3/4 rounded-lg bg-card" />
              <div className="h-4 w-full rounded-lg bg-card" />
              <div className="h-4 w-1/2 rounded-lg bg-card" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-surface border border-border overflow-hidden animate-pulse"
        >
          <div className="aspect-[9/14] w-full bg-card" />
          <div className="p-3.5 space-y-2.5">
            <div className="h-3 w-20 rounded-full bg-card" />
            <div className="h-4 w-full rounded bg-card" />
            <div className="h-3 w-2/3 rounded bg-card" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function VideoEmptyState({ onReset }) {
  const { language } = useContext(LanguageContext);
  return (
    <div className="rounded-3xl bg-surface border border-border p-10 sm:p-14 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
        <Film className="w-7 h-7" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-lg font-extrabold text-text">
          {pickLang(language, 'لا توجد فيديوهات مطابقة', 'No matching videos', 'Eşleşen video bulunamadı')}
        </h3>
        <p className="text-xs sm:text-sm text-textSecondary">
          {pickLang(
            language,
            'جرّب تغيير كلمات البحث أو اختيار تصنيف آخر لعرض جميع الأعمال.',
            'Try adjusting your search query or switching to another category.',
            'Arama terimini değiştirmeyi veya başka bir kategori seçmeyi deneyin.'
          )}
        </p>
      </div>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="min-h-[44px] px-5 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 hover:opacity-95 shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{pickLang(language, 'إعادة ضبط الفلاتر', 'Reset Filters', 'Filtreleri Sıfırla')}</span>
        </button>
      )}
    </div>
  );
}

export function VideoErrorState({ message, onRetry }) {
  const { language } = useContext(LanguageContext);
  return (
    <div className="rounded-3xl bg-surface border border-rose-500/30 p-10 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-7 h-7" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-lg font-extrabold text-text">
          {pickLang(language, 'حدث خطأ أثناء تحميل الفيديوهات', 'Failed to load videos', 'Videolar yüklenemedi')}
        </h3>
        <p className="text-xs sm:text-sm text-textSecondary">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-5 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{pickLang(language, 'إعادة المحاولة', 'Try Again', 'Tekrar Dene')}</span>
        </button>
      )}
    </div>
  );
}
