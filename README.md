# Korean wedding gift calculator

[![CI](https://github.com/AnoushahWasif/korean-wedding-gift/actions/workflows/ci.yml/badge.svg)](https://github.com/AnoushahWasif/korean-wedding-gift/actions/workflows/ci.yml)

Guests at Korean weddings give cash in a white envelope, and working out how much is awkward. This page asks up to five short questions and suggests an amount, based on Korean surveys and bank data from 2023 to 2026.

**Try it: https://anoushahwasif.github.io/korean-wedding-gift/**

![The result page: an envelope with six 50,000 won notes, and ₩300,000 for a close friend, with a partner, at a Seoul hotel](docs/images/result.png)

## What it does

- Suggests an amount in won with a lower and an upper end, and says whether it is modest, typical or generous.
- Shows what each answer did to the amount, with a link to the source.
- Labels every step: from a survey, worked out from data, our own judgement, or law.
- Lets you change the amount and judges the new one.
- Keeps your answers in the browser tab. Nothing is sent anywhere.

It is a guide. Families, workplaces and generations differ, and amounts keep rising.

## What the research found

- ₩100,000 is the most common answer for a guest who attends. In 2023, 65% said ₩50,000 for a coworker they weren't close to; in 2025, 60% said ₩100,000 for one they only work with.
- ₩50,000 is the most common answer for an envelope without attending.
- A hotel raises the average by ₩10,000 to ₩20,000, but most people still say ₩100,000.
- No survey says how much to add for a partner. The page adds the price of their meal and says that's a judgement. Korean guides suggest similar totals.

All findings and links are in [docs/RESEARCH.md](docs/RESEARCH.md). The calculation is explained in [docs/ALGORITHM.md](docs/ALGORITHM.md).

## Run it

Needs Node 22.

```bash
npm ci
npm run dev
```

## Tests

```bash
npm test            # calculation, validation and interface
npm run build
npx playwright install chromium
npm run e2e         # the built page, phone and desktop
```

Last run, 2 January 2027:

- 89 unit tests pass. One goes through all 113,400 combinations of the choices with three party sizes and three venues, and checks that the range is in order and the steps add up.
- Seven of them compare the result with the survey it came from, and six with a Korean guide where no survey exists.
- 8 browser tests pass in Chrome: four, each at phone and desktop size, including accessibility checks with axe, keyboard use and a 320 px screen.

Not tested in Safari or Firefox, or on a real phone.

## Structure

```
src/rules/   the figures, their sources and the calculation
src/ui/      the page
src/i18n/    every word on it
docs/        requirements, research, algorithm, architecture
```

React, TypeScript, Vite, Vitest and Playwright. More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), including how to add Korean.

## Limitations

- Most sources are news reports of a survey, without its method or raw data.
- Amounts for relatives rest on one survey of about 400 people in 2023. Amounts for managers lean on one from 2012, and "someone I manage" on two guides.
- Companions and children are priced by judgement.
- No Korean speaker has reviewed it yet.

## Ideas for later

- Korean text, written by a Korean speaker.
- A review by people who go to Korean weddings, especially of the family amounts.
- A short survey on companions and children, the biggest gap in the sources.
- Condolence money, which has its own customs.

## License

[MIT](LICENSE)
