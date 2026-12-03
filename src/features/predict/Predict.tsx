import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { formatNumber, t } from '../../i18n';
import { STAGES, type PredictionRunner } from './runner';

export function useRunner(runner: PredictionRunner): void {
  useSyncExternalStore(runner.subscribe, () => runner.version);
}

interface Props {
  runner: PredictionRunner;
}

export function Predict({ runner }: Props) {
  useRunner(runner);
  const { question, stage } = runner;
  const reached = STAGES.indexOf(stage);

  return (
    <section className="predict panel" aria-label={t('mode.predict')}>
      <ol className="steps" aria-label={t('predict.steps')}>
        {STAGES.map((name, i) => (
          <li
            key={name}
            className={i < reached ? 'done' : undefined}
            aria-current={i === reached ? 'step' : undefined}
          >
            {t(`predict.step.${name}`)}
          </li>
        ))}
      </ol>
      <h2>{t(question.prompt)}</h2>
      {/* The key clears the half-filled form when the question changes. */}
      {stage === 'predict' && <Ask key={question.id} runner={runner} />}
      <div aria-live="polite">
        {stage === 'run' && <p>{t('predict.running')}</p>}
        {reached >= STAGES.indexOf('compare') && <Compare runner={runner} />}
      </div>
      {stage === 'explain' && <Explain runner={runner} />}
    </section>
  );
}

function Ask({ runner }: Props) {
  const { answer, measured } = runner.question;
  const [value, setValue] = useState('');
  const ready = value.trim() !== '' && (answer.kind === 'choice' || Number.isFinite(Number(value)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    runner.run(answer.kind === 'number' ? Number(value) : value);
    // On a phone the question sits below the canvas: bring the action into view.
    document.querySelector('.stage')?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <form onSubmit={submit}>
      {answer.kind === 'choice' ? (
        <fieldset aria-label={t(runner.question.prompt)}>
          {answer.options.map((option) => (
            <label key={option.id} className="option">
              <input
                type="radio"
                name="prediction"
                value={option.id}
                checked={value === option.id}
                onChange={() => setValue(option.id)}
              />
              {t(option.label)}
            </label>
          ))}
        </fieldset>
      ) : (
        <div className="number-answer">
          <input
            type="number"
            step="any"
            min="0"
            inputMode="decimal"
            aria-label={t('predict.answer', { unit: measured.unit })}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <span className="unit">{measured.unit}</span>
        </div>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={!ready}>
          {t('predict.run')}
        </button>
        <button type="button" className="quiet" onClick={() => runner.next()}>
          {t('predict.skip')}
        </button>
      </div>
    </form>
  );
}

function Compare({ runner }: Props) {
  const { question, results, outcome, prediction, correct } = runner;
  const { answer, measured } = question;
  const show = (value: number) => `${formatNumber(value, measured.digits)} ${measured.unit}`;

  if (answer.kind === 'number') {
    const mine = Number(prediction);
    const actual = Number(outcome);
    const largest = Math.max(mine, actual);
    const error = formatNumber(runner.error * 100, 1);
    return (
      <>
        <p>{t(correct ? 'predict.close' : 'predict.far', { error })}</p>
        <dl className="comparison">
          <div>
            <dt>{t('predict.yours')}</dt>
            <dd className="number">{show(mine)}</dd>
            <div className="bar" style={{ width: `${(mine / largest) * 100}%` }} />
          </div>
          <div className="actual">
            <dt>{t('predict.lab')}</dt>
            <dd className="number">{show(actual)}</dd>
            <div className="bar" style={{ width: `${(actual / largest) * 100}%` }} />
          </div>
        </dl>
        <ExplainButton runner={runner} />
      </>
    );
  }

  const optionText = (id: number | string | null) => {
    const option = answer.options.find((o) => o.id === id);
    return option ? t(option.label) : '';
  };
  const largest = Math.max(...results.map(Math.abs), 1e-9);
  return (
    <>
      <p>{t(correct ? 'predict.right' : 'predict.wrong')}</p>
      <dl className="comparison">
        <div>
          <dt>{t('predict.yours')}</dt>
          <dd>{optionText(prediction)}</dd>
        </div>
        <div className="actual">
          <dt>{t('predict.lab')}</dt>
          <dd>{optionText(outcome)}</dd>
        </div>
      </dl>
      <ul className="measured-runs">
        {results.map((result, i) => (
          <li key={i}>
            <span>
              {t(measured.label)}
              {results.length > 1 && `, ${t(question.runs[i]!.label)}`}
            </span>
            <b>{show(result)}</b>
            {results.length > 1 && (
              <div className="bar" style={{ width: `${(Math.abs(result) / largest) * 100}%` }} />
            )}
          </li>
        ))}
      </ul>
      <ExplainButton runner={runner} />
    </>
  );
}

function ExplainButton({ runner }: Props) {
  if (runner.stage !== 'compare') return null;
  return (
    <button className="primary" onClick={() => runner.explain()}>
      {t('predict.why')}
    </button>
  );
}

function Explain({ runner }: Props) {
  const { why, explanation } = runner.question;
  const reply = runner.reason === null ? null : why.options[runner.reason]!.reply;
  return (
    <>
      <h3>{t(why.prompt)}</h3>
      <fieldset aria-label={t(why.prompt)}>
        {why.options.map((option, i) => (
          <label key={option.label} className="option">
            <input
              type="radio"
              name="reason"
              checked={runner.reason === i}
              onChange={() => runner.chooseReason(i)}
            />
            {t(option.label)}
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {reply && <p className="reply">{t(reply)}</p>}
        {runner.explained && (
          <>
            <h3>{t('predict.explanation')}</h3>
            <p>{t(explanation)}</p>
          </>
        )}
      </div>
      <div className="actions">
        {reply && !runner.explained && (
          <button onClick={() => runner.showExplanation()}>{t('predict.showExplanation')}</button>
        )}
        {runner.explained && (
          <button className="primary" onClick={() => runner.next()}>
            {t('predict.next')}
          </button>
        )}
      </div>
    </>
  );
}
