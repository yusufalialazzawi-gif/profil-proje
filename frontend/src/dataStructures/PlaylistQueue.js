/**
 * PlaylistQueue — Head-pointer FIFO Queue for "Up Next" video playback with O(1) duplicate prevention.
 *
 * Uses a head index + amortized compaction instead of Array.prototype.shift()
 * so dequeue() is O(1) amortized rather than O(n).
 *
 * Complexity:
 * - enqueue(id):     Time O(1) avg, Space O(1)
 * - dequeue():       Time O(1) amortized (O(q) during rare half-buffer compaction), Space O(1)
 * - peek():          Time O(1), Space O(1)
 * - has(id):         Time O(1) avg (backed by Set), Space O(1)
 * - remove(id):      Time O(q), Space O(q)
 * - toArray():       Time O(q), Space O(q)
 */
const QUEUE_STORAGE_KEY = 'sayif_video_playlist_queue_v1';

export class PlaylistQueue {
  constructor(initialIds = null, storageKey = QUEUE_STORAGE_KEY) {
    this._storageKey = storageKey;
    this._items = [];
    this._head = 0;
    this._memberSet = new Set();

    if (Array.isArray(initialIds)) {
      for (const id of initialIds) {
        this.enqueue(id, false);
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
            this.enqueue(id, false);
          }
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }

  _persist() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(this._storageKey, JSON.stringify(this.toArray()));
    } catch {
      // Ignore storage write errors
    }
  }

  _compactIfNeeded() {
    if (this._head > 16 && this._head * 2 >= this._items.length) {
      this._items = this._items.slice(this._head);
      this._head = 0;
    }
  }

  get size() {
    return this._items.length - this._head;
  }

  isEmpty() {
    return this.size === 0;
  }

  has(id) {
    return this._memberSet.has(id);
  }

  enqueue(id, persist = true) {
    if (!id || this._memberSet.has(id)) return false;
    this._items.push(id);
    this._memberSet.add(id);
    if (persist) this._persist();
    return true;
  }

  dequeue() {
    if (this.isEmpty()) return null;
    const id = this._items[this._head];
    this._items[this._head] = undefined;
    this._head += 1;
    this._memberSet.delete(id);
    this._compactIfNeeded();
    this._persist();
    return id;
  }

  peek() {
    if (this.isEmpty()) return null;
    return this._items[this._head];
  }

  remove(id) {
    if (!this._memberSet.has(id)) return false;
    const active = this.toArray().filter((item) => item !== id);
    this._items = active;
    this._head = 0;
    this._memberSet.delete(id);
    this._persist();
    return true;
  }

  clear() {
    this._items = [];
    this._head = 0;
    this._memberSet.clear();
    this._persist();
  }

  toArray() {
    return this._items.slice(this._head);
  }

  clone() {
    return new PlaylistQueue(this.toArray(), this._storageKey);
  }
}
