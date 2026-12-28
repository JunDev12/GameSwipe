const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizePlatformNames,
  normalizeGenresForPreferences,
  inferGameModes,
  inferDifficulty,
  inferPriceTier,
} = require('../src/utils/gameHeuristics');
const { scoreGame, buildPlayedProfile } = require('../src/services/recommendationService');
const { registerSchema, preferencesSchema } = require('../src/utils/validators');

test('normalizePlatformNames groups vendor consoles cleanly', () => {
  const result = normalizePlatformNames(['PC', 'PlayStation 5', 'Xbox Series S/X', 'Nintendo Switch', 'iOS']);
  assert.deepEqual(result.sort(), ['Mobile', 'Nintendo Switch', 'PC', 'PlayStation', 'Xbox'].sort());
});

test('normalizeGenresForPreferences maps Shooter/RPG and tag genres', () => {
  const result = normalizeGenresForPreferences(['Shooter', 'Role-Playing (RPG)'], ['Open World', 'Horror']);
  assert.ok(result.includes('FPS'));
  assert.ok(result.includes('RPG'));
  assert.ok(result.includes('Open World'));
  assert.ok(result.includes('Horror'));
});

test('inferGameModes and inferDifficulty extract expected hints', () => {
  const modes = inferGameModes(['Singleplayer', 'Story Rich', 'Co-op'], ['RPG']);
  assert.ok(modes.includes('Single-player'));
  assert.ok(modes.includes('Story-driven'));
  assert.ok(modes.includes('Co-op'));

  assert.equal(inferDifficulty(['Souls-like', 'Atmospheric'], ['Action']), 'Hardcore');
  assert.equal(inferDifficulty(['Cozy', 'Relaxing'], ['Casual']), 'Easy');
});

test('inferPriceTier identifies Free-to-play games', () => {
  assert.equal(
    inferPriceTier({ tags: ['Free to Play'], genres: ['FPS'], releaseDate: '2022-01-01', publisher: 'Valve' }),
    'Free-to-play'
  );
});

test('scoreGame ranks matching preference games ahead of unrelated games', () => {
  const prefs = {
    preferredGenres: ['RPG', 'Open World'],
    preferredPlatforms: ['PC', 'PlayStation'],
    preferredGameModes: ['Single-player', 'Story-driven'],
    preferredDifficulty: 'Hardcore',
    preferredPriceRange: '$30–$60',
  };

  const playedProfile = buildPlayedProfile([
    { externalApiId: '1', genres: ['RPG'], tags: ['Souls-like'], developer: 'FromSoftware' },
  ]);

  const matchGame = {
    title: 'Elden Ring',
    genres: ['RPG', 'Open World'],
    platforms: ['PC', 'PlayStation'],
    tags: ['Singleplayer', 'Story Rich', 'Souls-like'],
    developer: 'FromSoftware',
    priceTier: '$30–$60',
    rating: 4.5,
  };

  const unrelatedGame = {
    title: 'Tiny Puzzle Match',
    genres: ['Puzzle'],
    platforms: ['Mobile'],
    tags: ['Casual'],
    developer: 'Other Studio',
    priceTier: 'Free-to-play',
    rating: 3.1,
  };

  const high = scoreGame(matchGame, prefs, playedProfile);
  const low = scoreGame(unrelatedGame, prefs, playedProfile);

  assert.ok(high.score > low.score + 60, `Expected ${high.score} to vastly exceed ${low.score}`);
  assert.ok(high.matchReasons.length > 0);
});

test('validators enforce password confirmation and required preferences', () => {
  const badReg = registerSchema.safeParse({
    username: 'player1',
    email: 'p@example.com',
    password: 'Password1',
    confirmPassword: 'Password2',
  });
  assert.equal(badReg.success, false);

  const okPref = preferencesSchema.safeParse({
    preferredGenres: ['RPG'],
    preferredPlatforms: ['PC'],
    preferredGameModes: ['Single-player'],
    preferredDifficulty: 'Moderate',
    preferredPriceRange: 'No preference',
  });
  assert.equal(okPref.success, true);
});
