export const RELATIONS = ['friend', 'coworker', 'manager', 'junior', 'closeFamily', 'extendedFamily', 'other'] as const;
export const CLOSENESS = ['distant', 'regular', 'close', 'veryClose'] as const;
export const CONTACT = ['rarely', 'sometimes', 'often'] as const;
export const ATTENDANCE = ['meal', 'ceremony', 'envelope'] as const;
export const REGIONS = [
  'unknown',
  'gangnam',
  'seoul',
  'gyeonggi',
  'incheon',
  'southeastCity',
  'otherCity',
  'gyeongsang',
  'jeju',
  'elsewhere',
] as const;
export const VENUES = ['unknown', 'hall', 'hotel', 'price'] as const;
export const CIRCUMSTANCES = ['budget', 'separateGift', 'official'] as const;

export type Relation = (typeof RELATIONS)[number];
export type Closeness = (typeof CLOSENESS)[number];
export type Contact = (typeof CONTACT)[number];
export type Attendance = (typeof ATTENDANCE)[number];
export type Region = (typeof REGIONS)[number];
export type Venue = (typeof VENUES)[number];
export type Circumstance = (typeof CIRCUMSTANCES)[number];

/** Amounts are whole won everywhere. */
export interface Answers {
  relation: Relation;
  closeness: Closeness;
  contact: Contact;
  attendance: Attendance;
  /** Everyone sharing the envelope, the person answering included. */
  adults: number;
  children: number;
  region: Region;
  venue: Venue;
  mealPrice?: number;
  received?: number;
  circumstances: Circumstance[];
}

/** What the questionnaire holds while it is being filled in. */
export type Draft = Omit<Answers, 'relation' | 'closeness' | 'attendance'> &
  Partial<Pick<Answers, 'relation' | 'closeness' | 'attendance'>>;

export const EMPTY_DRAFT: Draft = {
  contact: 'sometimes',
  adults: 1,
  children: 0,
  region: 'unknown',
  venue: 'unknown',
  circumstances: [],
};

export const LIMITS = {
  adults: { min: 1, max: 6 },
  children: { min: 0, max: 6 },
  mealPrice: { min: 10_000, max: 300_000 },
  received: { min: 10_000, max: 10_000_000 },
} as const;

export const isFamily = (relation: Relation | undefined) => relation === 'closeFamily' || relation === 'extendedFamily';

export type ErrorCode = 'required' | 'outOfRange';
export type Errors = Partial<Record<keyof Answers, ErrorCode>>;

type Limited = keyof typeof LIMITS;
const within = (field: Limited, value: number) =>
  Number.isInteger(value) && value >= LIMITS[field].min && value <= LIMITS[field].max;

export function findErrors(draft: Draft): Errors {
  const errors: Errors = {};
  for (const field of ['relation', 'closeness', 'attendance'] as const) {
    if (draft[field] === undefined) errors[field] = 'required';
  }
  for (const field of ['adults', 'children'] as const) {
    if (!within(field, draft[field])) errors[field] = 'outOfRange';
  }
  // A price typed for a meal nobody is eating can't block the result.
  if (draft.attendance === 'meal' && draft.venue === 'price') {
    if (draft.mealPrice === undefined) errors.mealPrice = 'required';
    else if (!within('mealPrice', draft.mealPrice)) errors.mealPrice = 'outOfRange';
  }
  if (draft.received !== undefined && !within('received', draft.received)) errors.received = 'outOfRange';
  return errors;
}

export function isComplete(draft: Draft): draft is Answers {
  return Object.keys(findErrors(draft)).length === 0;
}

/** Reads a saved draft back. Anything missing, unknown or out of range falls back to the empty answer. */
export function parseDraft(input: unknown): Draft {
  if (typeof input !== 'object' || input === null) return EMPTY_DRAFT;
  const raw = input as Record<string, unknown>;
  const oneOf = <T extends string>(options: readonly T[], value: unknown) => options.find((option) => option === value);
  const number = (field: Limited) => {
    const value = raw[field];
    return typeof value === 'number' && within(field, value) ? value : undefined;
  };
  const circumstances = Array.isArray(raw.circumstances) ? raw.circumstances : [];
  return {
    relation: oneOf(RELATIONS, raw.relation),
    closeness: oneOf(CLOSENESS, raw.closeness),
    contact: oneOf(CONTACT, raw.contact) ?? EMPTY_DRAFT.contact,
    attendance: oneOf(ATTENDANCE, raw.attendance),
    adults: number('adults') ?? EMPTY_DRAFT.adults,
    children: number('children') ?? EMPTY_DRAFT.children,
    region: oneOf(REGIONS, raw.region) ?? EMPTY_DRAFT.region,
    venue: oneOf(VENUES, raw.venue) ?? EMPTY_DRAFT.venue,
    mealPrice: number('mealPrice'),
    received: number('received'),
    circumstances: CIRCUMSTANCES.filter((item) => circumstances.includes(item)),
  };
}
