const prisma = require('../config/db');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { upsertGame, formatGame } = require('../services/gameCacheService');
const { populateGamesForPreferences } = require('../services/recommendationService');

async function savePreferencesInternal(userId, body) {
  const {
    preferredGenres,
    preferredPlatforms,
    preferredGameModes,
    preferredDifficulty,
    preferredPriceRange,
    playedGameIds = [],
    playedGames = [],
  } = body;

  const pref = await prisma.userPreference.upsert({
    where: { userId },
    create: {
      userId,
      preferredGenres,
      preferredPlatforms,
      preferredGameModes,
      preferredDifficulty,
      preferredPriceRange,
    },
    update: {
      preferredGenres,
      preferredPlatforms,
      preferredGameModes,
      preferredDifficulty,
      preferredPriceRange,
    },
  });

  // Upsert any newly selected external played games into cache
  const resolvedGameIds = new Set(playedGameIds);
  for (const gamePayload of playedGames) {
    const savedGame = await upsertGame(gamePayload);
    resolvedGameIds.add(savedGame.id);
  }

  // Replace user_played_games cleanly without affecting liked_games
  await prisma.$transaction(async (tx) => {
    await tx.userPlayedGame.deleteMany({ where: { userId } });
    if (resolvedGameIds.size > 0) {
      await tx.userPlayedGame.createMany({
        data: Array.from(resolvedGameIds).map((gameId) => ({ userId, gameId })),
        skipDuplicates: true,
      });
    }
  });

  // Warm cache asynchronously with relevant RAWG games (best effort, does not fail save)
  populateGamesForPreferences(pref, { page: 1, ordering: '-rating' }).catch(() => {});

  const savedPlayed = await prisma.userPlayedGame.findMany({
    where: { userId },
    include: { game: true },
  });

  return {
    preferences: pref,
    playedGames: savedPlayed.map((row) => formatGame(row.game)),
  };
}

const getPreferences = asyncHandler(async (req, res) => {
  const [preferences, playedRows] = await Promise.all([
    prisma.userPreference.findUnique({ where: { userId: req.user.id } }),
    prisma.userPlayedGame.findMany({
      where: { userId: req.user.id },
      include: { game: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return sendSuccess(res, 200, 'Preferences retrieved', {
    preferences,
    playedGames: playedRows.map((row) => formatGame(row.game)),
  });
});

const createPreferences = asyncHandler(async (req, res) => {
  const data = await savePreferencesInternal(req.user.id, req.body);
  return sendSuccess(res, 201, 'Gaming preferences saved', data);
});

const updatePreferences = asyncHandler(async (req, res) => {
  const data = await savePreferencesInternal(req.user.id, req.body);
  // Advance discovery cycle slightly so recommendations reflect updated preferences
  // while keeping all liked games intact
  await prisma.user.update({
    where: { id: req.user.id },
    data: { discoveryCycle: { increment: 1 } },
  });

  return sendSuccess(res, 200, 'Preferences updated and recommendations refreshed', data);
});

module.exports = { getPreferences, createPreferences, updatePreferences };
