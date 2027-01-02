# How the amount is worked out

The numbers are in [`src/rules/rules.ts`](../src/rules/rules.ts) and the steps in [`src/rules/recommend.ts`](../src/rules/recommend.ts). [RESEARCH.md](RESEARCH.md) has the findings behind them.

Each step carries a label that the page shows:

| Label | Meaning |
|---|---|
| Survey or bank data | A survey asked this question, and the figure is its answer |
| Worked out from data | Calculated from figures that asked something close to it |
| Our judgement | No usable figure exists, so this is a guess, stated as one |
| Law | A legal limit |

## Steps

1. **Closeness.** The guest picks one of four levels. Contact less than yearly moves it down one, weekly contact up one.
2. **Starting point.** Relationship and closeness give an amount, a low and a high for one adult who attends and eats.
3. **Attendance.** Envelope only: everything × 0.7, because Shinhan's averages are ₩80,000 and ₩110,000. Attending without eating: only the low end × 0.7.
4. **Venue.** If the meal costs more than ₩60,000, the national median, add 35% of the difference. Cheaper meals change nothing.
5. **Companions.** Add the meal price for each extra adult and half for each child.
6. **Rounding.** Go to the nearest amount people really give: ₩50,000, 100,000, 150,000, 200,000, 300,000, 500,000, 700,000, 1,000,000 and up. Halfway goes down. The result is the **benchmark**.
7. **Past gift.** If they gave you more, match it. If they gave less, only the low end moves.
8. **Separate present.** The low end drops one amount.
9. **Tight budget.** The suggestion drops one amount, never under ₩50,000.
10. **Legal limit.** ₩50,000 at most, whatever came before. Not applied to relatives.

**Modest, typical or generous** compares an amount with the benchmark: more than 15% under, within 15%, more than 15% over. Steps 7 to 10 come after the benchmark, so matching a large past gift does read as generous.

## Example

A close friend, in regular contact, with a partner, at a Seoul hotel:

| Step | Change | Total |
|---|---|---|
| Close friend | | ₩160,000 |
| Hotel meal at ₩120,000: 35% of ₩60,000 | +₩21,000 | ₩181,000 |
| One more meal | +₩120,000 | ₩301,000 |
| Rounded | −₩1,000 | **₩300,000** |

Married people in Gayeon's survey said ₩290,000 for a friend's wedding.

## Starting points

In ₩10,000. "S" survey, "D" worked out, "J" judgement.

| | Know each other | Get along | Close | Very close |
|---|---|---|---|---|
| Friend | 8 (5–10) S | 11 (10–15) D | 16 (10–20) D | 20 (10–30) S |
| Coworker | 8 (5–10) D | 10 (5–10) S | 11.7 (10–20) S | 15 (10–20) D |
| Manager | 8 (5–10) J | 10 (5–20) D | 12 (10–20) D | 15 (10–20) J |
| Someone I manage | 8 (5–10) J | 10 (10–20) J | 12 (10–20) J | 15 (10–20) J |
| Close family | 30 (20–50) D | 50 (30–100) D | 90 (50–100) S | 100 (50–200) D |
| Wider family | 10 (10–20) D | 20 (10–30) D | 26 (20–50) S | 30 (20–50) D |
| Someone else | 8 (5–10) S | 10 (5–10) D | 16 (10–20) D | 20 (10–30) D |

Where they come from:

- **8** is KB's average for acquaintances.
- **10, coworker** is the majority answer in Incruit 2025.
- **11, friend** sits between the most common answer (10) and the single respondents' average (13).
- **11.7** is the average of Incruit's listed answers for a coworker who is a friend: (10 × 59.7 + 20 × 14.3 + 15 × 12.7 + 5 × 9.4) ÷ 96.1.
- **16** sits between KB's 17 for close people and Gayeon's 13.
- **20, very close friend** is the middle of Incruit 2023's answers for near-daily contact: 36.1% said 10, 30.2% said 20, 14.4% said 30.
- **Manager** uses coworker figures with the top raised to 20, from the 2012 survey.
- **90 and 26** are KB's averages for relatives. The other levels follow its brackets: within three steps, 49% gave ₩500,000 or less and 92% gave ₩1,000,000 or less. At four steps or more, 32% gave ₩100,000 or less and 61% ₩200,000 or less.

## Where 35% comes from

A course meal in the Seoul group of regions, which is what hotels there mostly serve, costs about ₩60,000 more than the national median. At hotels the average answer rises by ₩10,000 (Shinhan, 2023) or about ₩21,500 (Chosun, 2026). The second is my estimate: its shares average ₩119,400 if everyone not listed gave ₩50,000, against ₩97,900 overall. That is 17% to 36% of the extra cost. I use 35%, close to the newer figure.

Measured another way it could be more. The lowest meal price hotels post is only ₩30,500 above a hall's, and against that gap the same rises are 33% to 70%. 35% fits both.

With it, a coworker at a hotel still gets ₩100,000, as most people answered, and the range opens to ₩150,000.

## Assumptions

1. A companion adds the price of a meal. No survey has measured this. The totals are close to what two Korean guides suggest, and tests check that, but for a coworker in Seoul the page says ₩200,000 for a couple where one guide stops at ₩150,000.
2. A child counts as half a meal. Half is often quoted for young children; school-age children may cost as much as an adult.
3. The 30% cut for not attending applies to relatives too. Shinhan asked about acquaintances.
4. Figures from 2023 aren't raised for inflation. NH's average rose 6.9% from 2023 to 2025, so those amounts may be slightly low.
5. Hotels serve course meals in the capital. Outside it a hotel meal costs ₩68,000, the published cost per guest, so the real price may be lower, or higher for a course meal. If the region isn't known, a hotel costs the national course-meal average, ₩119,000.
6. An answer that covers several areas, such as "Busan, Daegu or Ulsan", uses the average of their medians.
7. Relatives give one envelope per household.
8. The high end rounds up to an amount people give, so for couples it can look generous: there is nothing between ₩300,000 and ₩500,000.

## Limitations

- Surveys report what people say. Most of these were reported by newspapers without the method.
- The relatives' figures rest on one survey of about 400 cardholders, in 2023. Families often agree on amounts among themselves, and that beats this page.
- The manager figures lean on a survey from 2012. "Someone I manage" rests on two guides, which are opinion.
- It doesn't know a particular workplace, church or family's own custom.
- The legal limit is a reminder, not legal advice. It doesn't cover stricter rules inside an organisation.
- No Korean speaker has reviewed the research or the wording yet.
