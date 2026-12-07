import React, { memo, useContext } from 'react';
import {
  Search,
  X,
  LayoutGrid,
  List,
  Heart,
  ListVideo,
  ArrowUpDown,
} from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang } from '../../utils/i18n';

/**
 * VideoControlsBar — Fast search, sort selector, Grid/List toggle, Favorites filter, and Queue trigger.
 */
const VideoControlsBar = memo(function VideoControlsBar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onlyFavorites,
  onToggleOnlyFavorites,
  favoritesCount,
  queueCount,
  onOpenQueue,
  resultsCount,
}) {
  const { language } = useContext(LanguageContext);

  const sortOptions = [
    { value: 'latest', labelAr: 'الأحدث أولاً', labelEn: 'Newest First', labelTr: 'En Yeni' },
    { value: 'mostViewed', labelAr: 'الأكثر مشاهدة', labelEn: 'Most Viewed', labelTr: 'En Çok İzlenen' },
    { value: 'featured', labelAr: 'المميزة أولاً', labelEn: 'Featured First', labelTr: 'Öne Çıkanlar' },
    { value: 'longest', labelAr: 'الأطول مدة', labelEn: 'Longest Duration', labelTr: 'En Uzun' },
    { value: 'shortest', labelAr: 'الأقصر مدة', labelEn: 'Shortest Duration', labelTr: 'En Kısa' },
    { value: 'oldest', labelAr: 'الأقدم أولاً', labelEn: 'Oldest First', labelTr: 'En Eski' },
  ];

  const getSortLabel = (opt) =>
    language === 'ar' ? opt.labelAr : language === 'tr' ? opt.labelTr : opt.labelEn;

  return (
    <div className="sticky top-[68px] z-30 rounded-2xl bg-surface/90 backdrop-blur-xl border border-border p-3 sm:p-3.5 shadow-sm space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-textSecondary absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'ابحث بعنوان الفيديو، الموضوع، أو التصنيف...'
                : language === 'tr'
                  ? 'Video başlığı, konu veya kategori ara...'
                  : 'Search videos by title, topic, or tag...'
            }
            className="w-full min-h-[44px] ps-10 pe-9 rounded-xl bg-bg border border-border text-sm text-text placeholder:text-textSecondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={language === 'ar' ? 'مسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-lg text-textSecondary hover:text-text hover:bg-card"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort + Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sort Dropdown */}
          <div className="relative flex-1 sm:flex-none">
            <ArrowUpDown className="w-3.5 h-3.5 text-textSecondary absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label={language === 'ar' ? 'ترتيب الفيديوهات' : 'Sort videos'}
              className="w-full sm:w-auto min-h-[44px] ps-9 pe-8 rounded-xl bg-bg border border-border text-xs sm:text-sm font-semibold text-text focus:outline-none focus:border-primary cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {getSortLabel(opt)}
                </option>
              ))}
            </select>
          </div>

          {/* Favorites Toggle */}
          <button
            type="button"
            onClick={onToggleOnlyFavorites}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
              onlyFavorites
                ? 'bg-rose-500 border-rose-500 text-white shadow-sm'
                : 'bg-bg border-border text-textSecondary hover:text-text hover:border-primary/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">
              {pickLang(language, 'المفضلة', 'Favorites', 'Favoriler')}
            </span>
            <span className="tabular-nums">({favoritesCount})</span>
          </button>

          {/* Playlist Queue Button */}
          <button
            type="button"
            onClick={onOpenQueue}
            className="min-h-[44px] px-3.5 rounded-xl bg-bg border border-border text-xs font-bold text-text hover:border-primary/50 hover:text-primary flex items-center gap-1.5 transition-colors"
          >
            <ListVideo className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">
              {pickLang(language, 'قائمة التشغيل', 'Queue', 'Oynatma Sırası')}
            </span>
            {queueCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-extrabold tabular-nums">
                {queueCount}
              </span>
            )}
          </button>

          {/* Grid / List View Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-bg border border-border">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label={language === 'ar' ? 'عرض شبكة' : 'Grid view'}
              className={`min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-textSecondary hover:text-text'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label={language === 'ar' ? 'عرض قائمة' : 'List view'}
              className={`min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'list'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-textSecondary hover:text-text'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Subtle status line */}
      <div className="flex items-center justify-between text-[11px] text-textSecondary px-1">
        <span className="tabular-nums">
          {language === 'ar'
            ? `عرض ${resultsCount} فيديو`
            : language === 'tr'
              ? `${resultsCount} video gösteriliyor`
              : `Showing ${resultsCount} videos`}
        </span>
        <span className="hidden sm:inline">
          {pickLang(
            language,
            'تشغيل فوري عند الطلب · بدون تحميل مسبق',
            'Lazy-loaded on demand · Zero pre-buffering',
            'İsteğe bağlı anında oynatma · Ön yüklemesiz'
          )}
        </span>
      </div>
    </div>
  );
});

export default VideoControlsBar;
