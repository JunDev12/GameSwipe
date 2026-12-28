const { z } = require('zod');
const {
  GENRE_OPTIONS,
  PLATFORM_OPTIONS,
  GAME_MODE_OPTIONS,
  DIFFICULTY_OPTIONS,
  PRICE_RANGE_OPTIONS,
} = require('./gameHeuristics');

const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be at most 30 characters')
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, underscores, dots, and hyphens'),
    email: z.string().trim().email('Please provide a valid email address').max(255),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password is too long')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be at most 30 characters')
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, underscores, dots, and hyphens')
      .optional(),
    email: z.string().trim().email('Please provide a valid email address').max(255).optional(),
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'New password must include at least one letter')
      .regex(/[0-9]/, 'New password must include at least one number')
      .optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    { message: 'Current password is required to set a new password', path: ['currentPassword'] }
  );

const playedGameInputSchema = z.object({
  externalApiId: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(255),
  coverImage: z.string().url().optional().nullable(),
  releaseDate: z.string().optional().nullable(),
  genres: z.array(z.string()).optional().default([]),
  platforms: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  rating: z.number().min(0).max(5).optional().nullable(),
  developer: z.string().optional().nullable(),
  publisher: z.string().optional().nullable(),
});

const preferencesSchema = z.object({
  preferredGenres: z
    .array(z.enum(GENRE_OPTIONS))
    .min(1, 'Select at least one genre'),
  preferredPlatforms: z
    .array(z.enum(PLATFORM_OPTIONS))
    .min(1, 'Select at least one platform'),
  preferredGameModes: z
    .array(z.enum(GAME_MODE_OPTIONS))
    .min(1, 'Select at least one gaming experience'),
  preferredDifficulty: z.enum(DIFFICULTY_OPTIONS).default('No preference'),
  preferredPriceRange: z.enum(PRICE_RANGE_OPTIONS).default('No preference'),
  playedGameIds: z.array(z.number().int().positive()).optional().default([]),
  playedGames: z.array(playedGameInputSchema).optional().default([]),
});

const interactionSchema = z.object({
  gameId: z.number().int().positive('A valid gameId is required'),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  preferencesSchema,
  interactionSchema,
};
