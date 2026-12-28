const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/apiResponse');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, 429, 'Too many requests. Please slow down and try again shortly.'),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, 429, 'Too many authentication attempts. Please try again in 15 minutes.'),
});

const refreshLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, 429, 'Please wait a moment before refreshing recommendations again.'),
});

module.exports = { apiLimiter, authLimiter, refreshLimiter };
