export const GENRE_OPTIONS = [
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

export const PLATFORM_OPTIONS = [
  'PC',
  'PlayStation',
  'Xbox',
  'Nintendo Switch',
  'Mobile',
];

export const GAME_MODE_OPTIONS = [
  { value: 'Single-player', description: 'Immersive solo campaigns & journeys' },
  { value: 'Multiplayer', description: 'Online worlds & community lobbies' },
  { value: 'Co-op', description: 'Team up with friends against the game' },
  { value: 'Competitive', description: 'Ranked matches, PvP & high-skill arenas' },
  { value: 'Casual', description: 'Relaxed, pick-up-and-play sessions' },
  { value: 'Story-driven', description: 'Rich narratives & memorable characters' },
];

export const DIFFICULTY_OPTIONS = [
  { value: 'Easy', description: 'Accessible & relaxing' },
  { value: 'Moderate', description: 'Balanced challenge' },
  { value: 'Challenging', description: 'Rewards mastery & skill' },
  { value: 'Hardcore', description: 'Punishing & intense' },
  { value: 'No preference', description: 'Open to any challenge level' },
];

export const PRICE_RANGE_OPTIONS = [
  'Free-to-play',
  'Under $10',
  '$10–$30',
  '$30–$60',
  '$60+',
  'No preference',
];

export const FALLBACK_COVER =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="50%" stop-color="#111827"/>
          <stop offset="100%" stop-color="#0C4A6E"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="400" cy="220" r="56" fill="#8B5CF6" fill-opacity="0.18" stroke="#8B5CF6" stroke-width="2"/>
      <text x="400" y="230" font-family="sans-serif" font-size="36" fill="#C4B5FD" text-anchor="middle">🎮</text>
      <text x="400" y="315" font-family="sans-serif" font-size="22" font-weight="600" fill="#E2E8F0" text-anchor="middle">GameSwipe Artwork</text>
    </svg>
  `);
