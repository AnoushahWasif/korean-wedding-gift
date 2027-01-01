# Requirements

Written after the research and before the code.

## Who it is for

Someone invited to a Korean wedding who isn't sure how much cash to put in the envelope: foreign residents, Koreans raised abroad, and anyone at their first few weddings. Most will be on a phone, often shortly before the wedding.

## What it must do

| # | Requirement | Where it is checked |
|---|---|---|
| 1 | Give an amount in won, with a lower and an upper end, from three required answers: who, how close, attending or not | `App.test.tsx`, `recommend.test.ts` |
| 2 | Take optional answers: contact, party size, region, venue or meal price, past gift, tight budget, separate present, work-related public official | `recommend.test.ts` |
| 3 | Show what each answer did to the amount, with its source and how strong the evidence is | `App.test.tsx` |
| 4 | Say whether an amount is modest, typical or generous for the situation | `recommend.test.ts` |
| 5 | Let the guest change the amount, and judge the new one | `App.test.tsx` |
| 6 | Never present the result as a rule; say that customs change, and warn when the research is over 18 months old | `App.test.tsx` |
| 7 | Keep amounts and sources out of the interface code | `src/rules/` imports nothing from `src/ui/` |
| 8 | English now; another language is one more file | `App.test.tsx` replaces every string and looks for leftovers |
| 9 | Work from 320 px up, by keyboard, with no WCAG failures that axe can find | `e2e/app.spec.ts` |
| 10 | Send no answers anywhere | No network code; content security policy in `index.html` |

## Left out on purpose

- **The guest's age.** The sources contradict each other (see RESEARCH.md), so the page doesn't ask.
- **Accounts, saved history, sharing.** Not needed to answer the question, and the answers are private.
- **Condolence money.** It has different customs and needs its own research.
