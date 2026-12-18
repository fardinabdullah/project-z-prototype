import { useCallback, useState } from 'react';
import type { Simulation } from '../../core/simulation';
import { formatNumber, t } from '../../i18n';
import { useCanvas, useSimulation } from '../../ui/hooks';
import { downloadPng } from '../data/export';
import { drawGraphs } from './draw';

export function Graphs({ sim }: { sim: Simulation }) {
  const { channels } = sim.experiment;
  const [slopes, setSlopes] = useState(true);
  const [channel, setChannel] = useState(0);
  const ref = useCanvas(
    sim,
    useCallback(
      (ctx, view) => drawGraphs(ctx, view, sim, channel, slopes),
      [sim, channel, slopes],
    ),
  );

  return (
    <section className="graphs" aria-label={t('graphs.title')}>
      <div className="section-head">
        <h2>{t('graphs.title')}</h2>
        <div className="graph-options">
          {channels.length > 1 && (
            <div className="segmented" role="group" aria-label={t('graphs.channel')}>
              {channels.map(({ name }, i) => (
                <button key={name} aria-pressed={i === channel} onClick={() => setChannel(i)}>
                  {t(name)}
                </button>
              ))}
            </div>
          )}
          <button
            className="quiet"
            onClick={() => downloadPng(`projectz-${sim.experiment.id}-graphs.png`, ref.current!)}
          >
            {t('data.png')}
          </button>
          <label className="check">
            <input type="checkbox" checked={slopes} onChange={(e) => setSlopes(e.target.checked)} />
            {t('graphs.slopes')}
          </label>
        </div>
      </div>
      {slopes ? (
        <SlopeCaption sim={sim} channel={channel} />
      ) : (
        <p className="caption">{t('graphs.slopesOff')}</p>
      )}
      <canvas ref={ref} role="img" aria-label={t('graphs.canvasLabel')} />
    </section>
  );
}

function SlopeCaption({ sim, channel }: { sim: Simulation; channel: number }) {
  useSimulation(sim, 'tick');
  const { v, a } = sim.current.channels[channel]!;
  return (
    <p className="caption">
      {t('graphs.slopesOn', { v: formatNumber(v, 2), a: formatNumber(a, 2) })}
    </p>
  );
}
