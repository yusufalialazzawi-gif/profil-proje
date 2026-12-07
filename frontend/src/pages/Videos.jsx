import React, { useEffect, useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Clock, Film, Play, ChevronDown } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { useVideosPortfolio } from '../hooks/useVideosPortfolio';
import FeaturedVideosSection from '../components/videos/FeaturedVideosSection';
import VideoControlsBar from '../components/videos/VideoControlsBar';
import CategorySidebar from '../components/videos/CategorySidebar';
import VideoCard from '../components/videos/VideoCard';
import VideoPlayerModal from '../components/videos/VideoPlayerModal';
import PlaylistDrawer from '../components/videos/PlaylistDrawer';
import {
  VideoGridSkeleton,
  VideoEmptyState,
  VideoErrorState,
} from '../components/videos/VideoSkeletons';
import { formatDuration, formatViews, getVideoTitle } from '../utils/videoFormatters';
import { pickLang, translateVideoCategory } from '../utils/i18n';

export default function Videos() {
  const { language } = useContext(LanguageContext);
  const [queueDrawerOpen, setQueueDrawerOpen] = useState(false);

  const {
    loading,
    error,
    reload,
    categoryTree,
    featuredVideos,
    latestVideos,
    filteredVideos,
    pagination,
    activeVideo,
    relatedVideos,
    queueVideos,
    favoriteIdsSet,
    queueIdsSet,
    totalStats,
    searchQuery,
    setSearchQuery,
    selectedCategoryKey,
    setSelectedCategoryKey,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    onlyFavorites,
    setOnlyFavorites,
    resetFilters,
    loadMore,
    openVideo,
    closeVideo,
    playNextVideo,
    playPrevVideo,
    toggleFavorite,
    enqueueVideo,
    removeFromQueue,
    clearQueue,
  } = useVideosPortfolio(language);

  useEffect(() => {
    API.post('/analytics/track', { path: '/videos' }).catch(() => {});
  }, []);

  const isFiltering =
    Boolean(searchQuery.trim()) || selectedCategoryKey !== 'all' || onlyFavorites;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-12"
    >
      {/* Editorial Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-7">
        <div className="space-y-2.5 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight leading-tight">
            {language === 'ar'
              ? 'معرض الفيديوهات والموشن جرافيك'
              : language === 'tr'
                ? 'Video & Hareketli Grafik Portföyü'
                : 'Video & Motion Graphics Portfolio'}
          </h1>
          <p className="text-sm sm:text-base text-textSecondary leading-relaxed max-w-prose">
            {language === 'ar'
              ? 'مجموعة أعمالي الأصلية في المونتاج والموشن جرافيك والشروحات التقنية بدقة 60 إطار/ثانية، مع عناية كاملة بنقاء الصوت ووضوح السرد البصري بدون موسيقى.'
              : language === 'tr'
                ? 'Temiz ses ve akıcı görsel anlatımla 60fps olarak hazırlanmış müziksiz video ve hareketli grafik çalışmalarım.'
                : 'Original 60fps motion graphics, reels, and technical explainers engineered with crisp visual storytelling and music-free audio.'}
          </p>
        </div>

        {/* Concise inline summary */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-textSecondary tabular-nums">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-primary" />
            <span className="font-bold text-text">{totalStats.count}</span>
            <span>{pickLang(language, 'فيديو أصلي', 'videos', 'özgün video')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span className="font-bold text-text">{totalStats.totalMinutes}</span>
            <span>{pickLang(language, 'دقيقة محتوى', 'min', 'dakika')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-text">{formatViews(totalStats.totalViews, language)}</span>
            <span>{pickLang(language, 'مشاهدة', 'views', 'görüntüleme')}</span>
          </div>
        </div>
      </header>

      {/* Error State */}
      {error && !loading && <VideoErrorState message={error} onRetry={reload} />}

      {/* Featured Videos Spotlight (shown when browsing normally) */}
      {!loading && !error && !isFiltering && featuredVideos.length > 0 && (
        <FeaturedVideosSection
          featuredVideos={featuredVideos}
          queueIdsSet={queueIdsSet}
          onPlay={openVideo}
          onAddToQueue={enqueueVideo}
        />
      )}

      {/* Latest Videos Strip (shown when browsing normally) */}
      {!loading && !error && !isFiltering && latestVideos.length > 0 && (
        <section className="space-y-4" aria-label={language === 'ar' ? 'أحدث الفيديوهات' : 'Latest Videos'}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
              {language === 'ar' ? 'أحدث الإصدارات' : language === 'tr' ? 'En Yeni Videolar' : 'Latest Videos'}
            </h2>
            <button
              type="button"
              onClick={() => setSortBy('latest')}
              className="text-xs font-bold text-primary hover:underline"
            >
              {pickLang(language, 'ترتيب بالأحدث', 'Sort by latest', 'En yeniye göre sırala')}
            </button>
          </div>

          <div className="flex lg:grid lg:grid-cols-4 gap-3.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 snap-x snap-mandatory">
            {latestVideos.map((vid) => {
              const title = getVideoTitle(vid, language);
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => openVideo(vid)}
                  className="group snap-start shrink-0 w-[235px] sm:w-[250px] lg:w-full flex items-center gap-3 p-3 rounded-2xl bg-surface border border-border hover:border-primary/50 transition-all text-start shadow-sm hover:shadow-md"
                >
                  <div className="relative w-16 h-20 shrink-0 rounded-xl overflow-hidden bg-black">
                    <img
                      src={vid.thumbnailUrl}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <Play className="w-4 h-4 text-white fill-current" />
                    </span>
                    <span className="absolute bottom-1 end-1 px-1 py-0.5 rounded bg-black/80 text-white text-[9px] font-bold tabular-nums">
                      {formatDuration(vid.duration)}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className="text-[10px] font-bold text-primary block truncate">
                      {translateVideoCategory(vid.category, language)}
                    </span>
                    <h3 className="text-xs font-bold text-text group-hover:text-primary line-clamp-2 leading-snug">
                      {title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Interactive Library: Sidebar Tree + Controls + Grid/List */}
      <section className="space-y-5" aria-label={pickLang(language, 'مكتبة الفيديوهات الكاملة', 'All Videos Library', 'Tüm Videolar')}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-text tracking-tight">
            {onlyFavorites
              ? pickLang(language, 'الفيديوهات المفضلة', 'Favorite Videos', 'Favori Videolar')
              : pickLang(language, 'جميع الأعمال', 'All Videos', 'Tüm Videolar')}
          </h2>
        </div>

        {/* Mobile Category Pill Strip (rendered inside CategorySidebar) + Desktop 2-Col */}
        <div className="flex flex-col lg:flex-row items-start gap-6">
          <CategorySidebar
            categoryTree={categoryTree}
            selectedCategoryKey={selectedCategoryKey}
            onSelectCategory={setSelectedCategoryKey}
          />

          <div className="flex-1 w-full min-w-0 space-y-5">
            <VideoControlsBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onlyFavorites={onlyFavorites}
              onToggleOnlyFavorites={() => setOnlyFavorites((prev) => !prev)}
              favoritesCount={totalStats.favoritesCount}
              queueCount={totalStats.queueCount}
              onOpenQueue={() => setQueueDrawerOpen(true)}
              resultsCount={filteredVideos.length}
            />

            {loading ? (
              <VideoGridSkeleton viewMode={viewMode} count={8} />
            ) : pagination.items.length === 0 ? (
              <VideoEmptyState onReset={resetFilters} />
            ) : (
              <>
                <div
                  className={
                    viewMode === 'list'
                      ? 'flex flex-col gap-4'
                      : 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5'
                  }
                >
                  {pagination.items.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      viewMode={viewMode}
                      isFavorite={favoriteIdsSet.has(video.id)}
                      isInQueue={queueIdsSet.has(video.id)}
                      onPlay={openVideo}
                      onToggleFavorite={toggleFavorite}
                      onAddToQueue={enqueueVideo}
                    />
                  ))}
                </div>

                {/* Pagination / Load More */}
                {pagination.hasMore && (
                  <div className="pt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      className="min-h-[46px] px-7 rounded-xl bg-surface border border-border hover:border-primary text-sm font-bold text-text hover:text-primary flex items-center gap-2 shadow-sm transition-all"
                    >
                      <span>
                        {pickLang(
                          language,
                          `عرض المزيد (${filteredVideos.length - pagination.items.length} متبقٍ)`,
                          `Load More (${filteredVideos.length - pagination.items.length} remaining)`,
                          `Daha Fazla Göster (${filteredVideos.length - pagination.items.length} kaldı)`
                        )}
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Pro Cinema Video Player Modal */}
      {activeVideo && (
        <VideoPlayerModal
          video={activeVideo}
          relatedVideos={relatedVideos}
          queueVideos={queueVideos}
          isFavorite={favoriteIdsSet.has(activeVideo.id)}
          isInQueue={queueIdsSet.has(activeVideo.id)}
          onClose={closeVideo}
          onSelectVideo={openVideo}
          onNext={playNextVideo}
          onPrev={playPrevVideo}
          onToggleFavorite={toggleFavorite}
          onAddToQueue={enqueueVideo}
        />
      )}

      {/* Playlist Queue Drawer */}
      <PlaylistDrawer
        isOpen={queueDrawerOpen}
        queueVideos={queueVideos}
        onClose={() => setQueueDrawerOpen(false)}
        onPlayVideo={openVideo}
        onRemoveFromQueue={removeFromQueue}
        onClearQueue={clearQueue}
      />
    </motion.div>
  );
}
