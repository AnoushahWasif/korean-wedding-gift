import { EMPTY_DRAFT, findErrors, isComplete, parseDraft, type Draft } from './answers';

const complete: Draft = { ...EMPTY_DRAFT, relation: 'friend', closeness: 'close', attendance: 'meal' };

describe('findErrors', () => {
  it('needs only who, how close and whether they attend', () => {
    expect(findErrors(EMPTY_DRAFT)).toEqual({ relation: 'required', closeness: 'required', attendance: 'required' });
    expect(isComplete(complete)).toBe(true);
  });
  it.each([0, 7, 1.5, NaN, -1])('refuses %s adults', (adults) => {
    expect(findErrors({ ...complete, adults })).toEqual({ adults: 'outOfRange' });
  });
  it.each([9_999, 300_001, NaN, Infinity])('refuses a meal price of %s', (mealPrice) => {
    expect(findErrors({ ...complete, venue: 'price', mealPrice })).toEqual({ mealPrice: 'outOfRange' });
  });
  it('needs a price once the guest says they know it', () => {
    expect(findErrors({ ...complete, venue: 'price' })).toEqual({ mealPrice: 'required' });
  });
  it('ignores a bad price when no meal is eaten', () => {
    expect(findErrors({ ...complete, attendance: 'envelope', venue: 'price', mealPrice: 1 })).toEqual({});
  });
  it.each([0, 9_999, 10_000_001])('refuses %s as a past gift', (received) => {
    expect(findErrors({ ...complete, received })).toEqual({ received: 'outOfRange' });
  });
});

describe('parseDraft', () => {
  it('reads back what was saved', () => {
    const draft: Draft = { ...complete, adults: 2, received: 100_000, circumstances: ['budget'] };
    expect(parseDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
  });
  it.each([null, undefined, 'text', 3, []])('falls back to empty for %j', (input) => {
    expect(parseDraft(input)).toEqual(EMPTY_DRAFT);
  });
  it('drops each bad field and keeps the good ones', () => {
    expect(
      parseDraft({ relation: 'friend', closeness: '__proto__', adults: '2', children: 99, region: 1, received: -5, circumstances: ['budget', 'x'] }),
    ).toEqual({ ...EMPTY_DRAFT, relation: 'friend', circumstances: ['budget'] });
  });
});
