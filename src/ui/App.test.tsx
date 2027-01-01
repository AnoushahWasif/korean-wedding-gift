import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider, pickMessages } from '../i18n';
import { en, type Messages } from '../i18n/en';
import { EMPTY_DRAFT } from '../rules/answers';
import { App } from './App';
import { parseWon } from './fields';
import { isStale } from './storage';

const TODAY = new Date('2027-01-02');
const show = (messages: Messages = en, today = TODAY) =>
  render(<LanguageProvider messages={messages}><App today={today} /></LanguageProvider>);

const user = userEvent.setup();
const press = (name: string | RegExp) => user.click(screen.getByRole('button', { name }));
const choose = (name: string | RegExp) => user.click(screen.getByRole('radio', { name }));
const amount = () => document.querySelector('.amount')?.textContent;

async function toResult({ relation = /^A coworker/, attendance = /I’ll eat/ } = {}) {
  await press('Start');
  await choose(relation);
  await press('Next');
  await choose(/We get along/);
  await press('Next');
  await choose(attendance);
  await press(/Skip to the amount/);
}

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, '');
  window.scrollTo = vi.fn();
});

describe('the questionnaire', () => {
  it('goes from the first question to an amount', async () => {
    show();
    await toResult();
    expect(amount()).toBe('₩100,000');
    expect(screen.getByText('Typical for this situation')).toBeVisible();
    expect(screen.getByText(/₩50,000 to ₩100,000/)).toBeVisible();
  });

  it('will not go on without an answer, and says why', async () => {
    show();
    await press('Start');
    await press('Next');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose one to go on.');
    expect(screen.getByRole('heading', { name: 'Who is getting married?' })).toBeVisible();
  });

  it('asks where the wedding is only when the guest is going', async () => {
    show();
    await press('Start');
    await choose(/^A friend/);
    await press('Next');
    await choose(/^Close/);
    await press('Next');
    await choose(/send the gift/);
    expect(screen.getByText('Question 3 of 4')).toBeVisible();
    await press('Next');
    expect(screen.getByRole('heading', { name: 'Anything else?' })).toBeVisible();
  });

  it('refuses a meal price out of range and accepts one typed with commas', async () => {
    show();
    await press('Start');
    await choose(/^A coworker/);
    await press('Next');
    await choose(/We get along/);
    await press('Next');
    await choose(/I’ll eat/);
    await press('Next');
    await choose(/know the meal price/);
    const price = screen.getByLabelText(/Meal price/);
    await user.type(price, '900');
    await press('Next');
    expect(screen.getByRole('alert')).toHaveTextContent('between ₩10,000 and ₩300,000');
    await user.clear(price);
    await user.type(price, '150,000');
    await press('Next');
    await press('See the amount');
    expect(amount()).toBe('₩150,000');
  });

  it('does not show the work-gift limit to relatives', async () => {
    show();
    await press('Start');
    await choose(/Close family/);
    await press('Next');
    await choose(/^Close/);
    await press('Next');
    await choose(/send the gift/);
    await press('Next');
    expect(screen.queryByRole('checkbox', { name: /public official/ })).toBeNull();
    expect(screen.getByRole('checkbox', { name: /Money is tight/ })).toBeInTheDocument();
  });

  it('keeps the answers over a refresh', async () => {
    const { unmount } = show();
    await toResult();
    unmount();
    show();
    expect(amount()).toBe('₩100,000');
  });

  it('opens at the start when the page is remembered but the answers are gone', () => {
    window.history.replaceState({ page: 6 }, '');
    show();
    expect(screen.getByRole('button', { name: 'Start' })).toBeVisible();
  });
});

describe('the result', () => {
  it('changes by hand, says how the new amount compares, and goes back', async () => {
    show();
    await toResult();
    await press(/^More/);
    expect(amount()).toBe('₩110,000');
    expect(screen.getByText('Above the usual range')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your own amount');
    await press(/Lower end/);
    expect(screen.getByText('On the modest side')).toBeVisible();
    await press('Back to the suggestion');
    expect(amount()).toBe('₩100,000');
  });

  it('warns about amounts that start with four', async () => {
    show();
    await toResult();
    const input = screen.getByLabelText(/Your amount/);
    await user.clear(input);
    await user.type(input, '40000');
    expect(screen.getByText(/avoid amounts starting with 4/)).toBeVisible();
    expect(screen.getByText('Below the usual range')).toBeVisible();
  });

  it('explains every step and links its sources', async () => {
    show();
    await toResult({ attendance: /send the gift/ });
    const steps = screen.getByRole('heading', { name: 'How we got here' }).closest('section') as HTMLElement;
    expect(within(steps).getByText('You’re not attending')).toBeVisible();
    expect(within(steps).getByText('−₩30,000')).toBeVisible();
    for (const link of within(steps).getAllByRole('link')) expect(link).toHaveAttribute('href', expect.stringMatching(/^https:/));
  });
});

describe('a meal that costs more than the gift', () => {
  const atAHotel = { ...EMPTY_DRAFT, relation: 'coworker', closeness: 'regular', attendance: 'meal', venue: 'hotel' };
  const open = (draft: object) => {
    window.sessionStorage.setItem('wedding-gift-answers', JSON.stringify(draft));
    window.history.replaceState({ page: 6 }, '');
    show();
  };

  it('is pointed out, until the amount covers it', async () => {
    open(atAHotel);
    expect(screen.getByText(/meals probably cost about ₩121,000/)).toBeVisible();
    await press(/Upper end/);
    expect(screen.queryByText(/meals probably cost/)).toBeNull();
  });

  it('is not pointed out when the law limits the gift', () => {
    open({ ...atAHotel, circumstances: ['official'] });
    expect(amount()).toBe('₩50,000');
    expect(screen.queryByText(/go higher/)).toBeNull();
  });
});

describe('languages and dates', () => {
  it('takes every word from the message file', async () => {
    // Every string is replaced, so anything still in English was written straight into a component.
    const mark = (value: unknown): unknown =>
      typeof value === 'string' ? '가'
      : typeof value === 'function' ? () => '가'
      : Object.fromEntries(Object.entries(value as object).map(([key, item]) => [key, mark(item)]));
    const { container } = show({ ...(mark(en) as Messages), locale: 'ko' });
    const words = () => {
      const copy = container.cloneNode(true) as HTMLElement;
      // Names of publishers and article titles stay as they were published.
      copy.querySelectorAll('.scene, details, .evidence a').forEach((node) => node.remove());
      return copy.textContent.match(/[a-z]+/gi);
    };
    const buttons = () => screen.getAllByRole('button');
    expect(words()).toBeNull();
    await user.click(buttons()[0] as HTMLElement);
    for (let question = 1; question <= 3; question += 1) {
      await user.click(screen.getAllByRole('radio')[0] as HTMLElement);
      expect(words()).toBeNull();
      await user.click(container.querySelector('[type=submit]') as HTMLElement);
    }
    await user.click(container.querySelector('[type=submit]') as HTMLElement);
    expect(words()).toBeNull();
    await user.click(container.querySelector('[type=submit]') as HTMLElement);
    expect(amount()).toMatch(/₩/);
    expect(words()).toBeNull();
  });

  it('falls back to English for a language it does not have', () => {
    const ko = { ...en, locale: 'ko' };
    expect(pickMessages(['ko-KR', 'en'], { en, ko }).locale).toBe('ko');
    expect(pickMessages(['ur', 'fr']).locale).toBe('en');
    expect(pickMessages([]).locale).toBe('en');
  });

  it('warns once the research is over 18 months old', () => {
    expect(isStale('2027-01-02', new Date('2028-07-01'))).toBe(false);
    expect(isStale('2027-01-02', new Date('2028-07-03'))).toBe(true);
    show(en, new Date('2029-01-01'));
    expect(screen.getByText(/have probably gone up since/)).toBeVisible();
  });
});

it.each([['100,000', 100_000], ['₩50 000원', 50_000], ['abc', undefined], ['', undefined], ['-5', 5]])(
  'reads %j as %s', (text, value) => expect(parseWon(text)).toBe(value),
);

it('works when storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  show();
  await toResult();
  expect(amount()).toBe('₩100,000');
});
