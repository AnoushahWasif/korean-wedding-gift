import { useTranslation } from '../i18n';
import type { Answers } from '../rules/answers';
import { toneOf, type Recommendation } from '../rules/recommend';
import { TRANSFERS_2025 } from '../rules/rules';
import { SOURCES } from '../rules/sources';
import { MoneyInput } from './fields';

interface Props {
  answers: Answers;
  result: Recommendation;
  /** The guest's own amount, once they change it. */
  chosen: number | undefined;
  onChoose: (amount: number | undefined) => void;
  onEdit: () => void;
  onRestart: () => void;
}

const MAX = 10_000_000;
const stepFor = (amount: number) => (amount < 200_000 ? 10_000 : amount < 1_000_000 ? 50_000 : 100_000);

export function Result({ answers, result, chosen, onChoose, onEdit, onRestart }: Props) {
  const { t, won, percent } = useTranslation();
  const text = t.result;
  const amount = chosen ?? result.amount;
  const { low, high, limit } = result;
  const verdict =
    amount < low ? text.outsideLow : amount > high ? text.outsideHigh : text.tones[toneOf(amount, result.benchmark)];
  const fifties = Math.floor(amount / 50_000);
  const tens = (amount % 50_000) / 10_000;
  const shortcuts = [['low', low], ['amount', result.amount], ['high', high]] as const;
  // Never next to a legal limit: it suggests giving more.
  const mealCostsMore = limit === undefined && result.mealTotal !== undefined && result.mealTotal > amount;

  return (
    <div className="result">
      <section aria-labelledby="result-heading">
        <h1 id="result-heading" tabIndex={-1}>{amount === result.amount ? text.heading : text.ownHeading}</h1>
        <div aria-live="polite">
          <p className="amount">{won(amount)}</p>
          <p className="verdict">{verdict}</p>
        </div>
        <p>{limit === undefined ? text.range(won(low), won(high)) : text.single}</p>
        {Number.isInteger(tens) && amount > 0 && <p className="help">{text.notes(fifties, tens)}</p>}
      </section>

      <section aria-labelledby="adjust-heading">
        <h2 id="adjust-heading">{text.adjust}</h2>
        <div className="adjust">
          <button
            type="button" aria-label={t.less(won(stepFor(amount - 1)))} disabled={amount <= 10_000}
            onClick={() => onChoose(Math.max(10_000, amount - stepFor(amount - 1)))}
          >−</button>
          <MoneyInput
            label={text.yourAmount} value={amount === 0 ? undefined : amount}
            onChange={(value) => onChoose(Math.min(value ?? 0, MAX))}
          />
          <button
            type="button" aria-label={t.more(won(stepFor(amount)))} disabled={amount >= MAX}
            onClick={() => onChoose(Math.min(MAX, amount + stepFor(amount)))}
          >+</button>
        </div>
        {limit === undefined && (
          <div className="shortcuts">
            {shortcuts.map(([key, value]) => (
              <button key={key} type="button" aria-pressed={amount === value} onClick={() => onChoose(value)}>
                <small>{text.shortcuts[key]}</small>
                {won(value)}
              </button>
            ))}
          </div>
        )}
        {amount !== result.amount && (
          <button type="button" className="link" onClick={() => onChoose(undefined)}>{text.reset}</button>
        )}
        {String(amount).startsWith('4') && <p className="warning">{text.four}</p>}
        {limit !== undefined && amount > limit && <p className="warning" role="alert">{text.overLimit}</p>}
      </section>

      <section aria-labelledby="why-heading">
        <h2 id="why-heading">{text.why}</h2>
        <p className="help">{text.whyHelp}</p>
        <ol className="steps">
          {result.steps.map((step) => {
            const delta = Math.round((step.after - step.before) / 1000) * 1000;
            const rangeOnly = step.id === 'noMeal' || step.id === 'separateGift';
            return (
              <li key={step.id}>
                <h3>{text.steps[step.id].label}</h3>
                <p className="delta">
                  {step.id === 'base' ? won(step.after)
                    : rangeOnly ? text.rangeOnly
                    : delta === 0 ? text.noChange
                    : `${delta > 0 ? '+' : '−'}${won(Math.abs(delta))}`}
                </p>
                <p className="reason">
                  {step.id === 'base' &&
                    `${text.base(t.who.options[answers.relation].label, t.close.options[result.tier].label)} `}
                  {text.steps[step.id].hint}
                </p>
                <p className={`evidence ${step.evidence}`}>
                  <span>{text.evidence[step.evidence]}</span>
                  {step.sources.map((id) => (
                    <a key={id} href={SOURCES[id].url} target="_blank" rel="noreferrer">
                      {SOURCES[id].publisher}, {SOURCES[id].published.slice(0, 4)}
                    </a>
                  ))}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="others-heading">
        <h2 id="others-heading">{text.others}</h2>
        <p className="help">{text.othersHelp}</p>
        <ul className="bars">
          {Object.entries(TRANSFERS_2025.shares).map(([value, share]) => (
            <li key={value} className={Number(value) === amount ? 'mine' : undefined}>
              <span>{won(Number(value))}</span>
              <span className="track" aria-hidden="true"><i style={{ width: `${share * 2}%` }} /></span>
              <span>{percent(share)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="know-heading">
        <h2 id="know-heading">{text.know}</h2>
        {mealCostsMore && <p>{text.mealCompare(won(Math.round((result.mealTotal ?? 0) / 1000) * 1000), won(amount))}</p>}
        {result.notes.map((note) => <p key={note}>{text.notesText[note]}</p>)}
        <h3>{text.change}</h3>
        <p>{text.changeText}</p>
      </section>

      <div className="actions">
        <button type="button" className="quiet" onClick={onRestart}>{text.restart}</button>
        <button type="button" className="primary" onClick={onEdit}>{text.edit}</button>
      </div>
    </div>
  );
}
