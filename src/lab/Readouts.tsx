import type { Simulation } from '../core/simulation';
import { formatNumber, t } from '../i18n';
import { useSimulation } from '../ui/hooks';

export function Readouts({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'tick');
  return (
    <dl className="readouts" aria-label={t('readouts.title')}>
      {sim.experiment.readouts(sim.state, sim.params, sim.time).map((r) => (
        <div key={r.label} className={r.emphasis ? 'emphasis' : undefined}>
          <dt>{t(r.label)}</dt>
          <dd>
            {r.value === null ? (
              <span className="pending">{t('readouts.pending')}</span>
            ) : (
              <>
                {formatNumber(r.value, r.digits)} <span className="unit">{r.unit}</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
