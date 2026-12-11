export class RequestCache {
  constructor({ ttl = 60_000, storage = null } = {}) {
    this.ttl = ttl;
    this.storage = storage;
    this.map = new Map();
  }

  static key(url, params = {}) {
    return `${url}?${new URLSearchParams(params).toString()}`;
  }

  get(key) {
    let entry = this.map.get(key);
    if (!entry && this.storage) {
      try {
        entry = JSON.parse(this.storage.getItem(key) ?? 'null');
      } catch {
        entry = null;
      }
    }
    if (!entry) return null;
    if (Date.now() - entry.time >= this.ttl) {
      this.delete(key);
      return null;
    }
    this.map.set(key, entry);
    return entry.value;
  }

  set(key, value) {
    const entry = { value, time: Date.now() };
    this.map.set(key, entry);
    try {
      this.storage?.setItem(key, JSON.stringify(entry));
    } catch {
      /* переповнення сховища */
    }
  }

  delete(key) {
    this.map.delete(key);
    try {
      this.storage?.removeItem(key);
    } catch {
      /* ігноруємо помилку */
    }
  }

  clear() {
    this.map.forEach((_, key) => {
      try {
        this.storage?.removeItem(key);
      } catch {
        /* ігноруємо помилку */
      }
    });
    this.map.clear();
  }
}