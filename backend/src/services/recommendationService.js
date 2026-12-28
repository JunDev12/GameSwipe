const prisma = require('../config/db');
const { fetchGamesFromRawg } = require('./rawgService');
const { upsertManyGames, formatGame } = require('./gameCacheService');
const {
  inferGameModes,
  inferDifficulty,
  inferPriceTier,
  toLowerArray,
} = require('../utils/gameHeuristics');

const SCORE_WEIGHTS = {
  GENRE: 30,
  PLATFORM: 20,
  GAME_MODE: 15,
  DIFFICULTY: 10,
  PRICE_RANGE: 10,
  SIMILARITY: 15,
};

/**
 * Pure scoring function (easy to unit test without DB access).
 * Computes recommendation score and transparent match breakdown for a single game.
 */
function scoreGame(game, preferences, playedProfile) {
  let score = 0;
  const reasons = [];

  const gameGenres = toLowerArray(game.genres);
  const gamePlatforms = toLowerArray(game.platforms);
  const gameTags = toLowerArray(game.tags);
  const inferredModes = toLowerArray(inferGameModes(game.tags, game.genres));
  const inferredDifficulty = inferDifficulty(game.tags, game.genres);
  const inferredPrice =
    game.priceTier ||
    inferPriceTier({
      tags: game.tags,
      genres: game.genres,
      releaseDate: game.releaseDate,
      publisher: game.publisher || '',
    });

  // 1. Matching genre (+30 base when matched, small bonus per extra matched genre capped at +36)
  const prefGenres = toLowerArray(preferences?.preferredGenres);
  if (prefGenres.length > 0) {
    const matchedGenres = prefGenres.filter((pg) =>
      gameGenres.some((gg) => gg === pg || gg.includes(pg) || pg.includes(gg))
    );
    if (matchedGenres.length > 0) {
      const genreBonus = Math.min(matchedGenres.length - 1, 2) * 3;
      score += SCORE_WEIGHTS.GENRE + genreBonus;
      reasons.push(`Matches genre preference`);
    }
  }

  // 2. Matching platform (+20)
  const prefPlatforms = toLowerArray(preferences?.preferredPlatforms);
  if (prefPlatforms.length > 0) {
    const matchedPlatform = prefPlatforms.some((pp) =>
      gamePlatforms.some((gp) => gp === pp || gp.includes(pp) || pp.includes(gp))
    );
    if (matchedPlatform) {
      score += SCORE_WEIGHTS.PLATFORM;
      reasons.push(`Available on your platform`);
    }
  }

  // 3. Matching game mode (+15)
  const prefModes = toLowerArray(preferences?.preferredGameModes);
  if (prefModes.length > 0) {
    const matchedMode = prefModes.some((pm) =>
      inferredModes.some((gm) => gm === pm || gm.includes(pm))
    );
    if (matchedMode) {
      score += SCORE_WEIGHTS.GAME_MODE;
      reasons.push(`Fits your play style`);
    }
  }

  // 4. Matching difficulty (+10)
  const prefDiff = preferences?.preferredDifficulty || 'No preference';
  if (prefDiff === 'No preference') {
    score += Math.round(SCORE_WEIGHTS.DIFFICULTY * 0.5);
  } else if (inferredDifficulty.toLowerCase() === prefDiff.toLowerCase()) {
    score += SCORE_WEIGHTS.DIFFICULTY;
    reasons.push(`Matches ${prefDiff.toLowerCase()} difficulty`);
  }

  // 5. Matching price range (+10)
  const prefPrice = preferences?.preferredPriceRange || 'No preference';
  if (prefPrice === 'No preference') {
    score += Math.round(SCORE_WEIGHTS.PRICE_RANGE * 0.5);
  } else if (inferredPrice.toLowerCase() === prefPrice.toLowerCase()) {
    score += SCORE_WEIGHTS.PRICE_RANGE;
    reasons.push(`Estimated within ${prefPrice}`);
  }

  // 6. Similarity to previously enjoyed games (+15)
  if (playedProfile && (playedProfile.genres.size > 0 || playedProfile.developers.size > 0 || playedProfile.tags.size > 0)) {
    let simHits = 0;
    const devLower = String(game.developer || '').toLowerCase();
    if (devLower && playedProfile.developers.has(devLower)) simHits += 2;
    if (gameGenres.some((g) => playedProfile.genres.has(g))) simHits += 1;
    if (gameTags.some((t) => playedProfile.tags.has(t))) simHits += 1;

    if (simHits > 0) {
      const simScore = Math.min(SCORE_WEIGHTS.SIMILARITY, Math.round((simHits / 3) * SCORE_WEIGHTS.SIMILARITY));
      score += simScore;
      reasons.push(`Similar to games you enjoyed`);
    }
  }

  // 7. Rating tie-breaker (0 to 5 pts)
  const numericRating = Number(game.rating) || 0;
  const ratingBonus = Math.min(5, Math.max(0, numericRating));
  score += ratingBonus;

  return {
    score: Number(score.toFixed(1)),
    matchPercent: Math.min(99, Math.max(35, Math.round((score / 100) * 100))),
    matchReasons: reasons.slice(0, 3),
    inferredModes: inferGameModes(game.tags, game.genres),
    inferredDifficulty,
    estimatedPriceTier: inferredPrice,
  };
}

function buildPlayedProfile(playedGames = []) {
  const genres = new Set();
  const tags = new Set();
  const developers = new Set();
  const excludedExternalIds = new Set();

  for (const game of playedGames) {
    toLowerArray(game.genres).forEach((g) => genres.add(g));
    toLowerArray(game.tags).forEach((t) => tags.add(t));
    if (game.developer) developers.add(String(game.developer).toLowerCase());
    if (game.externalApiId) excludedExternalIds.add(String(game.externalApiId));
  }

  return { genres, tags, developers, excludedExternalIds };
}

/**
 * Fetches candidates from RAWG based on preferences and stores them in TiDB.
 */
async function populateGamesForPreferences(preferences, { page = 1, ordering = '-rating' } = {}) {
  const preferredGenres = Array.isArray(preferences?.preferredGenres) ? preferences.preferredGenres : [];
  const preferredPlatforms = Array.isArray(preferences?.preferredPlatforms) ? preferences.preferredPlatforms : [];

  try {
    const result = await fetchGamesFromRawg({
      preferredGenres,
      preferredPlatforms,
      page,
      pageSize: 30,
      ordering,
    });
    if (result.games.length > 0) {
      await upsertManyGames(result.games);
    }
    return result.games.length;
  } catch {
    return 0;
  }
}

async function getRecommendationsForUser(userId, { limit = 20, forceFetch = false } = {}) {
  const [user, preferences, likedRows, playedRows] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, discoveryCycle: true },
    }),
    prisma.userPreference.findUnique({ where: { userId } }),
    prisma.likedGame.findMany({
      where: { userId },
      select: { gameId: true },
    }),
    prisma.userPlayedGame.findMany({
      where: { userId },
      include: { game: true },
    }),
  ]);

  const currentCycle = user?.discoveryCycle || 1;
  const skippedRows = await prisma.userGameInteraction.findMany({
    where: {
      userId,
      cycleNumber: currentCycle,
      interactionType: 'SKIP',
    },
    select: { gameId: true },
  });

  const excludedGameIds = new Set([
    ...likedRows.map((r) => r.gameId),
    ...skippedRows.map((r) => r.gameId),
  ]);

  const playedProfile = buildPlayedProfile(playedRows.map((r) => r.game));
  const playedGameIds = new Set(playedRows.map((r) => r.gameId));
  playedGameIds.forEach((id) => excludedGameIds.add(id));

  let candidateGames = await prisma.game.findMany({
    where:
      excludedGameIds.size > 0
        ? { id: { notIn: Array.from(excludedGameIds) } }
        : undefined,
    orderBy: [{ rating: 'desc' }, { updatedAt: 'desc' }],
    take: 200,
  });

  // Fetch live games from RAWG when cache is thin or refresh is explicitly requested
  if (forceFetch || candidateGames.length < Math.max(limit, 12)) {
    const orderings = ['-rating', '-metacritic', '-added'];
    const ordering = orderings[(currentCycle - 1) % orderings.length];
    const page = ((currentCycle - 1) % 5) + 1;
    const fetched = await populateGamesForPreferences(preferences, { page, ordering });

    if (fetched > 0) {
      candidateGames = await prisma.game.findMany({
        where:
          excludedGameIds.size > 0
            ? { id: { notIn: Array.from(excludedGameIds) } }
            : undefined,
        orderBy: [{ rating: 'desc' }, { updatedAt: 'desc' }],
        take: 250,
      });
    }
  }

  // Deduplicate by externalApiId defensively
  const seenExternalIds = new Set();
  const uniqueGames = candidateGames.filter((game) => {
    if (seenExternalIds.has(game.externalApiId)) return false;
    seenExternalIds.add(game.externalApiId);
    return true;
  });

  // Score and filter to relevant matches when preferences exist
  const scored = uniqueGames.map((game) => {
    const evaluation = scoreGame(game, preferences, playedProfile);
    return {
      ...formatGame(game),
      recommendationScore: evaluation.score,
      matchPercent: evaluation.matchPercent,
      matchReasons: evaluation.matchReasons,
      inferredModes: evaluation.inferredModes,
      inferredDifficulty: evaluation.inferredDifficulty,
      estimatedPriceTier: evaluation.estimatedPriceTier,
    };
  });

  scored.sort((a, b) => b.recommendationScore - a.recommendationScore || (b.rating || 0) - (a.rating || 0));

  const minRelevance = preferences ? 20 : 0;
  const relevant = scored.filter((g) => g.recommendationScore >= minRelevance);
  const finalList = (relevant.length > 0 ? relevant : scored).slice(0, limit);

  return {
    games: finalList,
    cycleNumber: currentCycle,
    totalRemaining: relevant.length > 0 ? relevant.length : scored.length,
    hasPreferences: Boolean(preferences),
  };
}

async function refreshRecommendationsForUser(userId) {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { discoveryCycle: { increment: 1 } },
    select: { id: true, discoveryCycle: true },
  });

  const preferences = await prisma.userPreference.findUnique({ where: { userId } });
  const orderings = ['-rating', '-metacritic', '-added', '-released'];
  const ordering = orderings[(updatedUser.discoveryCycle - 1) % orderings.length];
  const page = ((updatedUser.discoveryCycle - 1) % 6) + 1;

  await populateGamesForPreferences(preferences, { page, ordering });

  return getRecommendationsForUser(userId, { limit: 25, forceFetch: false });
}

module.exports = {
  SCORE_WEIGHTS,
  scoreGame,
  buildPlayedProfile,
  populateGamesForPreferences,
  getRecommendationsForUser,
  refreshRecommendationsForUser,
};
