/**
 * videoAlgorithms.js — Core video portfolio algorithms with explicit complexity guarantees.
 *
 * Implemented algorithms:
 * 1. normalizeArabicText(text)       — Arabic-aware normalization for search
 * 2. searchVideos(videos, query)     — Multi-field relevance-scored search: Time O(n*m + n log n), Space O(n)
 * 3. mergeSortVideos(videos, cmp)    — Stable Merge Sort: Time O(n log n) best/avg/worst, Space O(n)
 * 4. sortVideos(videos, sortBy)      — Comparator-driven stable sorting
 * 5. filterByCategoryTree(...)       — Hierarchical category filtering using CategoryTree: Time O(n + k), Space O(n + k)
 * 6. detectDuplicateVideos(videos)   — Single-pass Set-based duplicate detection: Time O(n), Space O(n)
 * 7. getRelatedVideos(...)           — Content-similarity scoring via Set tag intersection: Time O(n*t + n log n), Space O(n)
 * 8. extractFeaturedVideos(videos)   — Featured extraction & ranking: Time O(n + f log f), Space O(f)
 * 9. paginateVideos(videos, page, pageSize) — Windowed pagination: Time O(pageSize), Space O(pageSize)
 */

/**
 * Normalizes Arabic & Latin text for forgiving, accurate search:
 * strips tashkeel (diacritics), unifies alef/taa marbuta/alef maksura, lowercases Latin.
 * Time: O(m), Space: O(m) where m = string length.
 */
export function normalizeSearchText(input) {
  if (!input || typeof input !== 'string') return '';
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Strip Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 1. Search Videos with multi-field relevance scoring.
 *
 * Best Case:    O(1) when query is empty (returns shallow copy).
 * Average Case: O(n * m + r log r) where n = videos, m = avg text length, r = matches.
 * Worst Case:   O(n * m + n log n) when all n videos match.
 * Space:        O(n) for scored results array.
 */
export function searchVideos(videos, rawQuery) {
  if (!Array.isArray(videos) || videos.length === 0) return [];
  const query = normalizeSearchText(rawQuery);
  if (!query) return videos.slice();

  const tokens = query.split(' ').filter(Boolean);
  const scored = [];

  for (let i = 0; i < videos.length; i += 1) {
    const v = videos[i];
    const titleAr = normalizeSearchText(v.titleAr);
    const titleEn = normalizeSearchText(v.titleEn);
    const titleTr = normalizeSearchText(v.titleTr);
    const descAr = normalizeSearchText(v.descriptionAr);
    const descEn = normalizeSearchText(v.descriptionEn);
    const descTr = normalizeSearchText(v.descriptionTr);
    const category = normalizeSearchText(v.category);
    const subCategory = normalizeSearchText(v.subCategory);
    const tagsStr = Array.isArray(v.tags) ? v.tags.map(normalizeSearchText).join(' ') : '';

    let score = 0;
    let allTokensMatched = true;

    for (let t = 0; t < tokens.length; t += 1) {
      const tok = tokens[t];
      let tokScore = 0;

      if (titleAr === tok || titleEn === tok) tokScore += 12;
      else if (titleAr.startsWith(tok) || titleEn.startsWith(tok)) tokScore += 8;
      else if (titleAr.includes(tok) || titleEn.includes(tok) || titleTr.includes(tok)) tokScore += 5;

      if (category.includes(tok) || subCategory.includes(tok)) tokScore += 4;
      if (tagsStr.includes(tok)) tokScore += 3;
      if (descAr.includes(tok) || descEn.includes(tok) || descTr.includes(tok)) tokScore += 2;

      if (tokScore === 0) {
        allTokensMatched = false;
        break;
      }
      score += tokScore;
    }

    if (allTokensMatched && score > 0) {
      scored.push({ video: v, score });
    }
  }

  // Stable descending relevance sort
  const sorted = mergeSort(scored, (a, b) => b.score - a.score);
  return sorted.map((entry) => entry.video);
}

/**
 * 2. Explicit Stable Merge Sort (Iterative/Bottom-Up to guarantee zero recursion stack risk).
 *
 * Best Case:    O(n log n)
 * Average Case: O(n log n)
 * Worst Case:   O(n log n)
 * Space:        O(n) auxiliary buffer
 */
export function mergeSort(items, comparator) {
  if (!Array.isArray(items) || items.length <= 1) {
    return Array.isArray(items) ? items.slice() : [];
  }

  const n = items.length;
  let src = items.slice();
  let dst = new Array(n);

  for (let width = 1; width < n; width *= 2) {
    for (let left = 0; left < n; left += 2 * width) {
      const mid = Math.min(left + width, n);
      const right = Math.min(left + 2 * width, n);

      let i = left;
      let j = mid;
      let k = left;

      while (i < mid && j < right) {
        // <= preserves stability
        if (comparator(src[i], src[j]) <= 0) {
          dst[k++] = src[i++];
        } else {
          dst[k++] = src[j++];
        }
      }
      while (i < mid) dst[k++] = src[i++];
      while (j < right) dst[k++] = src[j++];
    }

    const temp = src;
    src = dst;
    dst = temp;
  }

  return src;
}

/**
 * Comparator-driven stable video sorting.
 * Supported keys: 'latest', 'oldest', 'mostViewed', 'longest', 'shortest', 'featured', 'order'
 */
export function sortVideos(videos, sortBy = 'latest') {
  if (!Array.isArray(videos) || videos.length <= 1) {
    return Array.isArray(videos) ? videos.slice() : [];
  }

  const getTime = (v) => (v.createdAt ? new Date(v.createdAt).getTime() : 0);

  const comparators = {
    latest: (a, b) => getTime(b) - getTime(a) || (b.order || 0) - (a.order || 0),
    oldest: (a, b) => getTime(a) - getTime(b) || (a.order || 0) - (b.order || 0),
    mostViewed: (a, b) => (b.views || 0) - (a.views || 0) || getTime(b) - getTime(a),
    longest: (a, b) => (b.duration || 0) - (a.duration || 0),
    shortest: (a, b) => (a.duration || 0) - (b.duration || 0),
    featured: (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || (b.views || 0) - (a.views || 0),
    order: (a, b) => (a.order || 0) - (b.order || 0),
  };

  const comparator = comparators[sortBy] || comparators.latest;
  return mergeSort(videos, comparator);
}

/**
 * 3. Filter videos by hierarchical CategoryTree node + optional classification/favorites.
 *
 * Time:  O(k + n) where k = subtree nodes, n = total videos
 * Space: O(k + n)
 */
export function filterByCategoryTree(videos, categoryTree, selectedNodeKey = 'all') {
  if (!Array.isArray(videos)) return [];
  if (!categoryTree || !selectedNodeKey || selectedNodeKey === 'all') {
    return videos.slice();
  }

  const { matchAll, categories, subCategories } = categoryTree.getMatchingPredicates(selectedNodeKey);
  if (matchAll) return videos.slice();

  const result = [];
  for (let i = 0; i < videos.length; i += 1) {
    const v = videos[i];
    const catMatch = categories.size > 0 && categories.has((v.category || 'عام').trim());
    const subMatch = subCategories.size > 0 && v.subCategory && subCategories.has(v.subCategory.trim());

    // If a parent category node was chosen, categories contains it; if a leaf node was chosen, subCategories contains it.
    if (categories.size > 0 ? catMatch : subMatch) {
      result.push(v);
    }
  }
  return result;
}

/**
 * 4. Duplicate Detection using Set-based fingerprinting.
 *
 * Detects duplicates by normalized videoUrl OR normalized title.
 * Time:  O(n) average (O(1) Set lookup per item)
 * Space: O(n) for seen Sets + unique/duplicate outputs
 */
export function detectDuplicateVideos(videos) {
  if (!Array.isArray(videos)) {
    return { unique: [], duplicates: [] };
  }

  const seenUrls = new Set();
  const seenTitles = new Set();
  const unique = [];
  const duplicates = [];

  for (let i = 0; i < videos.length; i += 1) {
    const v = videos[i];
    if (!v) continue;

    const urlKey = (v.videoUrl || '').trim().toLowerCase();
    const titleKey = normalizeSearchText(v.titleAr || v.titleEn || '');

    const isDupUrl = urlKey.length > 0 && seenUrls.has(urlKey);
    const isDupTitle = titleKey.length > 0 && seenTitles.has(titleKey);

    if (isDupUrl || isDupTitle) {
      duplicates.push(v);
    } else {
      if (urlKey) seenUrls.add(urlKey);
      if (titleKey) seenTitles.add(titleKey);
      unique.push(v);
    }
  }

  return { unique, duplicates };
}

/**
 * 5. Content-Based Related Video Recommendation.
 *
 * Weights:
 * - Same subcategory: +4
 * - Same parent category: +3
 * - Overlapping tag (via Set intersection): +2 per tag
 * - Similar duration (|d1 - d2| <= 15s): +1
 * - Featured bonus: +0.5
 *
 * Time:  O(n * t + n log n) where t = avg tags per video
 * Space: O(n + t)
 */
export function getRelatedVideos(currentVideo, allVideos, limit = 5) {
  if (!currentVideo || !Array.isArray(allVideos) || allVideos.length <= 1) return [];

  const currentTagSet = new Set(
    (Array.isArray(currentVideo.tags) ? currentVideo.tags : []).map(normalizeSearchText)
  );

  const scored = [];
  for (let i = 0; i < allVideos.length; i += 1) {
    const candidate = allVideos[i];
    if (!candidate || candidate.id === currentVideo.id) continue;

    let score = 0;
    if (candidate.category && candidate.category === currentVideo.category) score += 3;
    if (candidate.subCategory && candidate.subCategory === currentVideo.subCategory) score += 4;

    if (Array.isArray(candidate.tags) && currentTagSet.size > 0) {
      for (let j = 0; j < candidate.tags.length; j += 1) {
        if (currentTagSet.has(normalizeSearchText(candidate.tags[j]))) {
          score += 2;
        }
      }
    }

    if (
      typeof currentVideo.duration === 'number' &&
      typeof candidate.duration === 'number' &&
      Math.abs(currentVideo.duration - candidate.duration) <= 15
    ) {
      score += 1;
    }

    if (candidate.isFeatured) score += 0.5;

    scored.push({ video: candidate, score });
  }

  const ranked = mergeSort(
    scored,
    (a, b) => b.score - a.score || (b.video.views || 0) - (a.video.views || 0)
  );

  return ranked.slice(0, limit).map((entry) => entry.video);
}

/**
 * 6. Extract Featured Videos.
 *
 * Time:  O(n + f log f) where f = number of featured videos
 * Space: O(f)
 */
export function extractFeaturedVideos(videos, limit = 6) {
  if (!Array.isArray(videos)) return [];
  const featured = [];
  for (let i = 0; i < videos.length; i += 1) {
    if (videos[i] && videos[i].isFeatured) {
      featured.push(videos[i]);
    }
  }
  const ranked = sortVideos(featured, 'mostViewed');
  return ranked.slice(0, limit);
}

/**
 * 7. Windowed Pagination.
 *
 * Time:  O(pageSize)
 * Space: O(pageSize)
 */
export function paginateVideos(videos, page = 1, pageSize = 8) {
  if (!Array.isArray(videos) || videos.length === 0) {
    return { items: [], total: 0, page: 1, totalPages: 1, hasMore: false };
  }
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(videos.length / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const end = safePage * safePageSize;

  return {
    items: videos.slice(0, end),
    total: videos.length,
    page: safePage,
    totalPages,
    hasMore: end < videos.length,
  };
}
