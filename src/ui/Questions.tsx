import { useState, type FormEvent } from 'react';
import { useTranslation } from '../i18n';
import {
  ATTENDANCE, CIRCUMSTANCES, CLOSENESS, CONTACT, LIMITS, REGIONS, RELATIONS, VENUES,
  findErrors, isFamily, type Answers, type Draft, type Region,
} from '../rules/answers';
import { Choices, Counter, MoneyInput } from './fields';

export type QuestionId = 'who' | 'close' | 'attend' | 'venue' | 'extra';

/** Where the wedding is says nothing about an envelope sent from home. */
export const questionsFor = (draft: Draft): QuestionId[] =>
  draft.attendance === 'envelope' ? ['who', 'close', 'attend', 'extra'] : ['who', 'close', 'attend', 'venue', 'extra'];

const FIELDS: Record<QuestionId, (keyof Answers)[]> = {
  who: ['relation'],
  close: ['closeness'],
  attend: ['attendance', 'adults', 'children'],
  venue: ['mealPrice'],
  extra: ['received'],
};

interface Props {
  id: QuestionId;
  draft: Draft;
  onChange: (changes: Partial<Draft>) => void;
  onBack: () => void;
  onNext: () => void;
  /** Present once everything required is answered. */
  onSkip?: () => void;
}

export function Question({ id, draft, onChange, onBack, onNext, onSkip }: Props) {
  const { t } = useTranslation();
  const [tried, setTried] = useState(false);
  const found = findErrors(draft);
  const blocking = FIELDS[id].some((field) => found[field]);
  const errors = tried ? found : {};
  const questions = questionsFor(draft);
  const position = questions.indexOf(id) + 1;
  const last = position === questions.length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (blocking) setTried(true);
    else onNext();
  };

  return (
    <form className="question" onSubmit={submit} noValidate>
      <div className="progress">
        <p>{t.progress(position, questions.length)}</p>
        <span aria-hidden="true">
          {questions.map((question, index) => <i key={question} className={index < position ? 'done' : undefined} />)}
        </span>
      </div>

      {id === 'who' && (
        <Choices
          main name="relation" legend={t.who.question} help={t.who.help} layout="grid"
          options={RELATIONS} text={t.who.options} value={draft.relation}
          onChange={(relation) => onChange({ relation })} error={errors.relation && t.errors.required}
        />
      )}

      {id === 'close' && (
        <>
          <Choices
            main name="closeness" legend={t.close.question} options={CLOSENESS} text={t.close.options}
            value={draft.closeness} onChange={(closeness) => onChange({ closeness })}
            error={errors.closeness && t.errors.required}
          />
          <Choices
            name="contact" legend={t.close.contact} options={CONTACT} text={t.close.contactOptions} layout="row"
            value={draft.contact} onChange={(contact) => onChange({ contact })}
          />
        </>
      )}

      {id === 'attend' && (
        <>
          <Choices
            main name="attendance" legend={t.attend.question} options={ATTENDANCE} text={t.attend.options}
            value={draft.attendance} onChange={(attendance) => onChange({ attendance })}
            error={errors.attendance && t.errors.required}
          />
          {draft.attendance === 'meal' && (
            <fieldset>
              <legend>{t.attend.party}</legend>
              <p className="help">{t.attend.partyHelp}</p>
              <Counter label={t.attend.adults} value={draft.adults} {...LIMITS.adults} onChange={(adults) => onChange({ adults })} />
              <Counter label={t.attend.children} value={draft.children} {...LIMITS.children} onChange={(children) => onChange({ children })} />
            </fieldset>
          )}
        </>
      )}

      {id === 'venue' && (
        <>
          <h1 tabIndex={-1}>{t.venue.question}</h1>
          <p className="help">{t.venue.help}</p>
          <label className="select">
            <span>{t.venue.region}</span>
            <select value={draft.region} onChange={(event) => onChange({ region: event.target.value as Region })}>
              {REGIONS.map((region) => <option key={region} value={region}>{t.venue.regions[region]}</option>)}
            </select>
          </label>
          {draft.attendance === 'meal' && (
            <>
              <Choices
                name="venue" legend={t.venue.meal} options={VENUES} text={t.venue.options} layout="grid"
                value={draft.venue} onChange={(venue) => onChange({ venue })}
              />
              {draft.venue === 'price' && (
                <MoneyInput
                  label={t.venue.price} help={t.venue.priceHelp} value={draft.mealPrice}
                  onChange={(mealPrice) => onChange({ mealPrice })} error={errors.mealPrice && t.mealPriceError}
                />
              )}
            </>
          )}
        </>
      )}

      {id === 'extra' && (
        <>
          <h1 tabIndex={-1}>{t.extra.question}</h1>
          <fieldset>
            <legend>{t.extra.circumstances} <span className="optional">({t.optional})</span></legend>
            <div className="choices list">
              {CIRCUMSTANCES.filter((item) => item !== 'official' || !isFamily(draft.relation)).map((item) => (
                <label key={item} className="choice">
                  <input
                    type="checkbox"
                    checked={draft.circumstances.includes(item)}
                    onChange={(event) =>
                      onChange({
                        circumstances: CIRCUMSTANCES.filter((other) =>
                          other === item ? event.target.checked : draft.circumstances.includes(other),
                        ),
                      })
                    }
                  />
                  <span className="choice-text">
                    <span>{t.extra.options[item].label}</span>
                    {t.extra.options[item].hint && <small>{t.extra.options[item].hint}</small>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <MoneyInput
            label={<>{t.extra.received} <span className="optional">({t.optional})</span></>}
            help={t.extra.receivedHelp} value={draft.received}
            onChange={(received) => onChange({ received })} error={errors.received && t.receivedError}
          />
        </>
      )}

      <div className="actions">
        <button type="button" className="quiet" onClick={onBack}>{t.back}</button>
        <button type="submit" className="primary">{last ? t.seeResult : t.next}</button>
      </div>
      {onSkip && !last && !blocking && <button type="button" className="link" onClick={onSkip}>{t.skip}</button>}
    </form>
  );
}
