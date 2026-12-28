const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      username: true,
      email: true,
      discoveryCycle: true,
      createdAt: true,
      updatedAt: true,
      preferences: true,
      _count: {
        select: {
          likedGames: true,
          interactions: true,
          playedGames: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError(404, 'User profile not found');
  }

  return sendSuccess(res, 200, 'Profile retrieved', {
    profile: {
      id: user.id,
      username: user.username,
      email: user.email,
      discoveryCycle: user.discoveryCycle,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      hasPreferences: Boolean(user.preferences),
      preferences: user.preferences,
      stats: {
        totalLiked: user._count.likedGames,
        totalInteractions: user._count.interactions,
        totalPlayed: user._count.playedGames,
      },
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { username, email, currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const updateData = {};

  if (username && username !== user.username) {
    const taken = await prisma.user.findFirst({
      where: { username, id: { not: user.id } },
      select: { id: true },
    });
    if (taken) {
      throw new ApiError(409, 'That username is already taken');
    }
    updateData.username = username;
  }

  if (email && email.toLowerCase() !== user.email) {
    const normalizedEmail = email.toLowerCase();
    const taken = await prisma.user.findFirst({
      where: { email: normalizedEmail, id: { not: user.id } },
      select: { id: true },
    });
    if (taken) {
      throw new ApiError(409, 'That email address is already in use');
    }
    updateData.email = normalizedEmail;
  }

  if (newPassword) {
    const isMatch = await bcrypt.compare(currentPassword || '', user.passwordHash);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    updateData.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  if (Object.keys(updateData).length === 0) {
    return sendSuccess(res, 200, 'No changes were submitted', {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        discoveryCycle: user.discoveryCycle,
      },
    });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: updateData,
    select: {
      id: true,
      username: true,
      email: true,
      discoveryCycle: true,
      updatedAt: true,
    },
  });

  return sendSuccess(res, 200, 'Profile updated successfully', { user: updated });
});

const deleteAccount = asyncHandler(async (req, res) => {
  await prisma.user.delete({ where: { id: req.user.id } });
  return sendSuccess(res, 200, 'Your account and all associated data have been permanently deleted');
});

module.exports = { getProfile, updateProfile, deleteAccount };
