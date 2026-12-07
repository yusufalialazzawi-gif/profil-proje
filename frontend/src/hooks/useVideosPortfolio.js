import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchPortfolioVideos, recordVideoView } from '../services/videoService';
import { VideoIndexMap } from '../dataStructures/VideoIndexMap';
import { VideoFavoritesSet } from '../dataStructures/VideoFavoritesSet';
import { PlaylistQueue } from '../dataStructures/PlaylistQueue';
import { CategoryTree } from '../dataStructures/CategoryTree';
import {
  searchVideos,
  sortVideos,
  filterByCategoryTree,
  extractFeaturedVideos,
  getRelatedVideos,
  paginateVideos,
} from '../algorithms/videoAlgorithms';

const PAGE_SIZE = 12;

/**
 * useVideosPortfolio — Encapsulates all state, data structures, and algorithms for the Videos page.
 */
export function useVideosPortfolio(language = 'ar') {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter / View State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [page, setPage] = useState(1);

  // Player & Queue State
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [favoritesVersion, setFavoritesVersion] = useState(0);
  const [queueVersion, setQueueVersion] = useState(0);

  // Persistent Data Structures
  const favoritesSet = useMemo(() => new VideoFavoritesSet(), []);
  const playlistQueue = useMemo(() => new PlaylistQueue(), []);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { videos: fetched } = await fetchPortfolioVideos();
      setVideos(fetched);
    } catch (err) {
      setError(err?.message || 'تعذّر تحميل قائمة الفيديوهات.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedCategoryKey, sortBy, onlyFavorites]);

  // 1. O(1) Hash Map index by ID
  const videoIndexMap = useMemo(() => new VideoIndexMap(videos), [videos]);

  // 2. Hierarchical Category Tree
  const categoryTree = useMemo(
    () => CategoryTree.buildFromVideos(videos, language === 'ar' ? 'جميع الفيديوهات' : language === 'tr' ? 'Tüm Videolar' : 'All Videos'),
    [videos, language]
  );

  // 3. Featured Videos (extracted & ranked)
  const featuredVideos = useMemo(() => extractFeaturedVideos(videos, 6), [videos]);

  // 4. Latest Videos (sorted by createdAt desc)
  const latestVideos = useMemo(() => sortVideos(videos, 'latest').slice(0, 4), [videos]);

  // 5. Full filtered + searched + sorted pipeline
  const filteredVideos = useMemo(() => {
    let working = filterByCategoryTree(videos, categoryTree, selectedCategoryKey);

    if (onlyFavorites) {
      working = working.filter((v) => favoritesSet.has(v.id));
    }

    if (searchQuery.trim()) {
      working = searchVideos(working, searchQuery);
      // If user explicitly chose a non-default sort, apply it; otherwise preserve search relevance
      if (sortBy !== 'latest') {
        working = sortVideos(working, sortBy);
      }
    } else {
      working = sortVideos(working, sortBy);
    }

    return working;
  }, [videos, categoryTree, selectedCategoryKey, onlyFavorites, searchQuery, sortBy, favoritesSet, favoritesVersion]);

  // 6. Paginated view slice
  const pagination = useMemo(() => paginateVideos(filteredVideos, page, PAGE_SIZE), [filteredVideos, page]);

  // Active video via O(1) Hash Map lookup
  const activeVideo = useMemo(() => videoIndexMap.getById(activeVideoId), [videoIndexMap, activeVideoId]);

  // Related videos for the active video
  const relatedVideos = useMemo(
    () => (activeVideo ? getRelatedVideos(activeVideo, videos, 5) : []),
    [activeVideo, videos]
  );

  // Resolved queue video objects via O(1) Hash Map lookups
  const queueVideos = useMemo(() => {
    const ids = playlistQueue.toArray();
    const resolved = [];
    for (let i = 0; i < ids.length; i += 1) {
      const vid = videoIndexMap.getById(ids[i]);
      if (vid) resolved.push(vid);
    }
    return resolved;
  }, [playlistQueue, videoIndexMap, queueVersion]);

  // Favorite IDs snapshot for O(1) lookups in memoized cards
  const favoriteIdsSet = useMemo(() => new Set(favoritesSet.toArray()), [favoritesSet, favoritesVersion]);
  const queueIdsSet = useMemo(() => new Set(playlistQueue.toArray()), [playlistQueue, queueVersion]);

  // Actions
  const openVideo = useCallback(
    (videoOrId) => {
      const id = typeof videoOrId === 'string' ? videoOrId : videoOrId?.id;
      if (!id) return;
      setActiveVideoId(id);

      // Increment view count optimistically + persist to backend
      setVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, views: (v.views || 0) + 1 } : v))
      );
      recordVideoView(id);
    },
    []
  );

  const closeVideo = useCallback(() => {
    setActiveVideoId(null);
  }, []);

  const playNextVideo = useCallback(() => {
    // 1. Prioritize Up-Next Queue (FIFO dequeue)
    if (!playlistQueue.isEmpty()) {
      const nextId = playlistQueue.dequeue();
      setQueueVersion((v) => v + 1);
      if (nextId && videoIndexMap.has(nextId)) {
        openVideo(nextId);
        return;
      }
    }
    // 2. Otherwise advance through current filtered list
    const list = filteredVideos.length > 0 ? filteredVideos : videos;
    if (list.length === 0) return;
    const idx = list.findIndex((v) => v.id === activeVideoId);
    const nextIdx = idx >= 0 ? (idx + 1) % list.length : 0;
    openVideo(list[nextIdx].id);
  }, [playlistQueue, videoIndexMap, filteredVideos, videos, activeVideoId, openVideo]);

  const playPrevVideo = useCallback(() => {
    const list = filteredVideos.length > 0 ? filteredVideos : videos;
    if (list.length === 0) return;
    const idx = list.findIndex((v) => v.id === activeVideoId);
    const prevIdx = idx >= 0 ? (idx - 1 + list.length) % list.length : 0;
    openVideo(list[prevIdx].id);
  }, [filteredVideos, videos, activeVideoId, openVideo]);

  const toggleFavorite = useCallback(
    (id) => {
      favoritesSet.toggle(id);
      setFavoritesVersion((v) => v + 1);
    },
    [favoritesSet]
  );

  const enqueueVideo = useCallback(
    (id) => {
      const added = playlistQueue.enqueue(id);
      if (added) setQueueVersion((v) => v + 1);
      return added;
    },
    [playlistQueue]
  );

  const removeFromQueue = useCallback(
    (id) => {
      const removed = playlistQueue.remove(id);
      if (removed) setQueueVersion((v) => v + 1);
    },
    [playlistQueue]
  );

  const clearQueue = useCallback(() => {
    playlistQueue.clear();
    setQueueVersion((v) => v + 1);
  }, [playlistQueue]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryKey('all');
    setSortBy('latest');
    setOnlyFavorites(false);
    setPage(1);
  }, []);

  const loadMore = useCallback(() => {
    setPage((p) => p + 1);
  }, []);

  const totalStats = useMemo(() => {
    let totalViews = 0;
    let totalSeconds = 0;
    for (let i = 0; i < videos.length; i += 1) {
      totalViews += videos[i].views || 0;
      totalSeconds += videos[i].duration || 0;
    }
    return {
      count: videos.length,
      totalViews,
      totalMinutes: Math.round(totalSeconds / 60),
      favoritesCount: favoriteIdsSet.size,
      queueCount: queueVideos.length,
    };
  }, [videos, favoriteIdsSet.size, queueVideos.length]);

  return {
    videos,
    loading,
    error,
    reload: loadVideos,
    // Derived structures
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
    // Controls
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
    // Actions
    openVideo,
    closeVideo,
    playNextVideo,
    playPrevVideo,
    toggleFavorite,
    enqueueVideo,
    removeFromQueue,
    clearQueue,
  };
}
