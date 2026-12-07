/**
 * VideoIndexMap — Hash Map wrapper for O(1) average-case video lookup by ID or URL.
 *
 * Complexity:
 * - Build / rebuild from N videos: Time O(n), Space O(n)
 * - getById(id):                   Time O(1) avg (O(n) worst hash collision), Space O(1)
 * - getByUrl(url):                 Time O(1) avg, Space O(1)
 * - has(id):                       Time O(1) avg, Space O(1)
 * - upsert(video):                 Time O(1) avg, Space O(1)
 */
export class VideoIndexMap {
  constructor(videos = []) {
    this._byId = new Map();
    this._byUrl = new Map();
    if (Array.isArray(videos) && videos.length > 0) {
      this.rebuild(videos);
    }
  }

  rebuild(videos = []) {
    this._byId.clear();
    this._byUrl.clear();
    for (let i = 0; i < videos.length; i += 1) {
      const video = videos[i];
      if (!video || !video.id) continue;
      this._byId.set(video.id, video);
      if (video.videoUrl) {
        this._byUrl.set(video.videoUrl.trim().toLowerCase(), video);
      }
    }
    return this;
  }

  getById(id) {
    if (!id) return null;
    return this._byId.get(id) || null;
  }

  getByUrl(url) {
    if (!url) return null;
    return this._byUrl.get(url.trim().toLowerCase()) || null;
  }

  has(id) {
    return this._byId.has(id);
  }

  upsert(video) {
    if (!video || !video.id) return;
    this._byId.set(video.id, video);
    if (video.videoUrl) {
      this._byUrl.set(video.videoUrl.trim().toLowerCase(), video);
    }
  }

  get size() {
    return this._byId.size;
  }

  values() {
    return Array.from(this._byId.values());
  }
}
