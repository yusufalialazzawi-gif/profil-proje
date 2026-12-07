import React, { useEffect, useRef, useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  SkipBack,
  SkipForward,
  Maximize2,
  Heart,
  ListPlus,
  Check,
  Eye,
  Clock,
  Film,
  Sparkles,
  Play,
  Gauge,
} from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang, translateVideoCategory } from '../../utils/i18n';
import {
  formatDuration,
  formatViews,
  formatVideoDate,
  formatFileSize,
  getVideoTitle,
  getVideoDescription,
} from '../../utils/videoFormatters';

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2];

/**
 * VideoPlayerModal — Pro Cinema Video Player with Fullscreen, Next/Prev, Speed,
 * Related Videos, and Up-Next Queue. Never autoplays; streams on demand via HTTP Range.
 */
export default function VideoPlayerModal({
  video,
  relatedVideos = [],
  queueVideos = [],
  isFavorite = false,
  isInQueue = false,
  onClose,
  onSelectVideo,
  onNext,
  onPrev,
  onToggleFavorite,
  onAddToQueue,
}) {
  const { language } = useContext(LanguageContext);
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [activeTab, setActiveTab] = useState('related'); // 'related' | 'queue'
  const [videoError, setVideoError] = useState(false);

  // Reset rate & error when switching video
  useEffect(() => {
    setPlaybackRate(1);
    setVideoError(false);
    if (videoRef.current) {
      videoRef.current.playbackRate = 1;
    }
  }, [video?.id]);

  // Lock body scroll & bind keyboard shortcuts while modal is open
  useEffect(() => {
    if (!video) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onPrev();
      else if (e.key === 'ArrowLeft') onNext();
      else if (e.key.toLowerCase() === 'f') handleFullscreen();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [video, onClose, onNext, onPrev]);

  const handleFullscreen = () => {
    const target = videoRef.current || stageRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    } else if (target.webkitEnterFullscreen) {
      target.webkitEnterFullscreen();
    }
  };

  const cyclePlaybackRate = () => {
    const currentIdx = PLAYBACK_RATES.indexOf(playbackRate);
    const nextRate = PLAYBACK_RATES[(currentIdx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(nextRate);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
    }
  };

  if (!video) return null;

  const title = getVideoTitle(video, language);
  const description = getVideoDescription(video, language);

  return (
    <AnimatePresence>
      <motion.div
        key="video-player-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 lg:p-6 overflow-y-auto"
      >
        <motion.div
          key={video.id}
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-6xl min-h-screen sm:min-h-0 sm:max-h-[92vh] bg-surface sm:rounded-3xl border-0 sm:border border-border shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Top Modal Header */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-border flex items-center justify-between gap-3 bg-surface shrink-0">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <Film className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-text truncate">{title}</h2>
                <p className="text-[11px] text-textSecondary truncate">
                  {translateVideoCategory(video.category, language)}
                  {video.subCategory
                    ? ` · ${translateVideoCategory(video.subCategory, language)}`
                    : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'ar' ? 'إغلاق المشغل' : 'Close player'}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-card border border-border text-textSecondary hover:text-text hover:border-primary/40 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Split Body: Cinema Stage + Related/Queue Sidebar */}
          <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
            {/* Video Stage & Metadata */}
            <div className="lg:col-span-8 flex flex-col bg-bg">
              {/* Theatre Stage */}
              <div
                ref={stageRef}
                className="relative bg-black flex items-center justify-center p-2 sm:p-4 min-h-[320px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden"
              >
                {/* Ambient blurred glow behind vertical video */}
                <img
                  src={video.thumbnailUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-25 scale-110 pointer-events-none"
                />

                {videoError ? (
                  <div className="relative z-10 text-center p-6 max-w-md space-y-3 text-white">
                    <p className="text-sm font-bold">
                      {language === 'ar'
                        ? 'تعذّر تشغيل الفيديو حالياً'
                        : 'Unable to load this video right now'}
                    </p>
                    <p className="text-xs text-white/70">
                      {language === 'ar'
                        ? 'تأكد من تشغيل الخادم الخلفي (Backend) على المنفذ 5000 ثم أعد المحاولة.'
                        : 'Ensure the backend server is running on port 5000 and retry.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setVideoError(false)}
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                    >
                      {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                    </button>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    key={video.videoUrl}
                    src={video.videoUrl}
                    poster={video.thumbnailUrl}
                    controls
                    autoPlay={false}
                    preload="metadata"
                    playsInline
                    onEnded={onNext}
                    onError={() => setVideoError(true)}
                    className="relative z-10 max-h-[64vh] sm:max-h-[62vh] w-auto max-w-full rounded-xl shadow-2xl bg-black"
                  >
                    {language === 'ar'
                      ? 'متصفحك لا يدعم تشغيل الفيديو.'
                      : 'Your browser does not support HTML5 video.'}
                  </video>
                )}
              </div>

              {/* Player Action Toolbar */}
              <div className="px-4 sm:px-6 py-3.5 bg-surface border-y border-border flex flex-wrap items-center justify-between gap-2.5">
                {/* Prev / Next Navigation */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onPrev}
                    className="min-h-[40px] px-3.5 rounded-xl bg-card border border-border text-xs font-bold text-text hover:border-primary/50 hover:text-primary flex items-center gap-1.5 transition-colors"
                  >
                    <SkipBack className="w-4 h-4 rtl:rotate-180" />
                    <span>{pickLang(language, 'السابق', 'Previous', 'Önceki')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    className="min-h-[40px] px-3.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 flex items-center gap-1.5 transition-opacity shadow-sm"
                  >
                    <span>{pickLang(language, 'التالي', 'Next', 'Sonraki')}</span>
                    <SkipForward className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

                {/* Speed, Fullscreen, Favorite, Queue */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cyclePlaybackRate}
                    title={pickLang(language, 'سرعة التشغيل', 'Playback speed', 'Oynatma hızı')}
                    className="min-h-[40px] px-3 rounded-xl bg-card border border-border text-xs font-bold text-text hover:border-primary/40 flex items-center gap-1.5 tabular-nums"
                  >
                    <Gauge className="w-3.5 h-3.5 text-primary" />
                    <span>{playbackRate}x</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    title={pickLang(language, 'ملء الشاشة', 'Fullscreen', 'Tam Ekran')}
                    className="min-h-[40px] px-3 rounded-xl bg-card border border-border text-xs font-bold text-text hover:border-primary/40 flex items-center gap-1.5"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {pickLang(language, 'ملء الشاشة', 'Fullscreen', 'Tam Ekran')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(video.id)}
                    aria-label={language === 'ar' ? 'المفضلة' : 'Favorite'}
                    className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      isFavorite
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-500'
                        : 'bg-card border-border text-textSecondary hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToQueue(video.id)}
                    aria-label={language === 'ar' ? 'إضافة لقائمة التشغيل' : 'Add to queue'}
                    className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      isInQueue
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                        : 'bg-card border-border text-textSecondary hover:text-primary'
                    }`}
                  >
                    {isInQueue ? <Check className="w-4 h-4" /> : <ListPlus className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Description & Technical Specs */}
              <div className="p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs text-textSecondary tabular-nums">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-text">
                    <Eye className="w-3.5 h-3.5 text-primary" />
                    {formatViews(video.views, language)}{' '}
                    {pickLang(language, 'مشاهدة', 'views', 'görüntüleme')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDuration(video.duration)}
                  </span>
                  {video.resolution && <span>{video.resolution}</span>}
                  {video.fps && <span>{video.fps}fps</span>}
                  {video.fileSizeMB && <span>{formatFileSize(video.fileSizeMB)}</span>}
                  {video.createdAt && <span>{formatVideoDate(video.createdAt, language)}</span>}
                </div>

                <p className="text-xs sm:text-sm text-textSecondary leading-relaxed max-w-prose">
                  {description}
                </p>

                {Array.isArray(video.tags) && video.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {video.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-card border border-border text-[11px] font-medium text-textSecondary"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar (Desktop) / Bottom Section (Mobile): Related & Queue */}
            <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-border bg-surface flex flex-col">
              {/* Tab Switcher */}
              <div className="p-3 border-b border-border flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('related')}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'related'
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-card text-textSecondary hover:text-text'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{pickLang(language, 'فيديوهات مرتبطة', 'Related', 'Benzer Videolar')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('queue')}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'queue'
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-card text-textSecondary hover:text-text'
                  }`}
                >
                  <span>
                    {pickLang(language, 'قائمة التشغيل', 'Up Next', 'Sırada')} ({queueVideos.length})
                  </span>
                </button>
              </div>

              {/* List */}
              <div className="p-3 space-y-2.5 overflow-y-auto max-h-[380px] lg:max-h-none flex-1">
                {(activeTab === 'related' ? relatedVideos : queueVideos).length === 0 ? (
                  <div className="py-10 text-center text-xs text-textSecondary">
                    {activeTab === 'queue'
                      ? pickLang(
                          language,
                          'قائمة التشغيل فارغة حالياً. أضف فيديوهات من أي بطاقة.',
                          'Your queue is empty. Add videos from any card.',
                          'Oynatma sırası boş. Herhangi bir karttan video ekleyebilirsiniz.'
                        )
                      : pickLang(
                          language,
                          'لا توجد فيديوهات مرتبطة.',
                          'No related videos found.',
                          'Benzer video bulunamadı.'
                        )}
                  </div>
                ) : (
                  (activeTab === 'related' ? relatedVideos : queueVideos).map((item) => {
                    const itemTitle = getVideoTitle(item, language);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectVideo(item)}
                        className="group w-full flex items-center gap-3 p-2 rounded-xl bg-bg/70 hover:bg-card border border-border/70 hover:border-primary/40 transition-all text-start"
                      >
                        <div className="relative w-16 h-20 shrink-0 rounded-lg overflow-hidden bg-black">
                          <img
                            src={item.thumbnailUrl}
                            alt={itemTitle}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-4 h-4 text-white fill-current" />
                          </span>
                          <span className="absolute bottom-1 end-1 px-1 py-0.5 rounded bg-black/80 text-white text-[9px] font-bold tabular-nums">
                            {formatDuration(item.duration)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <h4 className="text-xs font-bold text-text group-hover:text-primary line-clamp-2 leading-snug">
                            {itemTitle}
                          </h4>
                          <p className="text-[10px] text-textSecondary truncate">
                            {translateVideoCategory(item.category, language)}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
