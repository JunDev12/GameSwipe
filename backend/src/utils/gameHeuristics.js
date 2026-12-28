const GENRE_OPTIONS = [
  'Action',
  'Adventure',
  'RPG',
  'FPS',
  'Strategy',
  'Simulation',
  'Horror',
  'Survival',
  'Racing',
  'Sports',
  'Puzzle',
  'Fighting',
  'Indie',
  'Open World',
];

const PLATFORM_OPTIONS = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile'];

const GAME_MODE_OPTIONS = [
  'Single-player',
  'Multiplayer',
  'Co-op',
  'Competitive',
  'Casual',
  'Story-driven',
];

const DIFFICULTY_OPTIONS = ['Easy', 'Moderate', 'Challenging', 'Hardcore', 'No preference'];

const PRICE_RANGE_OPTIONS = [
  'Free-to-play',
  'Under $10',
  '$10–$30',
  '$30–$60',
  '$60+',
  'No preference',
];

// Maps our genre preferences to RAWG API genre slugs or tag slugs
const GENRE_TO_RAWG = {
  Action: { type: 'genre', slug: 'action' },
  Adventure: { type: 'genre', slug: 'adventure' },
  RPG: { type: 'genre', slug: 'role-playing-games-rpg' },
  FPS: { type: 'genre', slug: 'shooter' },
  Strategy: { type: 'genre', slug: 'strategy' },
  Simulation: { type: 'genre', slug: 'simulation' },
  Horror: { type: 'tag', slug: 'horror' },
  Survival: { type: 'tag', slug: 'survival' },
  Racing: { type: 'genre', slug: 'racing' },
  Sports: { type: 'genre', slug: 'sports' },
  Puzzle: { type: 'genre', slug: 'puzzle' },
  Fighting: { type: 'genre', slug: 'fighting' },
  Indie: { type: 'genre', slug: 'indie' },
  'Open World': { type: 'tag', slug: 'open-world' },
};

// Maps our platform options to RAWG parent_platforms IDs
const PLATFORM_TO_RAWG_IDS = {
  PC: ['1'],
  PlayStation: ['2'],
  Xbox: ['3'],
  'Nintendo Switch': ['7'],
  Mobile: ['4', '8'],
};

const MODE_KEYWORDS = {
  'Single-player': ['singleplayer', 'single-player', 'solo'],
  Multiplayer: ['multiplayer', 'online multiplayer', 'massively multiplayer', 'mmo'],
  'Co-op': ['co-op', 'coop', 'online co-op', 'local co-op', 'cooperative'],
  Competitive: ['competitive', 'pvp', 'esports', 'multiplayer pvp', 'battle royale'],
  Casual: ['casual', 'relaxing', 'cozy', 'family friendly'],
  'Story-driven': ['story rich', 'narrative', 'choices matter', 'cinematic', 'visual novel'],
};

const DIFFICULTY_KEYWORDS = {
  Hardcore: ['souls-like', 'soulslike', 'hardcore', 'unforgiving', 'roguelike', 'permadeath'],
  Challenging: ['difficult', 'challenging', 'tactical', 'action-rpg', 'strategy', 'roguelite'],
  Easy: ['casual', 'relaxing', 'family friendly', 'cozy', 'walking simulator'],
};

function toLowerArray(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
}

function normalizePlatformNames(rawPlatforms) {
  const names = new Set();
  for (const raw of rawPlatforms || []) {
    const lower = String(raw).toLowerCase();
    if (lower.includes('pc') || lower.includes('windows') || lower.includes('linux') || lower.includes('mac')) {
      names.add('PC');
    } else if (lower.includes('playstation') || lower.includes('ps4') || lower.includes('ps5') || lower.includes('ps3')) {
      names.add('PlayStation');
    } else if (lower.includes('xbox')) {
      names.add('Xbox');
    } else if (lower.includes('nintendo') || lower.includes('switch')) {
      names.add('Nintendo Switch');
    } else if (lower.includes('ios') || lower.includes('android') || lower.includes('mobile')) {
      names.add('Mobile');
    }
  }
  return Array.from(names);
}

function inferGameModes(tags = [], genres = []) {
  const haystack = [...toLowerArray(tags), ...toLowerArray(genres)];
  const matched = [];
  for (const [mode, keywords] of Object.entries(MODE_KEYWORDS)) {
    if (keywords.some((kw) => haystack.some((entry) => entry.includes(kw)))) {
      matched.push(mode);
    }
  }
  if (matched.length === 0) {
    matched.push('Single-player');
  }
  return matched;
}

function inferDifficulty(tags = [], genres = []) {
  const haystack = [...toLowerArray(tags), ...toLowerArray(genres)];
  for (const level of ['Hardcore', 'Challenging', 'Easy']) {
    const keywords = DIFFICULTY_KEYWORDS[level];
    if (keywords.some((kw) => haystack.some((entry) => entry.includes(kw)))) {
      return level;
    }
  }
  return 'Moderate';
}

/**
 * RAWG does not expose live retail prices.
 * We infer an approximate price tier from tags, genres, and release year.
 */
function inferPriceTier({ tags = [], genres = [], releaseDate = null, publisher = '' }) {
  const tagList = toLowerArray(tags);
  const genreList = toLowerArray(genres);
  const pubLower = String(publisher || '').toLowerCase();

  if (tagList.some((t) => t.includes('free to play') || t.includes('free-to-play') || t === 'f2p')) {
    return 'Free-to-play';
  }

  const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : null;
  const currentYear = new Date().getFullYear();
  const isIndie = genreList.includes('indie') || tagList.includes('indie');
  const majorPublishers = [
    'electronic arts',
    'ubisoft',
    'sony',
    'microsoft',
    'nintendo',
    'take-two',
    'rockstar',
    'activision',
    'square enix',
    'capcom',
    'bandai namco',
    'bethesda',
    'sega',
    'warner bros',
    'cd projekt',
    'fromsoftware',
  ];
  const isMajor = majorPublishers.some((p) => pubLower.includes(p));

  if (isIndie) {
    if (releaseYear && currentYear - releaseYear >= 7) return 'Under $10';
    return '$10–$30';
  }

  if (isMajor && releaseYear && currentYear - releaseYear <= 2) {
    return '$60+';
  }

  if (releaseYear && currentYear - releaseYear >= 8) {
    return 'Under $10';
  }

  if (releaseYear && currentYear - releaseYear >= 4) {
    return '$10–$30';
  }

  return '$30–$60';
}

function normalizeGenresForPreferences(genres = [], tags = []) {
  const normalized = new Set();
  const genreLower = toLowerArray(genres);
  const tagLower = toLowerArray(tags);

  for (const g of genres) {
    const lower = String(g).toLowerCase();
    if (lower === 'shooter') normalized.add('FPS');
    else if (lower === 'rpg' || lower.includes('role-playing')) normalized.add('RPG');
    else if (GENRE_OPTIONS.map((o) => o.toLowerCase()).includes(lower)) {
      const exact = GENRE_OPTIONS.find((o) => o.toLowerCase() === lower);
      if (exact) normalized.add(exact);
    } else if (g) {
      normalized.add(g);
    }
  }

  if (tagLower.some((t) => t.includes('horror')) && !normalized.has('Horror')) {
    normalized.add('Horror');
  }
  if (tagLower.some((t) => t.includes('survival')) && !normalized.has('Survival')) {
    normalized.add('Survival');
  }
  if (tagLower.some((t) => t.includes('open world') || t.includes('open-world')) && !normalized.has('Open World')) {
    normalized.add('Open World');
  }
  if ((tagLower.includes('fps') || tagLower.includes('first-person')) && genreLower.includes('shooter')) {
    normalized.add('FPS');
  }

  return Array.from(normalized);
}

module.exports = {
  GENRE_OPTIONS,
  PLATFORM_OPTIONS,
  GAME_MODE_OPTIONS,
  DIFFICULTY_OPTIONS,
  PRICE_RANGE_OPTIONS,
  GENRE_TO_RAWG,
  PLATFORM_TO_RAWG_IDS,
  normalizePlatformNames,
  normalizeGenresForPreferences,
  inferGameModes,
  inferDifficulty,
  inferPriceTier,
  toLowerArray,
};
