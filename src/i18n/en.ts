import type { Attendance, Circumstance, Closeness, Contact, ErrorCode, Region, Relation, Venue } from '../rules/answers';
import type { NoteId, StepId, Tone } from '../rules/recommend';
import type { Evidence } from '../rules/rules';

interface Choice {
  label: string;
  hint?: string;
}

/** Every word on the page. A new language is one more file of this shape; see docs/ARCHITECTURE.md. */
export interface Messages {
  locale: string;
  title: string;
  intro: string;
  introNote: string;
  start: string;
  back: string;
  next: string;
  seeResult: string;
  skip: string;
  progress: (step: number, total: number) => string;
  optional: string;
  errors: Record<ErrorCode, string>;
  mealPriceError: string;
  receivedError: string;
  less: (what: string) => string;
  more: (what: string) => string;
  who: { question: string; help: string; options: Record<Relation, Choice> };
  close: { question: string; options: Record<Closeness, Choice>; contact: string; contactOptions: Record<Contact, Choice> };
  attend: {
    question: string;
    options: Record<Attendance, Choice>;
    party: string;
    partyHelp: string;
    adults: string;
    children: string;
  };
  venue: {
    question: string;
    help: string;
    region: string;
    regions: Record<Region, string>;
    meal: string;
    options: Record<Venue, Choice>;
    price: string;
    priceHelp: string;
  };
  extra: {
    question: string;
    received: string;
    receivedHelp: string;
    circumstances: string;
    options: Record<Circumstance, Choice>;
  };
  result: {
    heading: string;
    ownHeading: string;
    tones: Record<Tone, string>;
    outsideLow: string;
    outsideHigh: string;
    range: (low: string, high: string) => string;
    single: string;
    notes: (fifties: number, tens: number) => string;
    adjust: string;
    yourAmount: string;
    reset: string;
    shortcuts: { low: string; amount: string; high: string };
    four: string;
    overLimit: string;
    why: string;
    whyHelp: string;
    steps: Record<StepId, Choice>;
    base: (relation: string, closeness: string) => string;
    rangeOnly: string;
    noChange: string;
    evidence: Record<Evidence, string>;
    know: string;
    notesText: Record<NoteId, string>;
    mealCompare: (total: string, gift: string) => string;
    change: string;
    changeText: string;
    others: string;
    othersHelp: string;
    edit: string;
    restart: string;
  };
  sources: { heading: string; help: string; published: (date: string) => string; kinds: Record<string, string> };
  stale: (date: string) => string;
  footer: string;
  method: string;
}

export const en: Messages = {
  locale: 'en',
  title: 'How much should I give?',
  intro: 'At a Korean wedding, most guests bring cash in a white envelope. Answer a few questions and get an amount that fits.',
  introNote: 'Based on Korean surveys and bank data from 2023 to 2026. A guide, not a rule.',
  start: 'Start',
  back: 'Back',
  next: 'Next',
  seeResult: 'See the amount',
  skip: 'Skip to the amount',
  progress: (step, total) => `Question ${step} of ${total}`,
  optional: 'optional',
  errors: { required: 'Choose one to go on.', outOfRange: 'That number is out of range.' },
  mealPriceError: 'Enter a price between ₩10,000 and ₩300,000.',
  receivedError: 'Enter an amount between ₩10,000 and ₩10,000,000, or leave it empty.',
  less: (what) => `Fewer: ${what}`,
  more: (what) => `More: ${what}`,
  who: {
    question: 'Who is getting married?',
    help: 'If a parent invited you, answer for the parent.',
    options: {
      friend: { label: 'A friend' },
      coworker: { label: 'A coworker' },
      manager: { label: 'My manager', hint: 'Or someone senior' },
      junior: { label: 'Someone I manage' },
      closeFamily: { label: 'Close family', hint: 'Sibling, niece, nephew, aunt or uncle' },
      extendedFamily: { label: 'Wider family', hint: 'Cousin or further' },
      other: { label: 'Someone else', hint: 'Neighbour, client, club or church' },
    },
  },
  close: {
    question: 'How close are you?',
    options: {
      distant: { label: 'We know each other', hint: 'Little more than names and hellos' },
      regular: { label: 'We get along', hint: 'Friendly, not personal' },
      close: { label: 'Close', hint: 'We share what’s going on in our lives' },
      veryClose: { label: 'Very close', hint: 'One of my people' },
    },
    contact: 'How often are you in touch, outside work and family events?',
    contactOptions: {
      rarely: { label: 'Less than yearly' },
      sometimes: { label: 'Now and then' },
      often: { label: 'Every week' },
    },
  },
  attend: {
    question: 'Are you going?',
    options: {
      meal: { label: 'Yes, and I’ll eat', hint: 'Most weddings include a meal' },
      ceremony: { label: 'Yes, but I’ll skip the meal' },
      envelope: { label: 'No, I’ll send the gift' },
    },
    party: 'How many of you share this envelope?',
    partyHelp: 'Count only people who will eat.',
    adults: 'Adults, you included',
    children: 'Children',
  },
  venue: {
    question: 'Where is it?',
    help: 'A dearer meal nudges the amount up. Leave anything you don’t know.',
    region: 'Region',
    regions: {
      unknown: 'I don’t know',
      gangnam: 'Seoul, Gangnam area',
      seoul: 'Seoul, elsewhere',
      gyeonggi: 'Gyeonggi',
      incheon: 'Incheon',
      southeastCity: 'Busan, Daegu or Ulsan',
      otherCity: 'Daejeon or Gwangju',
      gyeongsang: 'Gyeongsang, outside those cities',
      jeju: 'Jeju',
      elsewhere: 'Somewhere else in Korea',
    },
    meal: 'Venue',
    options: {
      unknown: { label: 'I don’t know' },
      hall: { label: 'Wedding hall', hint: 'Usually a buffet' },
      hotel: { label: 'Hotel', hint: 'Often a course meal' },
      price: { label: 'I know the meal price' },
    },
    price: 'Meal price per person, in won',
    priceHelp: 'Often listed on the venue’s website.',
  },
  extra: {
    question: 'Anything else?',
    received: 'What they gave at your wedding, in won',
    receivedHelp: 'Many people match it. Leave it empty if it doesn’t apply.',
    circumstances: 'Does any of this apply?',
    options: {
      budget: { label: 'Money is tight', hint: 'Students and new starters too' },
      separateGift: { label: 'I’m also giving a present' },
      official: {
        label: 'They’re a public official, teacher or journalist, and we deal with each other through work',
        hint: 'A legal limit applies',
      },
    },
  },
  result: {
    heading: 'A good amount to give',
    ownHeading: 'Your own amount',
    tones: {
      modest: 'On the modest side',
      typical: 'Typical for this situation',
      generous: 'On the generous side',
    },
    outsideLow: 'Below the usual range',
    outsideHigh: 'Above the usual range',
    range: (low, high) => `${low} to ${high} would all be reasonable.`,
    single: 'This is the most the law allows in cash.',
    notes: (fifties, tens) => {
      const parts = [
        fifties > 0 ? `${fifties} × ₩50,000` : '',
        tens > 0 ? `${tens} × ₩10,000` : '',
      ].filter(Boolean);
      return `In notes: ${parts.join(' and ')}`;
    },
    adjust: 'Change the amount',
    yourAmount: 'Your amount, in won',
    reset: 'Back to the suggestion',
    shortcuts: { low: 'Lower end', amount: 'Suggested', high: 'Upper end' },
    four: 'Many people avoid amounts starting with 4, because “four” sounds like the word for death.',
    overLimit: 'This is over the ₩50,000 cash limit you told us applies.',
    why: 'How we got here',
    whyHelp: 'Each line shows what one answer did to the amount.',
    steps: {
      base: { label: 'Starting point', hint: 'For one guest who attends and eats.' },
      notAttending: { label: 'You’re not attending', hint: 'People who only send an envelope give about 30% less on average.' },
      noMeal: { label: 'You’re skipping the meal', hint: 'The couple pays for one meal fewer, so the lower end drops. No survey gives an amount for this.' },
      venue: { label: 'The meal costs more than usual', hint: 'Guests pass on roughly a third of the extra cost.' },
      companions: { label: 'You’re bringing people', hint: 'Adds the price of their meals; a child counts as half. 76% give more with a companion. No survey says how much, but Korean guest guides suggest similar totals.' },
      rounding: { label: 'Rounded to an amount people give', hint: '₩50,000, ₩100,000 and ₩200,000 cover nine in ten transfers.' },
      received: { label: 'What they gave you', hint: '61% of married people aged 25 to 39 said they go by what they received.' },
      separateGift: { label: 'You’re giving a present too', hint: 'The lower end drops a step. This one is our judgement.' },
      budget: { label: 'Money is tight', hint: 'One customary amount lower. This one is our judgement.' },
      official: { label: 'Legal limit', hint: '₩50,000 in cash for a work-related gift. Cash plus a wreath may reach ₩100,000 together.' },
    },
    base: (relation, closeness) => `${relation}. ${closeness}.`,
    rangeOnly: 'range only',
    noChange: 'no change',
    evidence: {
      survey: 'Survey or bank data',
      derived: 'Worked out from data',
      judgement: 'Our judgement',
      law: 'Law',
    },
    know: 'Good to know',
    notesText: {
      southeastReturn:
        'In Busan and nearby, guests who skip the meal are often handed a small envelope of cash in return. It’s normal to accept it.',
      jejuSeparate:
        'In Jeju, guests traditionally give a separate envelope to each person they know: the bride, the groom and their parents. Ask someone local whether this family does.',
      officialLimit: 'The limit comes from Korea’s anti-graft decree. Some gifts are exempt, such as those between relatives. This isn’t legal advice; if in doubt, ask your compliance team.',
    },
    mealCompare: (total, gift) =>
      `Your meals probably cost about ${total}, more than ${gift}. Many people don’t expect guests to cover the meal, and others do. If it matters to you, go higher.`,
    change: 'Customs move',
    changeText:
      'In 2023, 65% of people asked said ₩50,000 was right for a coworker they weren’t close to. By 2025, 60% said ₩100,000 for one they only work with. Families, workplaces and generations differ too, so ask another guest if you can.',
    others: 'What people sent in 2025',
    othersHelp: 'Share of wedding transfers through NH NongHyup Bank. The average was ₩117,000.',
    edit: 'Change my answers',
    restart: 'Start again',
  },
  sources: {
    heading: 'Sources',
    help: 'Most are Korean news reports of a survey, so we saw the published figures and not the raw data.',
    published: (date) => `Published ${date}`,
    kinds: {
      survey: 'Survey',
      transactions: 'Bank data',
      prices: 'Prices',
      law: 'Law',
      custom: 'Custom',
      guide: 'Guide, opinion',
    },
  },
  stale: (date) => `These figures were last checked on ${date}. Gift amounts have probably gone up since.`,
  footer: 'Your answers stay in this browser tab.',
  method: 'Read the research and the method',
};
