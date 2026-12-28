const dotenv = require('dotenv');

dotenv.config();

const clientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev-only-insecure-secret-change-in-env'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  rawgApiKey: process.env.RAWG_API_KEY || '',
  rawgBaseUrl: 'https://api.rawg.io/api',
  clientUrls,
};

function validateEnv() {
  const missing = [];
  if (!env.databaseUrl) missing.push('DATABASE_URL');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (env.isProduction && missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (missing.length > 0) {
    console.warn(`[env] Warning: missing ${missing.join(', ')}. Database-backed routes will fail until configured.`);
  }
  if (!env.rawgApiKey) {
    console.warn('[env] Warning: RAWG_API_KEY is not set. Live RAWG game fetching will be unavailable.');
  }
}

module.exports = { env, validateEnv };
