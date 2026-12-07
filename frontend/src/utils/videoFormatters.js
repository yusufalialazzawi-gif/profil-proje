/**
 * videoFormatters.js — Pure formatting helpers for durations, view counts, file sizes, and dates.
 */

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function formatViews(views, language = 'ar') {
  const n = Number(views) || 0;
  if (n >= 1000000) {
    return `${(n / 1000000).toFixed(1)}M`;
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}K`;
  }
  return language === 'ar' ? n.toLocaleString('ar-EG') : n.toLocaleString('en-US');
}

export function formatVideoDate(dateValue, language = 'ar') {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';

  const locale = language === 'ar' ? 'ar-SA' : language === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatFileSize(sizeMB) {
  if (!sizeMB || Number.isNaN(Number(sizeMB))) return '';
  return `${Number(sizeMB).toFixed(1)} MB`;
}

export function getVideoTitle(video, language = 'ar') {
  if (!video) return '';
  if (language === 'ar') return video.titleAr || video.titleEn || video.titleTr || '';
  if (language === 'tr') return video.titleTr || video.titleEn || video.titleAr || '';
  return video.titleEn || video.titleAr || video.titleTr || '';
}

export function getVideoDescription(video, language = 'ar') {
  if (!video) return '';
  if (language === 'ar') return video.descriptionAr || video.descriptionEn || video.descriptionTr || '';
  if (language === 'tr') return video.descriptionTr || video.descriptionEn || video.descriptionAr || '';
  return video.descriptionEn || video.descriptionAr || video.descriptionTr || '';
}

export function normalizeVideoRecord(raw) {
  if (!raw) return null;
  let parsedTags = [];
  if (Array.isArray(raw.tags)) {
    parsedTags = raw.tags;
  } else if (typeof raw.tags === 'string') {
    try {
      const parsed = JSON.parse(raw.tags);
      if (Array.isArray(parsed)) parsedTags = parsed;
    } catch {
      parsedTags = [];
    }
  }

  return {
    ...raw,
    id: raw.id,
    titleAr: raw.titleAr || raw.titleEn || '',
    titleEn: raw.titleEn || raw.titleAr || '',
    titleTr: raw.titleTr || raw.titleEn || '',
    descriptionAr: raw.descriptionAr || raw.descriptionEn || '',
    descriptionEn: raw.descriptionEn || raw.descriptionAr || '',
    descriptionTr: raw.descriptionTr || raw.descriptionEn || '',
    category: raw.category || 'الموشن جرافيك والإعلانات',
    subCategory: raw.subCategory || null,
    duration: Number(raw.duration) || 0,
    views: Number(raw.views) || 0,
    isFeatured: Boolean(raw.isFeatured),
    tags: parsedTags,
    fileSizeMB: raw.fileSizeMB ? Number(raw.fileSizeMB) : null,
    resolution: raw.resolution || '1080x1920',
    fps: raw.fps ? Number(raw.fps) : 60,
    aspectRatio: raw.aspectRatio || '9:16',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}
