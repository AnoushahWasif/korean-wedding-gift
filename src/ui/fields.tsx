import { useId, type ReactNode } from 'react';
import { useTranslation } from '../i18n';

interface ChoiceProps<T extends string> {
  name: string;
  legend: ReactNode;
  /** The question at the top of a step is also its heading. */
  main?: boolean;
  help?: string;
  options: readonly T[];
  text: Record<T, { label: string; hint?: string }>;
  value: T | undefined;
  onChange: (value: T) => void;
  error?: string;
  layout?: 'grid' | 'list' | 'row';
}

export function Choices<T extends string>({
  name, legend, main, help, options, text, value, onChange, error, layout = 'list',
}: ChoiceProps<T>) {
  const id = useId();
  const described = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset aria-describedby={described}>
      <legend>{main ? <h1 tabIndex={-1}>{legend}</h1> : legend}</legend>
      {help && <p className="help" id={`${id}-help`}>{help}</p>}
      <div className={`choices ${layout}`}>
        {options.map((option) => (
          <label key={option} className="choice">
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span className="choice-text">
              <span>{text[option].label}</span>
              {text[option].hint && <small>{text[option].hint}</small>}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="error" id={`${id}-error`} role="alert">{error}</p>}
    </fieldset>
  );
}

interface CounterProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Counter({ label, value, min, max, onChange }: CounterProps) {
  const { t } = useTranslation();
  return (
    <div className="counter" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={t.less(label)} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={t.more(label)} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

interface MoneyProps {
  label: ReactNode;
  help?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  error?: string;
}

/** Only digits count, so "100,000", "₩100000" and a pasted "100 000원" all work. Twelve digits stay exact. */
export const parseWon = (text: string) => {
  const digits = text.replace(/\D/g, '').slice(0, 12);
  return digits === '' ? undefined : Number(digits);
};

export function MoneyInput({ label, help, value, onChange, error }: MoneyProps) {
  const { t } = useTranslation();
  const id = useId();
  const described = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="money">
      <label htmlFor={id}>{label}</label>
      {help && <p className="help" id={`${id}-help`}>{help}</p>}
      <span className="money-box">
        <span aria-hidden="true">₩</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value === undefined ? '' : value.toLocaleString(t.locale)}
          onChange={(event) => onChange(parseWon(event.target.value))}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
        />
      </span>
      {error && <p className="error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}
