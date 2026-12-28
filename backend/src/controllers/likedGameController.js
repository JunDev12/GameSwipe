const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { formatGame } = require('../services/gameCacheService');

const getLikedGames = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const genre = String(req.query.genre || '').trim().toLowerCase();
  const sort = String(req.query.sort || 'recent');
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 12));

  const likedRows = await prisma.likedGame.findMany({
    where: { userId: req.user.id },
    include: { game: true },
    orderBy: { createdAt: 'desc' },
  });

  // Collect available genres from the user's liked collection for the filter dropdown
  const genreSet = new Set();
  for (const row of likedRows) {
    if (Array.isArray(row.game.genres)) {
      row.game.genres.forEach((g) => genreSet.add(g));
    }
  }

  let filtered = likedRows.map((row) => ({
    likedId: row.id,
    likedAt: row.createdAt,
    ...formatGame(row.game),
  }));

  if (search) {
    filtered = filtered.filter(
      (g) =>
        g.title.toLowerCase().includes(search) ||
        (g.developer || '').toLowerCase().includes(search) ||
        (g.genres || []).some((gen) => gen.toLowerCase().includes(search))
    );
  }

  if (genre) {
    filtered = filtered.filter((g) =>
      (g.genres || []).some((gen) => gen.toLowerCase() === genre)
    );
  }

  switch (sort) {
    case 'alpha':
      filtered.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'alpha_desc':
      filtered.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case 'release_date':
      filtered.sort((a, b) => {
        const da = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
        const db = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
        return db - da;
      });
      break;
    case 'rating':
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    default:
      filtered.sort((a, b) => new Date(b.likedAt).getTime() - new Date(a.likedAt).getTime());
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return sendSuccess(res, 200, 'Liked games retrieved', {
    games: paginated,
    availableGenres: Array.from(genreSet).sort(),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

const removeLikedGame = asyncHandler(async (req, res) => {
  const gameId = Number(req.params.gameId);
  if (!Number.isInteger(gameId) || gameId <= 0) {
    throw new ApiError(400, 'Invalid gameId');
  }

  const userId = req.user.id;
  const existing = await prisma.likedGame.findUnique({
    where: { userId_gameId: { userId, gameId } },
  });

  if (!existing) {
    throw new ApiError(404, 'Game not found in your liked collection');
  }

  await prisma.$transaction(async (tx) => {
    await tx.likedGame.delete({
      where: { userId_gameId: { userId, gameId } },
    });
    // Also clear LIKE interaction rows so the game's liked status stays consistent
    await tx.userGameInteraction.deleteMany({
      where: { userId, gameId, interactionType: 'LIKE' },
    });
  });

  return sendSuccess(res, 200, 'Game removed from your liked collection', { gameId });
});

module.exports = { getLikedGames, removeLikedGame };
