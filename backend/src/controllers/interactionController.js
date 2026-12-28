const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { formatGame } = require('../services/gameCacheService');

const likeGame = asyncHandler(async (req, res) => {
  const { gameId } = req.body;
  const userId = req.user.id;

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    throw new ApiError(404, 'Game not found');
  }

  const cycleNumber = req.user.discoveryCycle || 1;

  const result = await prisma.$transaction(async (tx) => {
    const liked = await tx.likedGame.upsert({
      where: { userId_gameId: { userId, gameId } },
      create: { userId, gameId },
      update: {},
    });

    const interaction = await tx.userGameInteraction.create({
      data: {
        userId,
        gameId,
        interactionType: 'LIKE',
        cycleNumber,
      },
    });

    return { liked, interaction };
  });

  return sendSuccess(res, 201, 'Game added to your liked collection', {
    likedGame: {
      id: result.liked.id,
      gameId: result.liked.gameId,
      createdAt: result.liked.createdAt,
      game: formatGame(game),
    },
    interactionId: result.interaction.id,
  });
});

const skipGame = asyncHandler(async (req, res) => {
  const { gameId } = req.body;
  const userId = req.user.id;

  const game = await prisma.game.findUnique({ where: { id: gameId }, select: { id: true } });
  if (!game) {
    throw new ApiError(404, 'Game not found');
  }

  const cycleNumber = req.user.discoveryCycle || 1;

  const interaction = await prisma.userGameInteraction.create({
    data: {
      userId,
      gameId,
      interactionType: 'SKIP',
      cycleNumber,
    },
  });

  return sendSuccess(res, 201, 'Game skipped for this discovery cycle', {
    interaction: {
      id: interaction.id,
      gameId: interaction.gameId,
      interactionType: interaction.interactionType,
      cycleNumber: interaction.cycleNumber,
      createdAt: interaction.createdAt,
    },
  });
});

const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const type = req.query.type === 'LIKE' || req.query.type === 'SKIP' ? req.query.type : undefined;

  const where = {
    userId: req.user.id,
    ...(type ? { interactionType: type } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.userGameInteraction.findMany({
      where,
      include: { game: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.userGameInteraction.count({ where }),
  ]);

  return sendSuccess(res, 200, 'Interaction history retrieved', {
    history: items.map((row) => ({
      id: row.id,
      interactionType: row.interactionType,
      cycleNumber: row.cycleNumber,
      createdAt: row.createdAt,
      game: formatGame(row.game),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

module.exports = { likeGame, skipGame, getHistory };
