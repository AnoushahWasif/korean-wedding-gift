import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env.SHOTS;

async function check(page: Page, name: string) {
  // The notes slide in; wait for them so colours and positions are final.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  const wider = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(wider, `${name} scrolls sideways`).toBeLessThanOrEqual(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png`, fullPage: name === 'result' });
}

const choose = (page: Page, name: string | RegExp) => page.getByRole('radio', { name }).check();
const next = (page: Page) => page.getByRole('button', { name: 'Next' }).click();

test('a friend, with a partner, at a Seoul hotel', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));

  await page.goto('./');
  await check(page, 'start');
  await page.getByRole('button', { name: 'Start' }).click();
  await choose(page, /^A friend/);
  await check(page, 'who');
  await next(page);
  await choose(page, /^Close/);
  await check(page, 'close');
  await next(page);
  await choose(page, /I’ll eat/);
  await page.getByRole('button', { name: 'More: Adults, you included' }).click();
  await check(page, 'attend');
  await next(page);
  await page.getByLabel('Region').selectOption('seoul');
  await choose(page, /^Hotel/);
  await check(page, 'venue');
  await next(page);
  await page.getByRole('checkbox', { name: /also giving a present/ }).check();
  await check(page, 'extra');
  await page.getByRole('button', { name: 'See the amount' }).click();
  await expect(page.locator('.amount')).toHaveText('₩300,000');
  await check(page, 'result');
  await page.getByText('Sources', { exact: true }).click();
  await check(page, 'sources');
  expect(problems).toEqual([]);
});

test('the keyboard is enough', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Who is getting married?' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'How close are you?' })).toBeFocused();
  await expect(page.getByText('Question 2 of 5')).toBeVisible();
});

test('the browser’s back button goes back one question', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Start' }).click();
  await choose(page, /^A coworker/);
  await next(page);
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'A coworker' })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
});

test('fits a 320 pixel screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Start' }).click();
  await choose(page, /^Close family/);
  await next(page);
  await choose(page, /^Very close/);
  await next(page);
  await choose(page, /I’ll eat/);
  await page.getByRole('button', { name: 'Skip to the amount' }).click();
  await expect(page.locator('.amount')).toHaveText('₩1,000,000');
  await check(page, 'narrow');
  // The longest amount the page accepts.
  await page.getByLabel(/Your amount/).fill('10000000');
  await expect(page.locator('.amount')).toHaveText('₩10,000,000');
  await check(page, 'longest');
});
