const { Prisma } = require('@prisma/client');
const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');
const { sendError } = require('../utils/apiResponse');
const { env } = require('../config/env');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  // Zod validation error
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  }

  // Prisma known request errors (TiDB / MySQL)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(', ')
        : String(err.meta?.target || 'field');
      message = `A record with that ${target} already exists`;
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Requested resource was not found';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid reference to a related record';
    } else if (err.code === 'P1001' || err.code === 'P1002') {
      statusCode = 503;
      message = 'Database service is currently unreachable';
    }
  } else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = 503;
    message = 'Database connection failed. Check DATABASE_URL configuration.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body';
  }

  if (statusCode >= 500 && env.isProduction) {
    message = statusCode === 503 ? message : 'An unexpected server error occurred';
  }

  if (!env.isProduction && statusCode >= 500) {
    console.error('[errorHandler]', err);
  }

  return sendError(res, statusCode, message, errors);
}

module.exports = { notFoundHandler, errorHandler };
