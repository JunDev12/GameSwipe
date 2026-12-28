const axios = require('axios');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const {
  GENRE_TO_RAWG,
  PLATFORM_TO_RAWG_IDS,
  normalizePlatformNames,
  normalizeGenresForPreferences,
  inferPriceTier,
} = require('../utils/gameHeuristics');

const rawgClient = axios.create({
  baseURL: env.rawgBaseUrl,
  timeout: 12000,
});

function assertApiKey() {
  if (!env.rawgApiKey) {
    throw new ApiError(
      503,
      'RAWG_API_KEY is not configured on the server. Add your RAWG API key to backend/.env to fetch live games.'
    );
  }
}

function stripHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function normalizeRawgGame(raw) {
  const rawGenres = Array.isArray(raw.genres) ? raw.genres.map((g) => g.name).filter(Boolean) : [];
  const rawTags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((t) => !t.language || t.language === 'eng')
        .slice(0, 20)
        .map((t) => t.name)
        .filter(Boolean)
    : [];

  const rawPlatforms = [];
  if (Array.isArray(raw.parent_platforms)) {
    for (const entry of raw.parent_platforms) {
      if (entry.platform?.name) rawPlatforms.push(entry.platform.name);
    }
  }
  if (Array.isArray(raw.platforms)) {
    for (const entry of raw.platforms) {
      if (entry.platform?.name) rawPlatforms.push(entry.platform.name);
    }
  }

  const screenshots = Array.isArray(raw.short_screenshots)
    ? raw.short_screenshots.map((s) => s.image).filter(Boolean).slice(0, 8)
    : [];

  const genres = normalizeGenresForPreferences(rawGenres, rawTags);
  const platforms = normalizePlatformNames(rawPlatforms);
  const developer =
    Array.isArray(raw.developers) && raw.developers.length > 0
      ? raw.developers.map((d) => d.name).join(', ')
      : null;
  const publisher =
    Array.isArray(raw.publishers) && raw.publishers.length > 0
      ? raw.publishers.map((p) => p.name).join(', ')
      : null;

  const storeUrl =
    Array.isArray(raw.stores) && raw.stores.length > 0
      ? raw.stores.find((s) => s.url)?.url || null
      : raw.website || (raw.slug ? `https://rawg.io/games/${raw.slug}` : null);

  const description = raw.description_raw
    ? String(raw.description_raw).trim()
    : raw.description
      ? stripHtml(raw.description)
      : null;

  const releaseDate = raw.released ? new Date(raw.released) : null;
  const validReleaseDate = releaseDate && !Number.isNaN(releaseDate.getTime()) ? releaseDate : null;

  return {
    externalApiId: String(raw.id),
    title: raw.name || 'Untitled Game',
    description: description || null,
    coverImage: raw.background_image || raw.background_image_additional || null,
    screenshots,
    releaseDate: validReleaseDate,
    genres: genres.length > 0 ? genres : rawGenres,
    platforms: platforms.length > 0 ? platforms : ['PC'],
    tags: rawTags,
    rating: typeof raw.rating === 'number' ? Number(raw.rating.toFixed(2)) : null,
    metacritic: typeof raw.metacritic === 'number' ? raw.metacritic : null,
    developer,
    publisher,
    storeUrl,
    priceTier: inferPriceTier({
      tags: rawTags,
      genres: rawGenres,
      releaseDate: validReleaseDate,
      publisher: publisher || '',
    }),
  };
}

function buildRawgFilterParams({ preferredGenres = [], preferredPlatforms = [], search = '', page = 1, pageSize = 20, ordering = '-rating' }) {
  const params = {
    key: env.rawgApiKey,
    page,
    page_size: Math.min(pageSize, 40),
    ordering,
  };

  if (search) {
    params.search = search;
    params.search_precise = true;
  }

  const genreSlugs = new Set();
  const tagSlugs = new Set();

  for (const prefGenre of preferredGenres) {
    const mapping = GENRE_TO_RAWG[prefGenre];
    if (!mapping) continue;
    if (mapping.type === 'genre') genreSlugs.add(mapping.slug);
    if (mapping.type === 'tag') tagSlugs.add(mapping.slug);
  }

  if (genreSlugs.size > 0) {
    params.genres = Array.from(genreSlugs).slice(0, 4).join(',');
  }
  if (tagSlugs.size > 0 && !search) {
    params.tags = Array.from(tagSlugs).slice(0, 2).join(',');
  }

  const platformIds = new Set();
  for (const prefPlatform of preferredPlatforms) {
    const ids = PLATFORM_TO_RAWG_IDS[prefPlatform] || [];
    ids.forEach((id) => platformIds.add(id));
  }
  if (platformIds.size > 0) {
    params.parent_platforms = Array.from(platformIds).join(',');
  }

  return params;
}

async function fetchGamesFromRawg(options = {}) {
  assertApiKey();
  try {
    const params = buildRawgFilterParams(options);
    const { data } = await rawgClient.get('/games', { params });
    const results = Array.isArray(data?.results) ? data.results : [];
    return {
      games: results.map(normalizeRawgGame),
      count: data?.count || results.length,
      hasNext: Boolean(data?.next),
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      throw new ApiError(502, 'RAWG API rejected the server API key. Please verify RAWG_API_KEY.');
    }
    if (status === 429) {
      throw new ApiError(429, 'RAWG API rate limit reached. Please try again shortly.');
    }
    throw new ApiError(502, 'Failed to fetch game data from RAWG API.');
  }
}

async function fetchGameDetailsFromRawg(externalApiId) {
  assertApiKey();
  try {
    const [detailRes, screenshotsRes, storesRes] = await Promise.allSettled([
      rawgClient.get(`/games/${externalApiId}`, { params: { key: env.rawgApiKey } }),
      rawgClient.get(`/games/${externalApiId}/screenshots`, { params: { key: env.rawgApiKey } }),
      rawgClient.get(`/games/${externalApiId}/stores`, { params: { key: env.rawgApiKey } }),
    ]);

    if (detailRes.status !== 'fulfilled') {
      throw new ApiError(404, 'Game details not found in RAWG database.');
    }

    const raw = detailRes.value.data;
    const normalized = normalizeRawgGame(raw);

    if (screenshotsRes.status === 'fulfilled') {
      const ss = screenshotsRes.value.data?.results || [];
      if (ss.length > 0) {
        normalized.screenshots = ss.map((s) => s.image).filter(Boolean).slice(0, 10);
      }
    }

    if (storesRes.status === 'fulfilled') {
      const storeLinks = storesRes.value.data?.results || [];
      const primaryUrl = storeLinks.find((s) => s.url)?.url;
      if (primaryUrl) {
        normalized.storeUrl = primaryUrl;
      }
    }

    if (!normalized.storeUrl && raw.website) {
      normalized.storeUrl = raw.website;
    }

    return normalized;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, 'Failed to retrieve game details from RAWG API.');
  }
}

module.exports = {
  fetchGamesFromRawg,
  fetchGameDetailsFromRawg,
  normalizeRawgGame,
};
