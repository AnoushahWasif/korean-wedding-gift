import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { en, type Messages } from './en';

/** Add a language here and in its own file. The page picks the first one the browser asks for. */
export const LANGUAGES: Record<string, Messages> = { en };

export function pickMessages(preferred: readonly string[], available = LANGUAGES): Messages {
  for (const tag of preferred) {
    const match = available[tag.split('-')[0]?.toLowerCase() ?? ''];
    if (match) return match;
  }
  return en;
}

export interface Translation {
  t: Messages;
  won: (amount: number) => string;
  date: (iso: string) => string;
  percent: (value: number) => string;
}

export function translationFor(t: Messages): Translation {
  const won = new Intl.NumberFormat(t.locale, { style: 'currency', currency: 'KRW', currencyDisplay: 'narrowSymbol' });
  const date = new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const percent = new Intl.NumberFormat(t.locale, { style: 'percent', maximumFractionDigits: 1 });
  return {
    t,
    won: (amount) => won.format(amount),
    date: (iso) => date.format(new Date(iso)),
    percent: (value) => percent.format(value / 100),
  };
}

const Context = createContext(translationFor(en));

export function LanguageProvider({ messages, children }: { messages: Messages; children: ReactNode }) {
  return <Context value={useMemo(() => translationFor(messages), [messages])}>{children}</Context>;
}

export const useTranslation = () => useContext(Context);
