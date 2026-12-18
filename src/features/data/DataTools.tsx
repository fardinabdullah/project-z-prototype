import { useEffect, useRef, useState } from 'react';
import type { Simulation } from '../../core/simulation';
import { formatNumber, localDigits, t, type TextKey } from '../../i18n';
import { useSimulation } from '../../ui/hooks';
import { colors, fonts } from '../../ui/theme';
import { record } from '../progress/store';
import { columnsFor, fitRows, rowFrom, toCsv, type LineFit } from './data';
import { downloadCsv, downloadPng } from './export';
import type { FitSpec, Row } from './types';

const MAX_ROWS = 200;
const storageKey = (experiment: string) => `projectz.data.${experiment}`;

function loadRows(experiment: string): Row[] {
  try {
    const rows = JSON.parse(localStorage.getItem(storageKey(experiment)) ?? '[]') as unknown;
    return Array.isArray(rows)
      ? rows.filter((r): r is Row => !!r && typeof r === 'object' && Object.values(r).every(Number.isFinite))
      : [];
  } catch {
    return [];
  }
}

/**
 * The lab notebook: record finished runs, change one thing between them, then
 * export the table or fit a straight line to find a law. Rows are kept in this
 * browser, so coursework survives a refresh.
 */
export function DataTools({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'tick');
  const { experiment } = sim;
  const [rows, setRows] = useState<Row[]>(() => loadRows(experiment.id));
  const fits = experiment.fits ?? [];
  const [fitId, setFitId] = useState(fits[0]?.id ?? '');
  const fitted = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(experiment.id), JSON.stringify(rows));
    } catch {
      // Storage blocked: the table lasts for this visit only.
    }
  }, [rows, experiment.id]);

  const current = rowFrom(sim);
  const columns = columnsFor(experiment, rows, (key) => t(key as TextKey));
  const spec = fits.find((f) => f.id === fitId);
  // Axis names for the plot, e.g. "Length (m)".
  const nameOf = (key: string) => {
    const found = experiment.params.find((p) => p.key === key) ?? experiment.results?.find((r) => r.key === key);
    return found ? `${t(found.label)}${found.unit ? ` (${found.unit})` : ''}` : key;
  };
  const axes = spec && {
    x: `${nameOf(spec.x.key)}${spec.x.power === 2 ? ' ²' : ''}`,
    y: `${nameOf(spec.y.key)}${spec.y.power === 2 ? ' ²' : ''}`,
  };
  const fit = spec && rows.length >= 2 ? fitRows(spec, rows) : null;

  // Fitting a law to three or more runs earns a badge.
  useEffect(() => {
    if (fit && rows.length >= 3 && !fitted.current) {
      fitted.current = true;
      record({ type: 'fit' });
    }
  }, [fit, rows.length]);

  const add = () => current && setRows((r) => [...r, current].slice(-MAX_ROWS));

  return (
    <section className="data" aria-labelledby="data-title">
      <div className="section-head">
        <h2 id="data-title">{t('data.title')}</h2>
        <button className="primary" onClick={add} disabled={!current}>
          {t('data.record')}
        </button>
      </div>
      <p className="caption">{current ? t('data.ready') : t('data.waiting')}</p>

      {rows.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  {columns.map((c) => (
                    <th key={c.key} scope="col">
                      {c.label}
                      {c.unit && <small> ({c.unit})</small>}
                    </th>
                  ))}
                  <th scope="col">
                    <span className="visually-hidden">{t('data.remove')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    <td>{formatNumber(i + 1, 0)}</td>
                    {columns.map((c) => (
                      <td key={c.key}>{formatNumber(row[c.key]!, c.digits)}</td>
                    ))}
                    <td>
                      <button
                        className="quiet"
                        aria-label={t('data.removeRow', { n: formatNumber(i + 1, 0) })}
                        onClick={() => setRows((r) => r.filter((_, j) => j !== i))}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="actions">
            <button
              onClick={() =>
                downloadCsv(`projectz-${experiment.id}.csv`, toCsv(columns, rows))
              }
            >
              {t('data.csv')}
            </button>
            <button className="quiet" onClick={() => setRows([])}>
              {t('data.clear')}
            </button>
          </div>
        </>
      )}

      {fits.length > 0 && (
        <div className="fit">
          <h3>{t('data.fitTitle')}</h3>
          {fits.length > 1 && (
            <div className="segmented" role="group" aria-label={t('data.fitTitle')}>
              {fits.map((f) => (
                <button key={f.id} aria-pressed={f.id === fitId} onClick={() => setFitId(f.id)}>
                  {t(f.label)}
                </button>
              ))}
            </div>
          )}
          {fits.length === 1 && <p>{t(spec!.label)}</p>}
          {spec?.note && <p className="note">{t(spec.note)}</p>}
          {fit ? (
            <FitResult spec={spec!} fit={fit} rows={rows} experiment={experiment.id} axes={axes!} />
          ) : (
            <p className="caption">{t('data.needTwo')}</p>
          )}
        </div>
      )}
    </section>
  );
}

interface FitResultProps {
  spec: FitSpec;
  fit: LineFit;
  rows: Row[];
  experiment: string;
  axes: { x: string; y: string };
}

function FitResult({ spec, fit, rows, experiment, axes }: FitResultProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const value = spec.result?.from(fit.slope, fit.intercept, rows) ?? null;

  useEffect(() => {
    const element = canvas.current!;
    const paint = () => drawFit(element, fit, axes);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit, axes.x, axes.y]);

  return (
    <>
      <canvas ref={canvas} className="fit-plot" role="img" aria-label={t('data.plotLabel')} />
      <dl className="fit-numbers">
        <div>
          <dt>{t('data.slope')}</dt>
          <dd>{formatNumber(fit.slope, 4)}</dd>
        </div>
        <div>
          <dt>{t('data.intercept')}</dt>
          <dd>{formatNumber(fit.intercept, 4)}</dd>
        </div>
        <div>
          <dt>R²</dt>
          <dd>{formatNumber(fit.r2, 4)}</dd>
        </div>
        {spec.result && (
          <div className="emphasis">
            <dt>{t(spec.result.label)}</dt>
            <dd>
              {value === null ? '—' : `${formatNumber(value, spec.result.digits)} ${spec.result.unit}`}
            </dd>
          </div>
        )}
      </dl>
      <button onClick={() => downloadPng(`projectz-${experiment}-${spec.id}.png`, canvas.current!)}>
        {t('data.png')}
      </button>
    </>
  );
}

/** A scatter plot of the recorded runs with the fitted line through them. */
function drawFit(canvas: HTMLCanvasElement, fit: LineFit, axes: { x: string; y: string }) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const pad = { left: 56, right: 16, top: 14, bottom: 34 };
  const xs = fit.points.map((p) => p.x);
  const ys = fit.points.map((p) => p.y);
  const span = (values: number[]) => {
    const lo = Math.min(0, ...values);
    const hi = Math.max(...values);
    return { lo, hi: hi > lo ? hi * 1.08 : lo + 1 };
  };
  const X = span(xs);
  const Y = span(ys);
  const px = (x: number) => pad.left + ((x - X.lo) / (X.hi - X.lo)) * (width - pad.left - pad.right);
  const py = (y: number) => height - pad.bottom - ((y - Y.lo) / (Y.hi - Y.lo)) * (height - pad.top - pad.bottom);

  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = colors.muted;
  ctx.font = `500 11px ${fonts.mono}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(localDigits(Number(Y.hi.toPrecision(3)).toString()), pad.left - 6, pad.top + 4);
  ctx.fillText(localDigits('0'), pad.left - 6, py(0));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(localDigits(Number(X.hi.toPrecision(3)).toString()), width - pad.right - 10, height - pad.bottom + 6);
  ctx.font = `400 12px ${fonts.sans}`;
  ctx.fillText(axes.x, (pad.left + width - pad.right) / 2, height - pad.bottom + 16);
  ctx.save();
  ctx.translate(14, (pad.top + height - pad.bottom) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(axes.y, 0, -6);
  ctx.restore();

  // The fitted line across the whole plot.
  ctx.strokeStyle = colors.velocity;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px(X.lo), py(fit.slope * X.lo + fit.intercept));
  ctx.lineTo(px(X.hi), py(fit.slope * X.hi + fit.intercept));
  ctx.stroke();

  ctx.fillStyle = colors.brass;
  for (const p of fit.points) {
    ctx.beginPath();
    ctx.arc(px(p.x), py(p.y), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
