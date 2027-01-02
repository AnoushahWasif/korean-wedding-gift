import type { Closeness, Region, Relation } from './answers';
import type { SourceId } from './sources';

/**
 * The research, as numbers. Nothing here knows about the interface, and nothing in the interface holds an amount.
 * docs/ALGORITHM.md explains how each figure was taken from its source.
 */

/** When the sources were last read. The page warns once this is older than STALE_AFTER_MONTHS. */
export const REVIEWED_ON = '2027-01-02';
export const STALE_AFTER_MONTHS = 18;

/**
 * survey: a survey asked this question and the figure is its answer.
 * derived: worked out from survey figures that asked something close to it.
 * judgement: no usable figure was found, so this is a stated guess.
 * law: a legal limit.
 */
export type Evidence = 'survey' | 'derived' | 'judgement' | 'law';

export interface Base {
  amount: number;
  low: number;
  high: number;
  evidence: Evidence;
  sources: SourceId[];
}

const base = (amount: number, low: number, high: number, evidence: Evidence, ...sources: SourceId[]): Base => ({
  amount,
  low,
  high,
  evidence,
  sources,
});

/** One adult who attends and eats an ordinarily priced meal. */
export const BASES: Record<Relation, Record<Closeness, Base>> = {
  friend: {
    distant: base(80_000, 50_000, 100_000, 'survey', 'kbCard2023', 'incruit2023'),
    regular: base(110_000, 100_000, 150_000, 'derived', 'chosun2026', 'gayeon2026'),
    close: base(160_000, 100_000, 200_000, 'derived', 'kbCard2023', 'gayeon2026'),
    veryClose: base(200_000, 100_000, 300_000, 'survey', 'incruit2023'),
  },
  coworker: {
    distant: base(80_000, 50_000, 100_000, 'derived', 'incruit2025', 'kbCard2023'),
    regular: base(100_000, 50_000, 100_000, 'survey', 'incruit2025'),
    close: base(117_000, 100_000, 200_000, 'survey', 'incruit2025'),
    veryClose: base(150_000, 100_000, 200_000, 'derived', 'incruit2025', 'kbCard2023'),
  },
  manager: {
    distant: base(80_000, 50_000, 100_000, 'judgement', 'incruit2025', 'boss2012'),
    regular: base(100_000, 50_000, 200_000, 'derived', 'incruit2025', 'boss2012'),
    close: base(120_000, 100_000, 200_000, 'derived', 'incruit2025', 'boss2012'),
    veryClose: base(150_000, 100_000, 200_000, 'judgement', 'incruit2025', 'boss2012'),
  },
  junior: {
    distant: base(80_000, 50_000, 100_000, 'judgement', 'incruit2025', 'guide2026'),
    regular: base(100_000, 100_000, 200_000, 'judgement', 'incruit2025', 'guide2026'),
    close: base(120_000, 100_000, 200_000, 'judgement', 'incruit2025', 'guide2026'),
    veryClose: base(150_000, 100_000, 200_000, 'judgement', 'incruit2025', 'guide2026'),
  },
  // Korean kinship counts steps: siblings are 2, nieces, nephews, aunts and uncles are 3, first cousins are 4.
  closeFamily: {
    distant: base(300_000, 200_000, 500_000, 'derived', 'kbCard2023'),
    regular: base(500_000, 300_000, 1_000_000, 'derived', 'kbCard2023'),
    close: base(900_000, 500_000, 1_000_000, 'survey', 'kbCard2023'),
    veryClose: base(1_000_000, 500_000, 2_000_000, 'derived', 'kbCard2023'),
  },
  extendedFamily: {
    distant: base(100_000, 100_000, 200_000, 'derived', 'kbCard2023'),
    regular: base(200_000, 100_000, 300_000, 'derived', 'kbCard2023'),
    close: base(260_000, 200_000, 500_000, 'survey', 'kbCard2023'),
    veryClose: base(300_000, 200_000, 500_000, 'derived', 'kbCard2023'),
  },
  other: {
    distant: base(80_000, 50_000, 100_000, 'survey', 'kbCard2023', 'incruit2023'),
    regular: base(100_000, 50_000, 100_000, 'derived', 'chosun2026', 'shinhan2024'),
    close: base(160_000, 100_000, 200_000, 'derived', 'kbCard2023'),
    veryClose: base(200_000, 100_000, 300_000, 'derived', 'incruit2023'),
  },
};

/** Shinhan's averages: 80,000 won without attending against 110,000 won with. */
export const NOT_ATTENDING = { factor: 0.7, evidence: 'survey', sources: ['shinhan2024'] } as const;

/** National median. Dearer meals raise the amount; cheaper ones don't lower it. */
export const ORDINARY_MEAL = 60_000;

/**
 * Share of a dearer meal's extra cost that guests pass on. Hotels raise the average answer by 10,000 won (Shinhan)
 * to about 21,500 won (Chosun, estimated from its shares), for a meal about 60,000 won above ordinary.
 */
export const MEAL_PASS_THROUGH = 0.35;

interface MealPrice {
  hall: number;
  hotel: number;
  hotelSource: SourceId;
}

/** Hotels in the capital mostly serve course meals, and that price is published. */
const capital = (hall: number): MealPrice => ({ hall, hotel: 120_000, hotelSource: 'mealCourse2026' });
/** Outside it, only the whole cost per guest is published, so the meal is at most this. */
const outside = (hall: number): MealPrice => ({ hall, hotel: 68_000, hotelSource: 'mealHotel2026' });

/** Medians from one month of contracts. Where an answer covers several areas, the average of their medians. */
export const HALL_SOURCE: SourceId = 'mealRegions2026';
export const MEALS: Record<Region, MealPrice> = {
  unknown: { hall: ORDINARY_MEAL, hotel: 119_000, hotelSource: 'mealCourse2026' },
  gangnam: capital(88_000),
  seoul: capital(75_000),
  gyeonggi: capital(65_000),
  incheon: capital(53_000),
  southeastCity: outside(53_000),
  otherCity: outside(53_000),
  gyeongsang: outside(45_000),
  jeju: outside(42_000),
  elsewhere: outside(55_000),
};

/** Half is often quoted for young children. Venues differ, and some charge school-age children the full price. */
export const CHILD_MEAL_SHARE = 0.5;

/** Cash limit for a work-related gift to a public official, teacher or journalist. */
export const OFFICIAL_LIMIT = 50_000;

/**
 * Amounts people really give. 50,000, 100,000 and 200,000 won made up 89.5% of NH's 2025 transfers.
 * 400,000 is missing on purpose: four sounds like the word for death.
 */
export const CUSTOMARY = [
  50_000, 100_000, 150_000, 200_000, 300_000, 500_000, 700_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000,
] as const;

/** Share of wedding transfers at each amount through NH NongHyup Bank in 2025. */
export const TRANSFERS_2025 = { shares: { 50_000: 42.3, 100_000: 39.7, 200_000: 7.5 }, average: 117_000 } as const;
