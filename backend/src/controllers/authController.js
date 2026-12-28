const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

function signToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedEmail }, { username }],
    },
    select: { email: true, username: true },
  });

  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    throw new ApiError(409, 'That username is already taken');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      username,
      email: normalizedEmail,
      passwordHash,
    },
    select: {
      id: true,
      username: true,
      email: true,
      discoveryCycle: true,
      createdAt: true,
    },
  });

  const token = signToken(user.id);

  return sendSuccess(res, 201, 'Account created successfully', {
    token,
    user: { ...user, hasPreferences: false },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      preferences: { select: { id: true } },
    },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user.id);

  return sendSuccess(res, 200, 'Logged in successfully', {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      discoveryCycle: user.discoveryCycle,
      createdAt: user.createdAt,
      hasPreferences: Boolean(user.preferences),
    },
  });
});

const logout = asyncHandler(async (_req, res) => {
  return sendSuccess(res, 200, 'Logged out successfully');
});

const getMe = asyncHandler(async (req, res) => {
  const preference = await prisma.userPreference.findUnique({
    where: { userId: req.user.id },
    select: { id: true },
  });

  return sendSuccess(res, 200, 'Current user retrieved', {
    user: {
      ...req.user,
      hasPreferences: Boolean(preference),
    },
  });
});

module.exports = { register, login, logout, getMe };
