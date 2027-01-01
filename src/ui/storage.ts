import { EMPTY_DRAFT, parseDraft, type Draft } from '../rules/answers';
import { STALE_AFTER_MONTHS } from '../rules/rules';

const KEY = 'wedding-gift-answers';

// Session storage: a refresh keeps the answers, closing the tab forgets them. It throws when storage is blocked.
export function loadDraft(): Draft {
  try {
    return parseDraft(JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null'));
  } catch {
    return EMPTY_DRAFT;
  }
}

export function saveDraft(draft: Draft): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // The questionnaire works without it.
  }
}

export function isStale(reviewedOn: string, today: Date): boolean {
  const limit = new Date(reviewedOn);
  limit.setUTCMonth(limit.getUTCMonth() + STALE_AFTER_MONTHS);
  return today > limit;
}
