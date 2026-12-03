import { useCallback, useState } from 'react';
import type { Simulation } from '../../core/simulation';
import { formatNumber, t } from '../../i18n';
import { useCanvas, useSimulation } from '../../ui/hooks';
import { drawGraphs } from './draw';

export function Graphs({ sim }: { sim: Simulation }) {
  const [slopes, setSlopes] = useState(true);
  const ref = useCanvas(
    sim,
    useCallback((ctx, view) => drawGraphs(ctx, view, sim, slopes), [sim, slopes]),
  );

  return (
    <section className="graphs" aria-label={t('graphs.title')}>
      <div className="section-head">
        <h2>{t('graphs.title')}</h2>
        <label className="check">
          <input type="checkbox" checked={slopes} onChange={(e) => setSlopes(e.target.checked)} />
          {t('graphs.slopes')}
        </label>
      </div>
      {slopes ? <SlopeCaption sim={sim} /> : <p className="caption">{t('graphs.slopesOff')}</p>}
      <canvas ref={ref} role="img" aria-label={t('graphs.canvasLabel')} />
    </section>
  );
}

function SlopeCaption({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'tick');
  const { v, a } = sim.current;
  return (
    <p className="caption">
      {t('graphs.slopesOn', { v: formatNumber(v, 2), a: formatNumber(a, 2) })}
    </p>
  );
}
