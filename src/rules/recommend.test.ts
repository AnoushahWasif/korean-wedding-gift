import { ATTENDANCE, CIRCUMSTANCES, CLOSENESS, CONTACT, REGIONS, RELATIONS, type Answers } from './answers';
import { recommend, tierFor, toCustomary, toneOf } from './recommend';
import { CUSTOMARY, OFFICIAL_LIMIT } from './rules';

const answers = (changes: Partial<Answers> = {}): Answers => ({
  relation: 'coworker',
  closeness: 'regular',
  contact: 'sometimes',
  attendance: 'meal',
  adults: 1,
  children: 0,
  region: 'unknown',
  venue: 'unknown',
  circumstances: [],
  ...changes,
});
const range = (changes: Partial<Answers>) => {
  const { low, amount, high } = recommend(answers(changes));
  return [low, amount, high];
};
const stepIds = (changes: Partial<Answers>) => recommend(answers(changes)).steps.map((step) => step.id);

describe('agrees with what the surveys found', () => {
  it('a coworker, attending: 100,000 (61.8%, Incruit 2025)', () => {
    expect(range({})).toEqual([50_000, 100_000, 100_000]);
  });
  it('a coworker, envelope only: 50,000 is the top answer, 100,000 the next (Shinhan)', () => {
    expect(range({ attendance: 'envelope' })).toEqual([50_000, 50_000, 100_000]);
  });
  it('a coworker who is a friend: still 100,000, with 200,000 in range (59.7% and 14.3%, Incruit 2025)', () => {
    expect(range({ closeness: 'close' })).toEqual([100_000, 100_000, 200_000]);
  });
  it('a hotel: 100,000 stays the majority answer, the range widens (55.9%, Chosun 2026)', () => {
    expect(range({ venue: 'hotel', region: 'seoul' })).toEqual([50_000, 100_000, 150_000]);
  });
  it('a friend with a partner: 290,000, the married average, is in range (Gayeon 2026)', () => {
    const { low, high } = recommend(answers({ relation: 'friend', adults: 2 }));
    expect(low).toBeLessThanOrEqual(290_000);
    expect(high).toBeGreaterThanOrEqual(290_000);
  });
  it('a relative within three steps: the 500,000 to 1,000,000 bracket (43%, KB Card 2023)', () => {
    expect(range({ relation: 'closeFamily', closeness: 'close' })).toEqual([500_000, 1_000_000, 1_000_000]);
  });
  it('a cousin or further: near the 260,000 average (KB Card 2023)', () => {
    expect(range({ relation: 'extendedFamily', closeness: 'close' })).toEqual([200_000, 300_000, 500_000]);
  });
});

// Wedding Note's guide for guests, September 2026. Opinion, so this only checks the page isn't far from it.
describe('stays close to a Korean guide where no survey exists', () => {
  it.each([
    ['a couple, for a coworker', { adults: 2 }, 100_000, 150_000],
    ['a couple, for a coworker who is a friend', { closeness: 'close', adults: 2 }, 150_000, 200_000],
    ['a couple, for a close friend', { relation: 'friend', closeness: 'close', adults: 2 }, 200_000, 200_000],
    ['a manager, for someone on the team', { relation: 'junior' }, 100_000, 200_000],
    ['a manager who sends an envelope', { relation: 'junior', attendance: 'envelope' }, 50_000, 100_000],
    ['a cousin, envelope only', { relation: 'extendedFamily', attendance: 'envelope' }, 100_000, 300_000],
  ] as const)('%s', (_, changes, low, high) => {
    const { amount } = recommend(answers(changes));
    expect(amount).toBeGreaterThanOrEqual(low);
    expect(amount).toBeLessThanOrEqual(high);
  });
});

describe('closeness and contact', () => {
  it.each([
    ['close', 'rarely', 'regular'],
    ['close', 'sometimes', 'close'],
    ['close', 'often', 'veryClose'],
    ['distant', 'rarely', 'distant'],
    ['veryClose', 'often', 'veryClose'],
  ] as const)('%s and %s counts as %s', (closeness, contact, tier) => {
    expect(tierFor({ closeness, contact })).toBe(tier);
  });
});

describe('the meal', () => {
  it('a companion adds the price of their meal', () => {
    expect(recommend(answers({ region: 'seoul', adults: 2 })).amount).toBe(200_000);
    expect(recommend(answers({ region: 'otherCity', adults: 2 })).amount).toBe(150_000);
  });
  it('a child counts as half a meal', () => {
    expect(recommend(answers({ children: 2, venue: 'price', mealPrice: 70_000 })).mealTotal).toBe(140_000);
  });
  it('the entered price replaces the regional estimate', () => {
    const result = recommend(answers({ region: 'gangnam', venue: 'price', mealPrice: 55_000 }));
    expect(result.mealPerAdult).toBe(55_000);
    expect(result.steps.map((step) => step.id)).not.toContain('venue');
  });
  it('a cheap meal never lowers the amount', () => {
    expect(recommend(answers({ venue: 'price', mealPrice: 10_000 })).amount).toBe(100_000);
  });
  it.each(['envelope', 'ceremony'] as const)('%s: party size and venue change nothing', (attendance) => {
    expect(range({ attendance, adults: 4, children: 2, venue: 'hotel', region: 'gangnam' })).toEqual(range({ attendance }));
    expect(recommend(answers({ attendance, adults: 4 })).mealTotal).toBeUndefined();
  });
  it('skipping the meal keeps the amount and lowers the bottom of the range', () => {
    const friend = { relation: 'friend', closeness: 'close' } as const;
    expect(recommend(answers({ ...friend, attendance: 'ceremony' })).low).toBe(50_000);
    expect(recommend(answers({ ...friend, attendance: 'ceremony' })).amount).toBe(
      recommend(answers(friend)).amount,
    );
  });
});

describe('personal circumstances', () => {
  it('a bigger gift received raises the amount to match it and reads as generous', () => {
    const result = recommend(answers({ received: 300_000 }));
    expect(result).toMatchObject({ amount: 300_000, high: 300_000, benchmark: 100_000 });
    expect(toneOf(result.amount, result.benchmark)).toBe('generous');
  });
  it('a smaller gift received only lowers the bottom of the range', () => {
    expect(range({ closeness: 'close', received: 50_000 })).toEqual([50_000, 100_000, 200_000]);
  });
  it('a tiny gift received never takes the range under the smallest customary amount', () => {
    expect(range({ received: 10_000 })).toEqual([50_000, 100_000, 100_000]);
  });
  it('a tight budget goes one customary amount down and reads as modest', () => {
    const result = recommend(answers({ circumstances: ['budget'] }));
    expect(result.amount).toBe(50_000);
    expect(toneOf(result.amount, result.benchmark)).toBe('modest');
  });
  it('a tight budget never goes under the smallest customary amount', () => {
    expect(recommend(answers({ attendance: 'envelope', circumstances: ['budget'] })).amount).toBe(50_000);
  });
  it('a separate present only lowers the bottom of the range', () => {
    expect(range({ closeness: 'close', circumstances: ['separateGift'] })).toEqual([50_000, 100_000, 200_000]);
  });
  it('the legal limit beats everything else, a past gift included', () => {
    const result = recommend(answers({ received: 1_000_000, venue: 'hotel', adults: 2, circumstances: ['official'] }));
    expect(result).toMatchObject({ low: 50_000, amount: 50_000, high: 50_000, limit: OFFICIAL_LIMIT });
    expect(result.steps.at(-1)?.id).toBe('official');
  });
  it('the legal limit is not applied to relatives', () => {
    expect(recommend(answers({ relation: 'closeFamily', circumstances: ['official'] })).limit).toBeUndefined();
  });
});

describe('regional notes', () => {
  it.each([
    ['southeastCity', 'southeastReturn'],
    ['gyeongsang', 'southeastReturn'],
    ['jeju', 'jejuSeparate'],
  ] as const)('%s', (region, note) => {
    expect(recommend(answers({ region })).notes).toContain(note);
    expect(recommend(answers({ region, attendance: 'envelope' })).notes).not.toContain(note);
  });
});

describe('rounding and tone', () => {
  it('goes to the nearest customary amount, and down when halfway', () => {
    expect(toCustomary(124_000)).toBe(100_000);
    expect(toCustomary(125_000)).toBe(100_000);
    expect(toCustomary(126_000)).toBe(150_000);
    expect(toCustomary(1)).toBe(50_000);
    expect(toCustomary(99_000_000)).toBe(3_000_000);
  });
  it('never suggests an amount starting with four', () => {
    expect(CUSTOMARY.filter((amount) => String(amount).startsWith('4'))).toEqual([]);
  });
  it('is typical within 15% of the benchmark', () => {
    expect([84_000, 85_000, 115_000, 116_000].map((amount) => toneOf(amount, 100_000))).toEqual([
      'modest', 'typical', 'typical', 'generous',
    ]);
  });
});

describe('the explanation', () => {
  it('lists only what applied, in order', () => {
    expect(stepIds({})).toEqual(['base']);
    expect(stepIds({ region: 'seoul', adults: 2, received: 50_000, circumstances: ['budget', 'separateGift'] })).toEqual([
      'base', 'venue', 'companions', 'rounding', 'received', 'separateGift', 'budget',
    ]);
  });
});

/** Every combination of the choices, with a few sizes of party: about 113,000 cases. */
function* everyCase(): Generator<Answers> {
  const parties = [{ adults: 1, children: 0 }, { adults: 2, children: 1 }, { adults: 6, children: 6 }];
  const venues = [{ venue: 'unknown' }, { venue: 'hotel' }, { venue: 'price', mealPrice: 300_000 }] as const;
  for (const relation of RELATIONS)
    for (const closeness of CLOSENESS)
      for (const contact of CONTACT)
        for (const attendance of ATTENDANCE)
          for (const region of REGIONS)
            for (const party of parties)
              for (const venue of venues)
                for (const circumstances of [[], ...CIRCUMSTANCES.map((item) => [item]), [...CIRCUMSTANCES]])
                  yield { relation, closeness, contact, attendance, region, ...party, ...venue, circumstances };
}

describe('every combination of answers', () => {
  it('gives an ordered range of sensible amounts and an explanation that adds up', () => {
    const broken: unknown[] = [];
    let count = 0;
    for (const input of everyCase()) {
      count += 1;
      const { low, amount, high, steps, benchmark } = recommend(input);
      const customary = [low, amount, high, benchmark].every((value) => (CUSTOMARY as readonly number[]).includes(value));
      const chained = steps.every((step, index) => step.before === (index === 0 ? 0 : steps[index - 1]?.after));
      if (!customary || !(low <= amount && amount <= high) || !chained || steps.at(-1)?.after !== amount) broken.push(input);
    }
    expect(broken.slice(0, 3)).toEqual([]);
    expect(count).toBe(113_400);
  });

  it('never goes down when the guest is closer, or the meal is dearer, or the party is bigger', () => {
    const broken: unknown[] = [];
    for (const relation of RELATIONS)
      for (const attendance of ATTENDANCE)
        for (const closeness of CLOSENESS) {
          const at = (changes: Partial<Answers>) =>
            recommend(answers({ relation, attendance, closeness, venue: 'price', mealPrice: 60_000, ...changes })).amount;
          const next = CLOSENESS[CLOSENESS.indexOf(closeness) + 1];
          if (next && at({ closeness: next }) < at({})) broken.push([relation, attendance, closeness, 'closeness']);
          for (let price = 10_000; price < 300_000; price += 10_000)
            if (at({ mealPrice: price + 10_000 }) < at({ mealPrice: price })) broken.push([relation, closeness, price]);
          for (let adults = 1; adults < 6; adults += 1)
            if (at({ adults: adults + 1 }) < at({ adults })) broken.push([relation, closeness, adults, 'adults']);
        }
    expect(broken).toEqual([]);
  });
});
