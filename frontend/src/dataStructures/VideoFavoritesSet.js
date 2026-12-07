/**
 * VideoFavoritesSet — Set-backed manager for favorite video IDs with duplicate prevention.
 *
 * Complexity:
 * - has(id):       Time O(1) avg, Space O(1)
 * - add(id):       Time O(1) avg, Space O(1)
 * - remove(id):    Time O(1) avg, Space O(1)
 * - toggle(id):    Time O(1) avg, Space O(1)
 * - toArray():     Time O(k), Space O(k) where k = number of favorites
 */
const DEFAULT_STORAGE_KEY = 'sayif_video_favorites_v1';

export class VideoFavoritesSet {
  constructor(initialIds = null, storageKey = DEFAULT_STORAGE_KEY) {
    this._storageKey = storageKey;
    this._set = new Set();

    if (Array.isArray(initialIds)) {
      for (const id of initialIds) {
        if (id) this._set.add(id);
      }
    } else {
      this._hydrate();
    }
  }

  _hydrate() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const raw = window.localStorage.getItem(this._storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === 'string' && id.length > 0) {
            this._set.add(id);
          }
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  _persist() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(this._storageKey, JSON.stringify(Array.from(this._set)));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }

  has(id) {
    return this._set.has(id);
  }

  add(id) {
    if (!id) return false;
    const prevSize = this._set.size;
    this._set.add(id);
    if (this._set.size !== prevSize) {
      this._persist();
      return true;
    }
    return false;
  }

  remove(id) {
    const removed = this._set.delete(id);
    if (removed) this._persist();
    return removed;
  }

  toggle(id) {
    if (!id) return false;
    if (this._set.has(id)) {
      this._set.delete(id);
      this._persist();
      return false;
    }
    this._set.add(id);
    this._persist();
    return true;
  }

  clear() {
    this._set.clear();
    this._persist();
  }

  get size() {
    return this._set.size;
  }

  toArray() {
    return Array.from(this._set);
  }

  clone() {
    return new VideoFavoritesSet(this.toArray(), this._storageKey);
  }
}
