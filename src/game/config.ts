// Every game number lives here so it's easy to tune. See SPEC.md, "Core rules and numbers".

export const WORDS_PER_DAY = 2;

export const COINS = {
  wordPosted: 10,
  recipeStudied: 2,
  recipeStudiedMaxPerDay: 6,
  rightAnswer: 5,
  allGuestsServedBonus: 5,
  streak7Bonus: 30,
  themeSetBonus: 100,
  outfitColorChange: 10,
} as const;

export const CAFE = {
  minGuests: 3,
  maxGuests: 5,
  maxNewWordGuests: 4,
  /** Review guests per day (plus one more with the Extra seat upgrade). */
  reviewGuests: 1,
  /** Days after a wrong answer when the word comes back for review. */
  reviewAfterDays: [1, 3, 7],
  masteredReviewDays: 30,
  /** A word can be ordered from the day after it was studied. */
  studyWaitDays: 1,
} as const;

export const LEVELS = { min: 1, max: 5 } as const;

/** Affinity gains, in percentage points. */
export const AFFINITY = {
  rightServe: 10,
  wrongServe: 3,
  likesCafeItem: 4,
  likesOutfit: 4,
  /** Rare guests, or serving in another member's café, gain this fraction. */
  rareOrVisitFactor: 0.5,
  max: 100,
  stages: { friend: 25, goodFriend: 50, closeFriend: 75, bestFriendTest: 90, bestFriend: 100 },
} as const;

export const SHOP = {
  itemsPerDay: 6,
  rarityWeights: { common: 60, rare: 32, unique: 8 },
  prices: {
    common: [30, 80],
    rare: [120, 250],
    unique: [400, 600],
  },
} as const;

export const UPGRADES = {
  hintJar: { price: 120, usesPerDay: 1 },
  tryAgain: { price: 200, usesPerDay: 1 },
  extraSeat: { price: 250, extraReviewGuests: 1 },
} as const;

export const STREET_MILESTONES = [
  { bricks: 40, decor: 'lamp' },
  { bricks: 80, decor: 'bench' },
  { bricks: 120, decor: 'fountain' },
  { bricks: 200, decor: 'bridge' },
] as const;

/** Players' word-bank picks. */
export const DISTRACTORS = { precompute: 6, perQuestion: 3, circleWordsFrom: 8 } as const;

export const STARTER_ANIMALS = ['bear', 'cat', 'rabbit'] as const;

/** Guest letters (SPEC 7). */
export const LETTERS = {
  /** A guest starts writing at this affinity (Good friend). */
  fromAffinity: 50,
  /** Then writes again after this many days. */
  everyDays: 7,
  /** The same template isn't sent to the same player again within this many days. */
  noRepeatDays: 30,
  /** At most this many new letters arrive on one day; the rest come on later days. */
  maxNewPerDay: 2,
} as const;
