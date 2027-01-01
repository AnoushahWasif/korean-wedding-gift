import { CLOSENESS, REGIONS, RELATIONS } from './answers';
import { BASES, CUSTOMARY, MEALS, REVIEWED_ON } from './rules';
import { SOURCES } from './sources';

const bases = RELATIONS.flatMap((relation) => CLOSENESS.map((closeness) => ({ relation, closeness, ...BASES[relation][closeness] })));

describe('the research data', () => {
  it('gives every starting amount at least one source', () => {
    expect(bases.filter((base) => base.sources.length === 0)).toEqual([]);
  });
  it('keeps every starting amount inside its own range, with customary ends', () => {
    const customary = CUSTOMARY as readonly number[];
    expect(
      bases.filter(({ low, amount, high }) => low > amount || amount > high || !customary.includes(low) || !customary.includes(high)),
    ).toEqual([]);
  });
  it('never charges less for a hotel than for a hall', () => {
    expect(REGIONS.filter((region) => MEALS[region].hotel < MEALS[region].hall)).toEqual([]);
  });
  it('links each source over https, with a date no later than the review', () => {
    for (const source of Object.values(SOURCES)) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.published <= REVIEWED_ON).toBe(true);
    }
  });
});
