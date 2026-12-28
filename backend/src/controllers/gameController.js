const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { fetchGamesFromRawg } = require('../services/rawgService');
const { upsertManyGames, ensureGameDetails, formatGame } = require('../services/gameCacheService');
const {
  getRecommendationsForUser,
  refreshRecommendationsForUser,
} = require('../services/recommendationService');
const { inferGameModes, inferDifficulty, inferPriceTier } = require('../utils/gameHeuristics');

const listGames = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(40, Math.max(1, Number(req.query.limit) || 20));
  const genre = String(req.query.genre || '').trim();

  // If searching live (used by Question 6 played-games picker), fetch from RAWG and cache
  if (search) {
    try {
      const rawgResult = await fetchGamesFromRawg({ search, page, pageSize: limit, ordering: '-rating' });
      const cached = await upsertManyGames(rawgResult.games);
      return sendSuccess(res, 200, 'Games retrieved', {
        games: cached.map(formatGame),
        page,
        limit,
        total: rawgResult.count,
        source: 'rawg',
      });
    } catch {
      // Fallback to cached TiDB search if RAWG API key is missing or temporarily unavailable
      const fallback = await prisma.game.findMany({
        where: { title: { contains: search } },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { rating: 'desc' },
      });
      return sendSuccess(res, 200, 'Games retrieved from cache', {
        games: fallback.map(formatGame),
        page,
        limit,
        total: fallback.length,
        source: 'cache',
      });
    }
  }

  let cachedGames = await prisma.game.findMany({
    take: limit,
    skip: (page - 1) * limit,
    orderBy: [{ rating: 'desc' }, { updatedAt: 'desc' }],
  });

  if (genre) {
    const genreLower = genre.toLowerCase();
    cachedGames = cachedGames.filter((g) =>
      Array.isArray(g.genres) && g.genres.some((item) => String(item).toLowerCase() === genreLower)
    );
  }

  if (cachedGames.length === 0 && page === 1) {
    try {
      const rawgResult = await fetchGamesFromRawg({ page: 1, pageSize: limit, ordering: '-rating' });
      cachedGames = await upsertManyGames(rawgResult.games);
    } catch {
      // Return empty array if RAWG isn't configured yet
    }
  }

  const total = await prisma.game.count();

  return sendSuccess(res, 200, 'Games retrieved', {
    games: cachedGames.map(formatGame),
    page,
    limit,
    total,
    source: 'cache',
  });
});

const getRecommendations = asyncHandler(async (req, res) => {
  const limit = Math.min(40, Math.max(5, Number(req.query.limit) || 20));
  const data = await getRecommendationsForUser(req.user.id, { limit });
  return sendSuccess(res, 200, 'Personalized recommendations retrieved', data);
});

const refreshRecommendations = asyncHandler(async (req, res) => {
  const data = await refreshRecommendationsForUser(req.user.id);
  return sendSuccess(res, 200, 'Recommendations refreshed with a new discovery cycle', data);
});

const getGameById = asyncHandler(async (req, res) => {
  const gameId = Number(req.params.id);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new ApiError(400, 'Invalid game ID');
  }

  const existing = await prisma.game.findUnique({ where: { id: gameId } });
  if (!existing) {
    throw new ApiError(404, 'Game not found');
  }

  const enriched = await ensureGameDetails(existing);
  const formatted = formatGame(enriched);

  const isLiked = req.user
    ? Boolean(
        await prisma.likedGame.findUnique({
          where: { userId_gameId: { userId: req.user.id, gameId } },
          select: { id: true },
        })
      )
    : false;

  return sendSuccess(res, 200, 'Game details retrieved', {
    game: {
      ...formatted,
      isLiked,
      inferredModes: inferGameModes(formatted.tags, formatted.genres),
      inferredDifficulty: inferDifficulty(formatted.tags, formatted.genres),
      estimatedPriceTier: formatted.priceTier || inferPriceTier(formatted),
    },
  });
});

module.exports = {
  listGames,
  getRecommendations,
  refreshRecommendations,
  getGameById,
};
