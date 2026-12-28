const prisma = require('../config/db');
const { fetchGameDetailsFromRawg } = require('./rawgService');

function formatGame(game) {
  if (!game) return null;
  return {
    id: game.id,
    externalApiId: game.externalApiId,
    title: game.title,
    description: game.description,
    coverImage: game.coverImage,
    screenshots: Array.isArray(game.screenshots) ? game.screenshots : [],
    releaseDate: game.releaseDate ? game.releaseDate.toISOString().slice(0, 10) : null,
    genres: Array.isArray(game.genres) ? game.genres : [],
    platforms: Array.isArray(game.platforms) ? game.platforms : [],
    tags: Array.isArray(game.tags) ? game.tags : [],
    rating: game.rating !== null && game.rating !== undefined ? Number(game.rating) : null,
    metacritic: game.metacritic ?? null,
    developer: game.developer || null,
    publisher: game.publisher || null,
    storeUrl: game.storeUrl || null,
    priceTier: game.priceTier || null,
  };
}

async function upsertGame(gameData) {
  const safeReleaseDate =
    gameData.releaseDate instanceof Date
      ? gameData.releaseDate
      : gameData.releaseDate
        ? new Date(gameData.releaseDate)
        : null;
  const validReleaseDate =
    safeReleaseDate && !Number.isNaN(safeReleaseDate.getTime()) ? safeReleaseDate : null;

  const createPayload = {
    externalApiId: String(gameData.externalApiId),
    title: String(gameData.title || 'Untitled Game').slice(0, 255),
    description: gameData.description || null,
    coverImage: gameData.coverImage || null,
    screenshots: Array.isArray(gameData.screenshots) ? gameData.screenshots : [],
    releaseDate: validReleaseDate,
    genres: Array.isArray(gameData.genres) ? gameData.genres : [],
    platforms: Array.isArray(gameData.platforms) ? gameData.platforms : [],
    tags: Array.isArray(gameData.tags) ? gameData.tags : [],
    rating:
      gameData.rating !== null && gameData.rating !== undefined && !Number.isNaN(Number(gameData.rating))
        ? Number(Number(gameData.rating).toFixed(2))
        : null,
    metacritic: typeof gameData.metacritic === 'number' ? gameData.metacritic : null,
    developer: gameData.developer ? String(gameData.developer).slice(0, 255) : null,
    publisher: gameData.publisher ? String(gameData.publisher).slice(0, 255) : null,
    storeUrl: gameData.storeUrl ? String(gameData.storeUrl).slice(0, 1024) : null,
    priceTier: gameData.priceTier || null,
  };

  // Preserve richer detail fields when list endpoints omit them
  const updatePayload = {
    title: createPayload.title,
    coverImage: createPayload.coverImage || undefined,
    genres: createPayload.genres.length > 0 ? createPayload.genres : undefined,
    platforms: createPayload.platforms.length > 0 ? createPayload.platforms : undefined,
    tags: createPayload.tags.length > 0 ? createPayload.tags : undefined,
    rating: createPayload.rating ?? undefined,
    metacritic: createPayload.metacritic ?? undefined,
    priceTier: createPayload.priceTier || undefined,
  };

  if (createPayload.description) updatePayload.description = createPayload.description;
  if (createPayload.screenshots.length > 0) updatePayload.screenshots = createPayload.screenshots;
  if (createPayload.developer) updatePayload.developer = createPayload.developer;
  if (createPayload.publisher) updatePayload.publisher = createPayload.publisher;
  if (createPayload.storeUrl) updatePayload.storeUrl = createPayload.storeUrl;
  if (createPayload.releaseDate) updatePayload.releaseDate = createPayload.releaseDate;

  return prisma.game.upsert({
    where: { externalApiId: createPayload.externalApiId },
    create: createPayload,
    update: updatePayload,
  });
}

async function upsertManyGames(gamesList) {
  const saved = [];
  for (const g of gamesList) {
    if (!g?.externalApiId) continue;
    const record = await upsertGame(g);
    saved.push(record);
  }
  return saved;
}

/**
 * Enriches a cached game with full description, developer, publisher, screenshots, and storeUrl from RAWG if missing.
 */
async function ensureGameDetails(game) {
  if (!game) return null;
  const hasFullInfo = Boolean(game.description && game.developer && game.publisher);
  if (hasFullInfo) return game;

  try {
    const detailed = await fetchGameDetailsFromRawg(game.externalApiId);
    return await upsertGame(detailed);
  } catch {
    // Gracefully return existing cached record if RAWG is unreachable or rate-limited
    return game;
  }
}

module.exports = {
  formatGame,
  upsertGame,
  upsertManyGames,
  ensureGameDetails,
};
