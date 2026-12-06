import type { Simulation } from '../../core/simulation';
import type { ExamResult } from '../../core/types';
import { formatNumber, t } from '../../i18n';
import { useSimulation } from '../../ui/hooks';

const PART_LABELS = ['exam.part.0', 'exam.part.1', 'exam.part.2', 'exam.part.3'] as const;

export function Exam({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'tick');
  const sheet = sim.experiment.exam?.(sim.state, sim.params);
  if (!sheet) return null;
  const { values } = sheet;

  return (
    <section className="exam panel" aria-label={t('exam.title')}>
      <h2>{t('exam.title')}</h2>
      <p className="caption">{t('exam.hint')}</p>
      <p className="stem">{t(sheet.stem, values)}</p>
      {sheet.note && <p className="note">{t(sheet.note, values)}</p>}
      <ol className="parts">
        {sheet.parts.map((part, i) => (
          <li key={part.question}>
            <h3>
              <span className="part-label">{t(PART_LABELS[i]!)}</span> {t(part.question, values)}
            </h3>
            {part.steps.length > 0 && (
              <div className="working">
                {part.steps.map((step, j) => (
                  <div key={j}>{step}</div>
                ))}
              </div>
            )}
            {part.results.length > 0 && <Results results={part.results} />}
            {part.answer && (
              <p>
                <b>{t('exam.answer')}:</b> {t(part.answer, values)}
              </p>
            )}
            {part.note && <p className="note">{t(part.note, values)}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Results({ results }: { results: ExamResult[] }) {
  const show = (value: number, r: ExamResult) => `${formatNumber(value, r.digits)} ${r.unit}`;
  return (
    <table className="results">
      <thead>
        <tr>
          <th scope="col">{t('exam.quantity')}</th>
          <th scope="col">{t('exam.book')}</th>
          <th scope="col">{t('exam.lab')}</th>
        </tr>
      </thead>
      <tbody>
        {results.map((r, i) => {
          const apart =
            typeof r.lab === 'number' && Math.abs(r.book) > 1e-9
              ? Math.abs(r.lab / r.book - 1) * 100
              : null;
          return (
            <tr key={i}>
              <th scope="row">{r.label ? t(r.label) : t('exam.answer')}</th>
              <td>{show(r.book, r)}</td>
              <td>
                {r.lab === undefined && <span className="muted">{t('exam.notInSetup')}</span>}
                {r.lab === null && <span className="muted">{t('exam.runToCompare')}</span>}
                {typeof r.lab === 'number' && (
                  <>
                    <b>{show(r.lab, r)}</b>
                    {apart !== null && apart >= 0.05 && (
                      <small> {t('exam.difference', { value: formatNumber(apart, 1) })}</small>
                    )}
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
