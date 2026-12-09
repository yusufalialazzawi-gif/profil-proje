import React, { memo, useState, useContext } from 'react';
import { Play, Heart, ListPlus, Check, Eye, Clock, Sparkles, X } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang, translateVideoCategory } from '../../utils/i18n';
import {
  formatDuration,
  formatViews,
  formatVideoDate,
  getVideoTitle,
  getVideoDescription,
} from '../../utils/videoFormatters';

/**
 * VideoCard — Memoized card supporting both 'grid' (9:16 cinema poster) and 'list' (editorial row) modes.
 * Also supports standalone playback if rendered outside Videos.jsx (e.g. Home.jsx) when onPlay is omitted.
 */
const VideoCard = memo(function VideoCard({
  video,
  viewMode = 'grid',
  isFavorite = false,
  isInQueue = false,
  onPlay,
  onToggleFavorite,
  onAddToQueue,
}) {
  const { language } = useContext(LanguageContext);
  const [fallbackModalOpen, setFallbackModalOpen] = useState(false);

  const title = getVideoTitle(video, language);
  const description = getVideoDescription(video, language);
  const durationLabel = formatDuration(video.duration);
  const viewsLabel = formatViews(video.views, language);
  const dateLabel = formatVideoDate(video.createdAt, language);

  const handleOpen = () => {
    if (typeof onPlay === 'function') {
      onPlay(video);
    } else {
      setFallbackModalOpen(true);
    }
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    if (onToggleFavorite) onToggleFavorite(video.id);
  };

  const handleQueueClick = (e) => {
    e.stopPropagation();
    if (onAddToQueue) onAddToQueue(video.id);
  };

  if (viewMode === 'list') {
    return (
      <article
        onClick={handleOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="group relative flex flex-col sm:flex-row gap-4 p-3.5 sm:p-4 rounded-2xl bg-surface border border-border hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {/* Thumbnail */}
        <div className="relative w-full sm:w-44 md:w-52 aspect-[16/10] sm:aspect-[9/12] shrink-0 rounded-xl overflow-hidden bg-black">
          <img
            src={video.thumbnailUrl}
            alt={title}
            width={360}
            height={560}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

          {/* Play Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Play className="w-5 h-5 fill-current" />
            </span>
          </div>

          {/* Duration Badge */}
          <span className="absolute bottom-2.5 end-2.5 px-2 py-0.5 rounded-md bg-black/80 text-white text-[11px] font-semibold tabular-nums backdrop-blur-sm">
            {durationLabel}
          </span>

          {video.isFeatured && (
            <span className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-md bg-amber-500 text-black text-[10px] font-bold flex items-center gap-1 shadow">
              <Sparkles className="w-3 h-3" />
              {pickLang(language, 'مميز', 'Featured', 'Öne Çıkan')}
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3 py-0.5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-textSecondary">
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                {translateVideoCategory(video.category, language)}
              </span>
              {video.subCategory && (
                <span className="px-2 py-0.5 rounded-full bg-card border border-border text-textSecondary">
                  {translateVideoCategory(video.subCategory, language)}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full bg-card border border-border font-medium tabular-nums">
                {video.fps || 60}fps
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-text group-hover:text-primary transition-colors line-clamp-2">
              {title}
            </h3>

            <p className="text-xs sm:text-sm text-textSecondary line-clamp-2 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
            <div className="flex items-center gap-4 text-xs text-textSecondary tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-primary" />
                {viewsLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {durationLabel}
              </span>
              {dateLabel && <span className="hidden sm:inline">{dateLabel}</span>}
            </div>

            <div className="flex items-center gap-2">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={handleFavoriteClick}
                  aria-label={language === 'ar' ? 'إضافة للمفضلة' : 'Toggle favorite'}
                  className={`min-h-[38px] min-w-[38px] px-2.5 rounded-xl border transition-colors flex items-center justify-center ${
                    isFavorite
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-500'
                      : 'bg-card border-border text-textSecondary hover:text-rose-500 hover:border-rose-500/40'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              )}

              {onAddToQueue && (
                <button
                  type="button"
                  onClick={handleQueueClick}
                  aria-label={language === 'ar' ? 'إضافة لقائمة التشغيل' : 'Add to queue'}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isInQueue
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                      : 'bg-card border-border text-textSecondary hover:text-primary hover:border-primary/40'
                  }`}
                >
                  {isInQueue ? <Check className="w-3.5 h-3.5" /> : <ListPlus className="w-3.5 h-3.5" />}
                  <span>
                    {isInQueue
                      ? pickLang(language, 'في القائمة', 'Queued', 'Listede')
                      : pickLang(language, 'تشغيل تالٍ', 'Up Next', 'Sıraya Ekle')}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  // GRID MODE — Vertical 9:16 Cinema Poster Card tailored for vertical 60fps Reels
  return (
    <>
      <article
        onClick={handleOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="group relative flex flex-col rounded-2xl bg-surface border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {/* 9:14 Cinema Poster Frame */}
        <div className="relative aspect-[9/14] w-full overflow-hidden bg-black">
          <img
            src={video.thumbnailUrl}
            alt={title}
            width={360}
            height={560}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Subtle cinematic readability gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30 opacity-85 group-hover:opacity-95 transition-opacity" />

          {/* Top Bar: Featured badge + Quick actions */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {video.isFeatured && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center gap-1 shadow">
                  <Sparkles className="w-3 h-3" />
                  {pickLang(language, 'مميز', 'Featured', 'Öne Çıkan')}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full bg-black/65 text-white/90 text-[10px] font-semibold backdrop-blur-md border border-white/15 tabular-nums">
                {video.fps || 60}fps
              </span>
            </div>

            {(onToggleFavorite || onAddToQueue) && (
              <div className="flex items-center gap-1.5">
                {onToggleFavorite && (
                  <button
                    type="button"
                    onClick={handleFavoriteClick}
                    aria-label={language === 'ar' ? 'مفضلة' : 'Favorite'}
                    className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all ${
                      isFavorite
                        ? 'bg-rose-500 border-rose-400 text-white shadow-md'
                        : 'bg-black/55 border-white/15 text-white hover:bg-black/80'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                )}

                {onAddToQueue && (
                  <button
                    type="button"
                    onClick={handleQueueClick}
                    aria-label={language === 'ar' ? 'إضافة لقائمة التشغيل' : 'Add to queue'}
                    className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all ${
                      isInQueue
                        ? 'bg-emerald-500 border-emerald-400 text-white shadow-md'
                        : 'bg-black/55 border-white/15 text-white hover:bg-black/80'
                    }`}
                  >
                    {isInQueue ? <Check className="w-4 h-4" /> : <ListPlus className="w-4 h-4" />}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Center Play Button */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary/90 text-white flex items-center justify-center shadow-xl shadow-black/40 scale-95 group-hover:scale-110 transition-transform duration-300 backdrop-blur-sm">
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
            </div>
          </div>

          {/* Bottom Poster Meta */}
          <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between text-[11px] text-white/95 font-medium tabular-nums">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-sm">
              <Eye className="w-3 h-3 text-primary" />
              {viewsLabel}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm font-bold">
              {durationLabel}
            </span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <span className="inline-block text-[11px] font-semibold text-primary">
              {translateVideoCategory(video.category, language)}
            </span>
            <h3 className="text-sm sm:text-[15px] font-bold text-text group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {title}
            </h3>
          </div>

          <div className="flex items-center justify-between text-[11px] text-textSecondary pt-1.5 border-t border-border/60">
            <span className="truncate">
              {video.subCategory
                ? translateVideoCategory(video.subCategory, language)
                : pickLang(language, 'ريلز 60fps', '60fps Reel', '60fps Video')}
            </span>
            {dateLabel && <span className="shrink-0 tabular-nums">{dateLabel}</span>}
          </div>
        </div>
      </article>

      {/* Standalone fallback modal if VideoCard is used outside Videos.jsx (e.g. Home.jsx) */}
      {fallbackModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setFallbackModalOpen(false)}
        >
          <div
            className="relative max-w-md w-full bg-surface rounded-2xl border border-border overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border flex items-center justify-between gap-3">
              <h3 className="font-bold text-text text-sm line-clamp-1">{title}</h3>
              <button
                type="button"
                onClick={() => setFallbackModalOpen(false)}
                className="p-1.5 rounded-lg text-textSecondary hover:text-text hover:bg-card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 bg-black flex justify-center">
              <video
                src={video.videoUrl}
                poster={video.thumbnailUrl}
                controls
                preload="metadata"
                playsInline
                className="max-h-[75vh] w-auto rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default VideoCard;
