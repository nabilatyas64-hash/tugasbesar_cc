require('dotenv').config();

module.exports = {
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    timezone: 'Z',
    dateStrings: ['DATE'],
    // Azure Database for MySQL wajib TLS. Di VM/compose (MySQL container) biarkan DB_SSL kosong.
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
  },
  migrations: { directory: './migrations' },
  seeds: { directory: './seeds' },
};
