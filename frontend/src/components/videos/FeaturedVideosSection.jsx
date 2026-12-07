import React, { memo, useContext } from 'react';
import { Play, Sparkles, Eye, Clock, ListPlus, Check } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang, translateVideoCategory } from '../../utils/i18n';
import {
  formatDuration,
  formatViews,
  getVideoTitle,
  getVideoDescription,
} from '../../utils/videoFormatters';

/**
 * FeaturedVideosSection — Editorial spotlight + snap-scroll showcase for Featured Reels.
 */
const FeaturedVideosSection = memo(function FeaturedVideosSection({
  featuredVideos,
  queueIdsSet,
  onPlay,
  onAddToQueue,
}) {
  const { language } = useContext(LanguageContext);

  if (!Array.isArray(featuredVideos) || featuredVideos.length === 0) return null;

  const [heroVideo, ...restFeatured] = featuredVideos;
  const heroTitle = getVideoTitle(heroVideo, language);
  const heroDesc = getVideoDescription(heroVideo, language);
  const heroInQueue = queueIdsSet?.has(heroVideo.id);

  return (
    <section className="space-y-5" aria-label={language === 'ar' ? 'الفيديوهات المميزة' : 'Featured Videos'}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
            {language === 'ar' ? 'الفيديوهات المميزة' : language === 'tr' ? 'Öne Çıkan Videolar' : 'Featured Videos'}
          </h2>
        </div>
        <span className="text-xs text-textSecondary font-medium tabular-nums">
          {featuredVideos.length}{' '}
          {pickLang(language, 'أعمال مختارة', 'selected works', 'seçkin çalışma')}
        </span>
      </div>

      {/* Desktop: Asymmetric Spotlight + Vertical Rail | Mobile: Spotlight + Snap-Scroll Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Hero Spotlight */}
        <div
          onClick={() => onPlay(heroVideo)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPlay(heroVideo);
            }
          }}
          className="lg:col-span-7 group relative rounded-3xl overflow-hidden bg-slate-950 border border-border shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer min-h-[340px] sm:min-h-[400px] flex flex-col justify-end"
        >
          {/* Ambient Blurred Backdrop from lightweight WebP */}
          <img
            src={heroVideo.thumbnailUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35"
          />

          {/* Sharp Centered Vertical Frame on Desktop / Full Cover on Mobile */}
          <div className="absolute inset-0 flex items-center justify-end sm:justify-end pe-0 sm:pe-6 pointer-events-none">
            <img
              src={heroVideo.thumbnailUrl}
              alt={heroTitle}
              className="h-full w-full sm:w-auto sm:max-w-[52%] object-cover sm:rounded-none opacity-80 sm:opacity-95 group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/25 sm:bg-gradient-to-l rtl:sm:bg-gradient-to-l ltr:sm:bg-gradient-to-r from-black/30 via-black/75 to-black/95" />

          <div className="relative z-10 p-6 sm:p-8 max-w-xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold">
                {pickLang(language, 'العمل الأبرز', 'Spotlight', 'Vitrin')}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-white backdrop-blur-md border border-white/15 font-medium">
                {translateVideoCategory(heroVideo.category, language)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/90 backdrop-blur-md tabular-nums">
                {heroVideo.resolution || '1080x1920'} · {heroVideo.fps || 60}fps
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-snug">
              {heroTitle}
            </h3>

            <p className="text-xs sm:text-sm text-white/80 line-clamp-2 leading-relaxed">
              {heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlay(heroVideo);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold flex items-center gap-2 shadow-lg hover:opacity-95 transition-opacity"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{pickLang(language, 'مشاهدة الآن', 'Watch Now', 'Şimdi İzle')}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToQueue(heroVideo.id);
                }}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold border backdrop-blur-md flex items-center gap-2 transition-colors ${
                  heroInQueue
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                {heroInQueue ? <Check className="w-4 h-4" /> : <ListPlus className="w-4 h-4" />}
                <span>
                  {heroInQueue
                    ? pickLang(language, 'في قائمة التشغيل', 'In Queue', 'Sırada')
                    : pickLang(language, 'إضافة للقائمة', 'Add to Queue', 'Sıraya Ekle')}
                </span>
              </button>

              <div className="flex items-center gap-3 text-xs text-white/80 tabular-nums ms-auto">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-primary" />
                  {formatViews(heroVideo.views, language)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(heroVideo.duration)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Featured Strip: Horizontal Snap Carousel on Mobile, Compact Stack on Desktop */}
        <div className="lg:col-span-5 flex lg:flex-col gap-3.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 snap-x snap-mandatory">
          {restFeatured.slice(0, 3).map((vid) => {
            const vTitle = getVideoTitle(vid, language);
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => onPlay(vid)}
                className="group snap-start shrink-0 w-[260px] sm:w-[290px] lg:w-full flex items-center gap-3.5 p-3 rounded-2xl bg-surface border border-border hover:border-primary/50 transition-all duration-300 text-start shadow-sm hover:shadow-md"
              >
                <div className="relative w-20 h-24 sm:w-22 sm:h-26 shrink-0 rounded-xl overflow-hidden bg-black">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vTitle}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <span className="w-8 h-8 rounded-full bg-primary/90 text-white flex items-center justify-center shadow">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <span className="absolute bottom-1 end-1 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold tabular-nums">
                    {formatDuration(vid.duration)}
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className="text-[11px] font-semibold text-primary block truncate">
                    {translateVideoCategory(vid.category, language)}
                  </span>
                  <h4 className="text-sm font-bold text-text group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {vTitle}
                  </h4>
                  <div className="flex items-center gap-3 text-[11px] text-textSecondary tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {formatViews(vid.views, language)}
                    </span>
                    <span>
                      {vid.subCategory
                        ? translateVideoCategory(vid.subCategory, language)
                        : '60fps'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default FeaturedVideosSection;
