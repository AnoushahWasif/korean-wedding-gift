# Architecture

A static page. There is no server, account or analytics, and the answers never leave the browser.

```mermaid
flowchart LR
  subgraph rules["src/rules: no interface code"]
    sources["sources.ts<br>where figures come from"] --> data["rules.ts<br>the figures"]
    data --> engine["recommend.ts<br>answers in, amount and steps out"]
    answers["answers.ts<br>questions and validation"] --> engine
  end
  subgraph page["src/ui"]
    questions["Questions.tsx"] --> app["App.tsx"]
    app --> result["Result.tsx"]
    app --> scene["Scene.tsx<br>envelope and notes"]
  end
  words["src/i18n/en.ts<br>every word"] --> page
  answers --> questions
  engine --> app
  app <--> storage[("session storage")]
```

## Data flow

1. `Questions` edits a `Draft`. `findErrors` decides whether the guest can go on.
2. Once the draft is complete, `App` calls `recommend`, a pure function. It returns the amount, the range and a list of steps.
3. `Result` shows the steps by id. The words come from the message file and the links from `sources.ts`.
4. The draft is saved in session storage, and `parseDraft` checks it when it is read back.

## Decisions

| Decision | Why |
|---|---|
| React, TypeScript and Vite | Same tools as my other web projects. Small enough to read in one sitting |
| The engine returns steps, not sentences | The explanation can't drift from the calculation, and it can be translated |
| Evidence label on every step | Some rules rest on 10,000 people and some on a guess. The page shows which |
| A typed message file, no translation library | One language today. TypeScript refuses a language file with a missing string |
| Session storage, not local storage | A refresh keeps the answers, and closing the tab forgets them. |
| Fonts served from the page | No request to a third party. Korean fonts come in slices, and the browser only fetches the ones it needs |

## Adding Korean

1. Write `src/i18n/ko.ts` of type `Messages`, with `locale: 'ko'`.
2. Add it to `LANGUAGES` in `src/i18n/index.tsx`.

The page then uses it for browsers set to Korean. A test already runs the whole page with every string replaced and fails on any word written straight into a component. Publisher names are shown as they are in `sources.ts`. A Korean speaker should write the text, since politeness matters here.

## Updating the research

Change the figures in `rules.ts`, the sources in `sources.ts` and `REVIEWED_ON`. Tests named after each survey fail if the results stop matching it. After 18 months the page warns visitors that the figures are old.

## Threats (STRIDE)

| | Threat | What is done |
|---|---|---|
| Spoofing | A copy of the page elsewhere | Nothing to steal: no sign-in, no payment |
| Tampering | A hijacked package changes the page | Lock file, `npm audit` in CI, a week's wait on new versions, actions pinned by commit |
| Tampering | Edited session storage | Every field is checked when read, and bad ones are dropped |
| Repudiation | Not relevant | No accounts or records |
| Information disclosure | Gift amounts and relationships leak | No network code. The content security policy allows connections to the page's own address only |
| Denial of service | Huge numbers or parties | Limits on every number |
| Elevation of privilege | Script injection | React escapes text, raw HTML is a lint error, and the policy blocks inline scripts |
