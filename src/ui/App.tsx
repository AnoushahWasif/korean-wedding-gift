import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';
import { EMPTY_DRAFT, isComplete, type Draft } from '../rules/answers';
import { recommend } from '../rules/recommend';
import { REVIEWED_ON } from '../rules/rules';
import { SOURCES } from '../rules/sources';
import { isStale, loadDraft, saveDraft } from './storage';
import { Question, questionsFor } from './Questions';
import { Result } from './Result';
import { Scene } from './Scene';

const METHOD_URL = 'https://github.com/AnoushahWasif/korean-wedding-gift/blob/main/docs/ALGORITHM.md';

/** 0 is the opening page, 1 and up are questions, and one past the last question is the result. */
const readPage = (state: unknown) => {
  const page = (state as { page?: unknown } | null)?.page;
  return typeof page === 'number' && Number.isInteger(page) && page >= 0 ? page : 0;
};

export function App({ today = new Date() }: { today?: Date }) {
  const { t, date } = useTranslation();
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [page, setPage] = useState(() => readPage(window.history.state));
  const [chosen, setChosen] = useState<number>();
  const main = useRef<HTMLElement>(null);
  const moved = useRef(false);

  const questions = questionsFor(draft);
  const complete = isComplete(draft);
  // A restored page can point past what has been answered, for example in a tab whose storage was cleared.
  const shown = page > questions.length ? (complete ? questions.length + 1 : 0) : page;
  const question = questions[shown - 1];
  const result = complete && shown === questions.length + 1 ? recommend(draft) : undefined;

  useEffect(() => saveDraft(draft), [draft]);

  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      moved.current = true;
      setPage(readPage(event.state));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [shown]);

  const go = (next: number) => {
    moved.current = true;
    window.history.pushState({ page: next }, '');
    setPage(next);
  };
  const change = (changes: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    setChosen(undefined);
  };
  const restart = () => {
    setDraft(EMPTY_DRAFT);
    setChosen(undefined);
    go(0);
  };

  return (
    <div className={`page ${result ? 'at-result' : question ? 'at-question' : 'at-start'}`}>
      <Scene amount={result ? (chosen ?? result.amount) : undefined} />
      <main ref={main}>
        {isStale(REVIEWED_ON, today) && <p className="warning">{t.stale(date(REVIEWED_ON))}</p>}
        {result && complete ? (
          <Result
            answers={draft} result={result} chosen={chosen} onChoose={setChosen}
            onEdit={() => go(1)} onRestart={restart}
          />
        ) : question ? (
          <Question
            key={question} id={question} draft={draft} onChange={change}
            onBack={() => go(shown - 1)} onNext={() => go(shown + 1)}
            onSkip={complete ? () => go(questions.length + 1) : undefined}
          />
        ) : (
          <div className="start">
            <h1 tabIndex={-1}>{t.title}</h1>
            <p className="lead">{t.intro}</p>
            <button type="button" className="primary" onClick={() => go(1)}>{t.start}</button>
            <p className="help">{t.introNote}</p>
          </div>
        )}
        <footer>
          {!question && (
            <details>
              <summary>{t.sources.heading}</summary>
              <p className="help">{t.sources.help}</p>
              <ul>
                {Object.entries(SOURCES).map(([id, source]) => (
                  <li key={id}>
                    <a href={source.url} target="_blank" rel="noreferrer"><span lang="ko">{source.title}</span></a>
                    <small>{source.publisher}. {t.sources.kinds[source.kind]}. {t.sources.published(date(source.published))}</small>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p>{t.footer} <a href={METHOD_URL}>{t.method}</a></p>
        </footer>
      </main>
    </div>
  );
}
