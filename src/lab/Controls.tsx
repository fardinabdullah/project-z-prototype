import { useState } from 'react';
import type { Simulation } from '../core/simulation';
import type { ParamSpec } from '../core/types';
import { localDigits, t } from '../i18n';
import { useSimulation } from '../ui/hooks';

/** 4x is for long flights, e.g. on the Moon. */
const SPEEDS = [0.25, 1, 4];

export function Transport({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'change');
  return (
    <div className="transport">
      <button
        className="primary"
        onClick={() => sim.dispatch({ type: sim.running ? 'pause' : 'play' })}
      >
        {t(sim.running ? 'controls.pause' : 'controls.play')}
      </button>
      <button onClick={() => sim.dispatch({ type: 'restart' })}>{t('controls.restart')}</button>
      <button onClick={() => sim.dispatch({ type: 'step' })}>{t('controls.step')}</button>
      <div className="segmented" role="group" aria-label={t('controls.speed')}>
        {SPEEDS.map((speed) => (
          <button
            key={speed}
            aria-pressed={sim.speed === speed}
            onClick={() => sim.dispatch({ type: 'setSpeed', value: speed })}
          >
            {localDigits(String(speed))}×
          </button>
        ))}
      </div>
    </div>
  );
}

export function Controls({ sim }: { sim: Simulation }) {
  useSimulation(sim, 'change');
  return (
    <section className="controls" aria-label={t('controls.title')}>
      <div className="section-head">
        <h2>{t('controls.title')}</h2>
        <button className="quiet" onClick={() => sim.dispatch({ type: 'defaults' })}>
          {t('controls.defaults')}
        </button>
      </div>
      {sim.experiment.params.filter((spec) => !spec.hidden).map((spec) => (
        <ParamControl
          key={spec.key}
          spec={spec}
          disabled={sim.locked.has(spec.key)}
          value={sim.params[spec.key]!}
          onChange={(value) => sim.dispatch({ type: 'setParams', values: { [spec.key]: value } })}
        />
      ))}
    </section>
  );
}

interface ParamControlProps {
  spec: ParamSpec;
  disabled: boolean;
  value: number;
  onChange: (value: number) => void;
}

function ParamControl({ spec, value, onChange, disabled }: ParamControlProps) {
  // While typing, keep the raw text: "1." and "" are not numbers yet.
  const [draft, setDraft] = useState<string | null>(null);
  const name = t(spec.label);

  const commit = () => {
    if (draft !== null && draft.trim() !== '') onChange(Number(draft));
    setDraft(null);
  };

  return (
    <fieldset className="param" disabled={disabled}>
      <label htmlFor={`param-${spec.key}`}>{name}</label>
      <span className="param-value">
        <input
          type="number"
          step="any"
          min={spec.min}
          max={spec.max}
          aria-label={spec.unit ? t('controls.exactValue', { name, unit: spec.unit }) : name}
          value={draft ?? value}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        <span className="unit">{spec.unit}</span>
      </span>
      <input
        id={`param-${spec.key}`}
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        aria-valuetext={`${value} ${spec.unit}`.trim()}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {spec.presets && (
        <div className="presets" role="group" aria-label={name}>
          {spec.presets.map((preset) => (
            <button
              key={preset.label}
              aria-pressed={preset.value === value}
              onClick={() => onChange(preset.value)}
            >
              {t(preset.label)}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}
