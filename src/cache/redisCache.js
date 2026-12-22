// Semua operasi dibungkus try/catch: jika Redis mati, aplikasi fallback ke DB.
class RedisCache {
  constructor(client) {
    this.client = client;
  }

  async get(code) {
    if (!this.client) return null; // cache dinonaktifkan
    try {
      const raw = await this.client.get(`link:${code}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async set(code, value, ttlSeconds) {
    if (!this.client || ttlSeconds <= 0) return;
    try {
      await this.client.set(`link:${code}`, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
      /* abaikan */
    }
  }

  async del(code) {
    if (!this.client) return;
    try {
      await this.client.del(`link:${code}`);
    } catch {
      /* abaikan */
    }
  }
}

module.exports = { RedisCache };
