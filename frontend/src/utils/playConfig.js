const PLAY_SETTINGS_PREFIX = 'tw_play_settings_v1';

export const DEFAULT_PLAY_SETTINGS = {
  enabled: true,
  guidedUnder24Enabled: false,
  sessionMinutes: 15,
  difficulty: 'auto',
  allowAudio: false,
};

export function calculateAgeMonths(dateOfBirth, referenceDate = new Date()) {
  if (!dateOfBirth) return null;
  const dob = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;

  const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
  let months = (ref.getFullYear() - dob.getFullYear()) * 12 + (ref.getMonth() - dob.getMonth());
  if (ref.getDate() < dob.getDate()) {
    months -= 1;
  }
  return Math.max(0, months);
}

export function getAgeStage(ageMonths) {
  if (ageMonths === null || ageMonths === undefined) {
    return {
      id: '2_3',
      label: '2–3 Years',
      subtitle: 'Gentle preschool play (age profile uncalibrated)',
      offlineFirst: false,
      parentGuided: false,
      recommendedDifficulty: 'gentle',
      allowedGameIds: ['colors', 'shapes', 'alphabet', 'counting', 'coloring'],
    };
  }
  if (ageMonths < 18) {
    return {
      id: 'under_18m',
      label: 'Under 18 Months',
      subtitle: 'Offline-first caregiver-baby sensory play recommended',
      offlineFirst: true,
      parentGuided: false,
      recommendedDifficulty: 'gentle',
      allowedGameIds: [],
    };
  }
  if (ageMonths < 24) {
    return {
      id: '18_24m',
      label: '18–24 Months',
      subtitle: 'Parent-guided co-play (off by default unless enabled by parent)',
      offlineFirst: false,
      parentGuided: true,
      recommendedDifficulty: 'gentle',
      allowedGameIds: ['colors', 'shapes'],
    };
  }
  if (ageMonths < 48) {
    return {
      id: '2_3',
      label: '2–3 Years',
      subtitle: 'Early colors, shapes, counting, phonics, and free drawing',
      offlineFirst: false,
      parentGuided: false,
      recommendedDifficulty: 'gentle',
      allowedGameIds: ['colors', 'shapes', 'alphabet', 'counting', 'coloring'],
    };
  }
  if (ageMonths < 72) {
    return {
      id: '4_5',
      label: '4–5 Years',
      subtitle: 'Full preschool discovery across all 8 calm mini-games',
      offlineFirst: false,
      parentGuided: false,
      recommendedDifficulty: 'standard',
      allowedGameIds: [
        'colors',
        'shapes',
        'memory',
        'alphabet',
        'counting',
        'puzzles',
        'coloring',
        'logic',
      ],
    };
  }
  if (ageMonths < 96) {
    return {
      id: '6_8',
      label: '6–8 Years',
      subtitle: 'Pattern memory, spatial puzzles, counting, and calm logic',
      offlineFirst: false,
      parentGuided: false,
      recommendedDifficulty: 'standard',
      allowedGameIds: [
        'colors',
        'shapes',
        'memory',
        'alphabet',
        'counting',
        'puzzles',
        'coloring',
        'logic',
      ],
    };
  }
  return {
    id: 'older',
    label: '8+ Years',
    subtitle: 'Extended memory, puzzle, and logic challenges',
    offlineFirst: false,
    parentGuided: false,
    recommendedDifficulty: 'challenge',
    allowedGameIds: [
      'colors',
      'shapes',
      'memory',
      'alphabet',
      'counting',
      'puzzles',
      'coloring',
      'logic',
    ],
  };
}

export const OFFLINE_PLAY_IDEAS = [
  {
    id: 'mirror-smiles',
    title: 'Face-to-Face Mirror Play',
    ageHint: '0–18 months',
    prompt: 'Sit comfortably with your baby, make gentle smiling expressions, and pause so they respond with coos or reaches.',
  },
  {
    id: 'soft-scarf-peekaboo',
    title: 'Silk Scarf Peek-a-Boo',
    ageHint: '4–18 months',
    prompt: 'Gently drape a breathable muslin cloth over your fingers or a plush toy and reveal slowly to build object permanence.',
  },
  {
    id: 'basket-textures',
    title: 'Safe Texture Basket',
    ageHint: '6–18 months',
    prompt: 'Offer 3 large household textures under supervision—wooden spoon, cotton washcloth, crinkly paper—naming each word calmly.',
  },
  {
    id: 'garden-walk-listen',
    title: 'Quiet Window & Leaf Walk',
    ageHint: 'All early ages',
    prompt: 'Look out a sunlit window or walk outdoors, naming birds, breezes, clouds, and green leaves in unhurried sentences.',
  },
];

export const PLAY_CATALOG = [
  {
    id: 'colors',
    route: '/play/colors',
    title: 'Color Explorer',
    shortDesc: 'Tap matching warm nature swatches and hear calm encouragement.',
    ageTag: '18m – 8y',
    accent: 'bg-[#E1DDEB]',
    badgeColor: '#343B59',
  },
  {
    id: 'shapes',
    route: '/play/shapes',
    title: 'Shape Matcher',
    shortDesc: 'Match circles, stars, hearts, and botanical leaves into their slots.',
    ageTag: '18m – 8y',
    accent: 'bg-sage-100',
    badgeColor: '#304B40',
  },
  {
    id: 'counting',
    route: '/play/counting',
    title: 'Counting Meadow',
    shortDesc: 'Count gentle butterflies, apples, and clouds together step by step.',
    ageTag: '2 – 8y',
    accent: 'bg-peach-100',
    badgeColor: '#C88F78',
  },
  {
    id: 'alphabet',
    route: '/play/alphabet',
    title: 'Alphabet & Phonics',
    shortDesc: 'Discover letters A–Z with friendly nature words and optional audio.',
    ageTag: '2 – 8y',
    accent: 'bg-[#F8F3EA]',
    badgeColor: '#829B87',
  },
  {
    id: 'coloring',
    route: '/play/coloring',
    title: 'Little Artist Canvas',
    shortDesc: 'Freehand drawing with calming earth pigments, eraser, undo & local save.',
    ageTag: '2 – 8y+',
    accent: 'bg-[#E1DDEB]',
    badgeColor: '#343B59',
  },
  {
    id: 'memory',
    route: '/play/memory',
    title: 'Animal Memory Flip',
    shortDesc: 'Calmly flip illustrated creature tiles to uncover matching pairs.',
    ageTag: '4 – 8y+',
    accent: 'bg-sage-100',
    badgeColor: '#304B40',
  },
  {
    id: 'puzzles',
    route: '/play/puzzles',
    title: 'Gentle Story Puzzle',
    shortDesc: 'Swap tile pieces calmly via click/tap to complete an illustrated scene.',
    ageTag: '4 – 8y+',
    accent: 'bg-peach-100',
    badgeColor: '#C88F78',
  },
  {
    id: 'logic',
    route: '/play/logic',
    title: 'Calm Logic Patterns',
    shortDesc: 'Complete nature sequences and spot the gentle odd shape out.',
    ageTag: '4 – 8y+',
    accent: 'bg-[#F8F3EA]',
    badgeColor: '#343B59',
  },
];

export function loadPlaySettings(babyId) {
  const key = `${PLAY_SETTINGS_PREFIX}_${babyId || 'default'}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { ...DEFAULT_PLAY_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      guidedUnder24Enabled: Boolean(parsed.guidedUnder24Enabled),
      sessionMinutes: [5, 10, 15, 20].includes(Number(parsed.sessionMinutes))
        ? Number(parsed.sessionMinutes)
        : 15,
      difficulty: ['auto', 'gentle', 'standard', 'challenge'].includes(parsed.difficulty)
        ? parsed.difficulty
        : 'auto',
      allowAudio: Boolean(parsed.allowAudio),
    };
  } catch {
    return { ...DEFAULT_PLAY_SETTINGS };
  }
}

export function savePlaySettings(babyId, settings) {
  const key = `${PLAY_SETTINGS_PREFIX}_${babyId || 'default'}`;
  try {
    localStorage.setItem(key, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function resolveDifficulty(stage, playSettings) {
  if (playSettings?.difficulty && playSettings.difficulty !== 'auto') {
    return playSettings.difficulty;
  }
  return stage?.recommendedDifficulty || 'gentle';
}
