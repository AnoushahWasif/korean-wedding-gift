import { CLOSENESS, isFamily, type Answers, type Closeness } from './answers';
import {
  BASES,
  CHILD_MEAL_SHARE,
  CUSTOMARY,
  HOTEL_SOURCE,
  MEALS,
  MEAL_PASS_THROUGH,
  NOT_ATTENDING,
  OFFICIAL_LIMIT,
  ORDINARY_MEAL,
  type Evidence,
} from './rules';
import type { SourceId } from './sources';

export type StepId =
  | 'base'
  | 'notAttending'
  | 'noMeal'
  | 'venue'
  | 'companions'
  | 'rounding'
  | 'received'
  | 'separateGift'
  | 'budget'
  | 'official';

/** One line of the explanation. `before` equals `after` when only the range moved. */
export interface Step {
  id: StepId;
  before: number;
  after: number;
  evidence: Evidence;
  sources: SourceId[];
}

export type NoteId = 'mealCostsMore' | 'southeastReturn' | 'jejuSeparate' | 'officialLimit';
export type Tone = 'modest' | 'typical' | 'generous';

export interface Recommendation {
  amount: number;
  low: number;
  high: number;
  /** What the situation alone suggests, before the guest's budget, past gifts or the law. Tone is measured from here. */
  benchmark: number;
  tier: Closeness;
  steps: Step[];
  notes: NoteId[];
  /** Estimated or entered price per adult, when a meal is eaten. */
  mealPerAdult?: number;
  mealTotal?: number;
  limit?: number;
}

/** Contact moves closeness by one step: Incruit's 2023 survey split the same relationships by how often people talk. */
export function tierFor({ closeness, contact }: Pick<Answers, 'closeness' | 'contact'>): Closeness {
  const shift = contact === 'rarely' ? -1 : contact === 'often' ? 1 : 0;
  const index = Math.min(Math.max(CLOSENESS.indexOf(closeness) + shift, 0), CLOSENESS.length - 1);
  return CLOSENESS[index] ?? closeness;
}

const SMALLEST = CUSTOMARY[0];
const LARGEST = CUSTOMARY[CUSTOMARY.length - 1] ?? SMALLEST;

/** The closest customary amount. Halfway goes down, so a guest is never pushed up by rounding alone. */
export function toCustomary(amount: number): number {
  return CUSTOMARY.reduce<number>((best, next) => (Math.abs(next - amount) < Math.abs(best - amount) ? next : best), SMALLEST);
}

const floorCustomary = (amount: number) => CUSTOMARY.findLast((value) => value <= amount) ?? SMALLEST;
/** A few thousand won over an amount still counts as that amount. */
const ceilCustomary = (amount: number) => CUSTOMARY.find((value) => value * 1.1 >= amount) ?? LARGEST;
const stepDown = (amount: number) => CUSTOMARY.findLast((value) => value < amount) ?? SMALLEST;

export function toneOf(amount: number, benchmark: number): Tone {
  if (amount < Math.round(benchmark * 0.85)) return 'modest';
  if (amount > Math.round(benchmark * 1.15)) return 'generous';
  return 'typical';
}

function mealFor({ venue, region, mealPrice }: Answers): { price: number; evidence: Evidence; sources: SourceId[] } {
  if (venue === 'price' && mealPrice !== undefined) return { price: mealPrice, evidence: 'derived', sources: [] };
  const local = MEALS[region];
  if (venue === 'hotel') return { price: local.hotel, evidence: 'derived', sources: [HOTEL_SOURCE] };
  return { price: local.hall, evidence: 'derived', sources: [local.source] };
}

export function recommend(answers: Answers): Recommendation {
  const { relation, attendance, circumstances } = answers;
  const tier = tierFor(answers);
  const start = BASES[relation][tier];
  const steps: Step[] = [];
  const notes: NoteId[] = [];
  let { amount, low, high } = start;

  const move = (id: StepId, next: number, evidence: Evidence, sources: readonly SourceId[]) => {
    steps.push({ id, before: amount, after: next, evidence, sources: [...sources] });
    amount = next;
  };

  steps.push({ id: 'base', before: 0, after: amount, evidence: start.evidence, sources: start.sources });

  let mealPerAdult: number | undefined;
  let mealTotal: number | undefined;

  if (attendance === 'envelope') {
    low *= NOT_ATTENDING.factor;
    high *= NOT_ATTENDING.factor;
    move('notAttending', amount * NOT_ATTENDING.factor, NOT_ATTENDING.evidence, NOT_ATTENDING.sources);
  } else if (attendance === 'ceremony') {
    low *= NOT_ATTENDING.factor;
    move('noMeal', amount, 'judgement', NOT_ATTENDING.sources);
  } else {
    const meal = mealFor(answers);
    const guests = answers.adults - 1;
    mealPerAdult = meal.price;
    mealTotal = meal.price * (answers.adults + answers.children * CHILD_MEAL_SHARE);

    const uplift = Math.max(0, meal.price - ORDINARY_MEAL) * MEAL_PASS_THROUGH;
    if (uplift > 0) {
      high += uplift;
      move('venue', amount + uplift, meal.evidence, [...meal.sources, 'shinhan2024', 'chosun2026']);
    }

    const extraMeals = mealTotal - meal.price;
    if (extraMeals > 0) {
      // A friend's partner may give as much as the friend does. Relatives give one envelope per household.
      const perGuest = isFamily(relation) ? meal.price : Math.max(meal.price, amount);
      low += extraMeals;
      high += guests * perGuest + answers.children * CHILD_MEAL_SHARE * meal.price;
      move('companions', amount + extraMeals, 'judgement', ['kbCard2023', 'gayeon2026', ...meal.sources]);
    }
  }

  const benchmark = toCustomary(amount);
  if (benchmark !== amount) move('rounding', benchmark, 'survey', ['nhBank2026']);
  low = Math.min(floorCustomary(low), benchmark);
  high = Math.max(ceilCustomary(high), benchmark);

  if (answers.received !== undefined) {
    move('received', Math.max(amount, answers.received), 'survey', ['gayeon2026']);
    low = Math.min(low, Math.max(answers.received, SMALLEST));
  }
  if (circumstances.includes('separateGift')) {
    low = Math.min(low, stepDown(low));
    move('separateGift', amount, 'judgement', []);
  }
  if (circumstances.includes('budget')) move('budget', Math.min(amount, stepDown(amount)), 'judgement', []);

  low = Math.min(low, amount);
  high = Math.max(high, amount);

  // Relatives are left out: the limit is about work, and the question isn't shown to them.
  const limited = circumstances.includes('official') && !isFamily(relation);
  if (limited) {
    move('official', Math.min(amount, OFFICIAL_LIMIT), 'law', ['antiGraftDecree']);
    low = Math.min(low, OFFICIAL_LIMIT);
    high = OFFICIAL_LIMIT;
    notes.push('officialLimit');
  }

  if (mealTotal !== undefined && mealTotal > amount) notes.push('mealCostsMore');
  if (attendance !== 'envelope') {
    if (answers.region === 'southeastCity' || answers.region === 'gyeongsang') notes.push('southeastReturn');
    if (answers.region === 'jeju') notes.push('jejuSeparate');
  }

  return {
    amount,
    low,
    high,
    benchmark,
    tier,
    steps,
    notes,
    mealPerAdult,
    mealTotal,
    limit: limited ? OFFICIAL_LIMIT : undefined,
  };
}
