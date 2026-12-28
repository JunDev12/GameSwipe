const prisma = require('../config/db');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { formatGame } = require('../services/gameCacheService');

const getStats = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [totalLiked, totalSkipped, distinctDiscovered, preferences, playedCount] = await Promise.all([
    prisma.likedGame.count({ where: { userId } }),
    prisma.userGameInteraction.count({ where: { userId, interactionType: 'SKIP' } }),
    prisma.userGameInteraction.findMany({
      where: { userId },
      distinct: ['gameId'],
      select: { gameId: true },
    }),
    prisma.userPreference.findUnique({ where: { userId } }),
    prisma.userPlayedGame.count({ where: { userId } }),
  ]);

  return sendSuccess(res, 200, 'Dashboard statistics retrieved', {
    stats: {
      totalDiscovered: distinctDiscovered.length,
      totalLiked,
      totalSkipped,
      totalPlayed: playedCount,
      discoveryCycle: req.user.discoveryCycle || 1,
    },
    preferences: preferences
      ? {
          preferredGenres: preferences.preferredGenres,
          preferredPlatforms: preferences.preferredPlatforms,
          preferredGameModes: preferences.preferredGameModes,
          preferredDifficulty: preferences.preferredDifficulty,
          preferredPriceRange: preferences.preferredPriceRange,
          updatedAt: preferences.updatedAt,
        }
      : null,
  });
});

const getRecentlyLiked = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));

  const rows = await prisma.likedGame.findMany({
    where: { userId: req.user.id },
    include: { game: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return sendSuccess(res, 200, 'Recently liked games retrieved', {
    games: rows.map((row) => ({
      likedAt: row.createdAt,
      ...formatGame(row.game),
    })),
  });
});

module.exports = { getStats, getRecentlyLiked };
