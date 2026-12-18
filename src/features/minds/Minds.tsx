import type { ExperimentModule } from '../../core/types';
import { t } from '../../i18n';

const PEOPLE = ['galileo', 'newton'] as const;

/** A short tribute to the people whose work this experiment rests on. */
export function Minds({ experiment }: { experiment: ExperimentModule }) {
  const { minds } = experiment;
  if (!minds) return null;
  return (
    <section className="minds panel" aria-labelledby="minds-title">
      <h2 id="minds-title">{t('minds.title')}</h2>
      <div className="minds-cards">
        {PEOPLE.map((person) => (
          <article key={person} className="mind">
            <header>
              <span className="monogram" aria-hidden="true">
                {person === 'galileo' ? 'G' : 'N'}
              </span>
              <div>
                <h3>{t(`minds.${person}.name`)}</h3>
                <p className="muted">{t(`minds.${person}.years`)}</p>
              </div>
            </header>
            <p>{t(`minds.${person}.who`)}</p>
            <p className="here">
              <b>{t('minds.here')}:</b> {t(minds[person])}
            </p>
            <details>
              <summary>
                {t('minds.found')} · {t('minds.thinking')}
              </summary>
              <h4>{t('minds.found')}</h4>
              <p>{t(`minds.${person}.found`)}</p>
              <h4>{t('minds.thinking')}</h4>
              <p>{t(`minds.${person}.thinking`)}</p>
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}
