const Redis = require('ioredis');

// Tanpa REDIS_HOST (misalnya di Azure App Service), aplikasi berjalan tanpa cache.
if (!process.env.REDIS_HOST) {
  console.log('[redis] REDIS_HOST kosong, cache dinonaktifkan');
  module.exports = null;
} else {
  const client = new Redis({
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT || 6379),
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });
  client.on('error', () => {}); // status dilaporkan lewat /health
  module.exports = client;
}
