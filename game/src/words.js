// Blend Lab's word list: every pair is a real portmanteau (two words mashed into one),
// checked against common dictionaries. Each entry carries both ingredients with a
// one-line clue, the blend itself, and what the blend means. `kind` decides the round:
// "blend" shows the two ingredients and asks for the blend; "reverse" shows the blend
// plus one ingredient and asks for the missing one. `tier` ramps the difficulty:
// 1 = words most people know, 2 = familiar but less obvious, 3 = rare delights.

export const WORDS = [
  // ---- tier 1: everyday blends ----
  {
    id: 'smog', kind: 'blend', tier: 1,
    a: 'smoke', clueA: 'What rises from chimneys',
    b: 'fog', clueB: 'Thick mist in the air',
    answer: 'smog', answerClue: 'The dirty haze hanging over a city',
  },
  {
    id: 'brunch', kind: 'blend', tier: 1,
    a: 'breakfast', clueA: 'The morning meal',
    b: 'lunch', clueB: 'The midday meal',
    answer: 'brunch', answerClue: 'A late-morning meal that covers both',
  },
  {
    id: 'motel', kind: 'blend', tier: 1,
    a: 'motor', clueA: 'What powers a car',
    b: 'hotel', clueB: 'A place to sleep on a trip',
    answer: 'motel', answerClue: 'A roadside hotel built for drivers',
  },
  {
    id: 'spork', kind: 'blend', tier: 1,
    a: 'spoon', clueA: 'You eat soup with it',
    b: 'fork', clueB: 'You eat salad with it',
    answer: 'spork', answerClue: 'One utensil that does two jobs',
  },
  {
    id: 'frenemy', kind: 'blend', tier: 1,
    a: 'friend', clueA: 'Your best mate',
    b: 'enemy', clueB: 'Your rival',
    answer: 'frenemy', answerClue: 'A friend who sometimes acts like a rival',
  },
  {
    id: 'chillax', kind: 'blend', tier: 1,
    a: 'chill', clueA: 'To cool down',
    b: 'relax', clueB: 'To unwind',
    answer: 'chillax', answerClue: 'To relax completely (informal, but real)',
  },
  // ---- tier 2: familiar but less obvious ----
  {
    id: 'webinar', kind: 'blend', tier: 2,
    a: 'web', clueA: 'The internet',
    b: 'seminar', clueB: 'A teaching session',
    answer: 'webinar', answerClue: 'A seminar held online',
  },
  {
    id: 'emoticon', kind: 'blend', tier: 2,
    a: 'emotion', clueA: 'A feeling',
    b: 'icon', clueB: 'A small picture',
    answer: 'emoticon', answerClue: 'A face made of keyboard symbols, like :-)',
  },
  {
    id: 'glamping', kind: 'blend', tier: 2,
    a: 'glamorous', clueA: 'Fancy and luxurious',
    b: 'camping', clueB: 'Sleeping outdoors in a tent',
    answer: 'glamping', answerClue: 'Camping with real beds and hot showers',
  },
  {
    id: 'mocktail', kind: 'blend', tier: 2,
    a: 'mock', clueA: 'Pretend, not real',
    b: 'cocktail', clueB: 'A mixed drink',
    answer: 'mocktail', answerClue: 'A cocktail with no alcohol in it',
  },
  {
    id: 'staycation', kind: 'blend', tier: 2,
    a: 'stay', clueA: 'To remain at home',
    b: 'vacation', clueB: 'Time off work',
    answer: 'staycation', answerClue: 'A holiday spent at home',
  },
  {
    id: 'vlog', kind: 'blend', tier: 2,
    a: 'video', clueA: 'Moving pictures',
    b: 'log', clueB: 'A diary or record',
    answer: 'vlog', answerClue: 'A video diary',
  },
  // ---- reverse rounds: the blend is given, one ingredient is missing ----
  {
    id: 'motel-rev', kind: 'reverse', tier: 2,
    a: 'motor', clueA: 'What powers a car',
    b: 'hotel', clueB: 'A place to sleep on a trip',
    answer: 'hotel', answerClue: 'A roadside hotel built for drivers',
    blendShown: 'motel',
  },
  {
    id: 'webinar-rev', kind: 'reverse', tier: 2,
    a: 'web', clueA: 'The internet',
    b: 'seminar', clueB: 'A teaching session',
    answer: 'seminar', answerClue: 'A seminar held online',
    blendShown: 'webinar',
  },
  // ---- tier 3: rare delights, including Lewis Carroll's inventions ----
  {
    id: 'chortle', kind: 'blend', tier: 3,
    a: 'chuckle', clueA: 'A quiet laugh',
    b: 'snort', clueB: 'A noisy breath out',
    answer: 'chortle', answerClue: 'A joyful laugh-word, coined by Lewis Carroll',
  },
  {
    id: 'slithy', kind: 'blend', tier: 3,
    a: 'lithe', clueA: 'Graceful and slim',
    b: 'slimy', clueB: 'Slippery and slick',
    answer: 'slithy', answerClue: 'Carroll’s Jabberwocky word: lithe + slimy',
  },
  {
    id: 'edutainment', kind: 'blend', tier: 3,
    a: 'education', clueA: 'Learning',
    b: 'entertainment', clueB: 'Fun and games',
    answer: 'edutainment', answerClue: 'Learning disguised as fun',
  },
  {
    id: 'netiquette', kind: 'blend', tier: 3,
    a: 'network', clueA: 'Computers linked up',
    b: 'etiquette', clueB: 'Good manners',
    answer: 'netiquette', answerClue: 'Good manners online',
  },
];

// A game is 10 rounds: 4 easy blends, 2 medium blends, 2 reverses, 2 hard blends.
// The plan is a recipe, not a fixed list: `pick` draws without replacement from a tier.
export const ROUND_PLAN = [
  { kind: 'blend', tier: 1, count: 4 },
  { kind: 'blend', tier: 2, count: 2 },
  { kind: 'reverse', tier: 2, count: 2 },
  { kind: 'blend', tier: 3, count: 2 },
];

export const TOTAL_ROUNDS = 10;
export const ROUND_SECONDS = 30;
export const MAX_WRONG = 3;
export const MAX_HINTS = 3;
export const HINT_COST = 15;
export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 50;
export const STREAK_STEP = 10;
export const STREAK_CAP = 50;

// Grades on the final total: a perfect-feeling run lands near 1,300.
export function gradeFor(total) {
  if (total >= 1200) return { grade: 'S', line: 'Master Blender — the lab salutes you.' };
  if (total >= 950) return { grade: 'A', line: 'Word Chef — blends worth bottling.' };
  if (total >= 700) return { grade: 'B', line: 'Lab Regular — solid mashing.' };
  if (total >= 450) return { grade: 'C', line: 'Apprentice — the flasks are warming up.' };
  return { grade: 'D', line: 'First day in the lab — try again!' };
}
