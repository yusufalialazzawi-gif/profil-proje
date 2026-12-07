import API from './api';
import { PROFILE_VIDEOS_CATALOG } from '../data/profileVideosCatalog';
import { normalizeVideoRecord } from '../utils/videoFormatters';
import { detectDuplicateVideos } from '../algorithms/videoAlgorithms';

/**
 * videoService.js — Clean service layer separating API fetching, normalization, and deduplication from UI.
 */
export async function fetchPortfolioVideos() {
  try {
    const res = await API.get('/videos/public');
    const rawList = Array.isArray(res.data) ? res.data : [];

    // Normalize and filter out any stale sample placeholder videos
    const validApiVideos = rawList
      .filter((v) => v && v.videoUrl && !v.videoUrl.includes('commondatastorage.googleapis.com'))
      .map(normalizeVideoRecord);

    if (validApiVideos.length > 0) {
      const { unique } = detectDuplicateVideos(validApiVideos);
      return { videos: unique, source: 'api' };
    }
  } catch {
    // Graceful fallback to real local catalog if API is temporarily unreachable
  }

  const normalizedFallback = PROFILE_VIDEOS_CATALOG.map(normalizeVideoRecord);
  const { unique } = detectDuplicateVideos(normalizedFallback);
  return { videos: unique, source: 'catalog' };
}

export async function recordVideoView(videoId) {
  if (!videoId || String(videoId).startsWith('pv-')) return null;
  try {
    const res = await API.post(`/videos/public/${videoId}/view`);
    return res.data;
  } catch {
    return null;
  }
}
