import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { record } from '../../features/progress/store';
import { formatNumber, t } from '../../i18n';
import { Diagram } from './Diagram';
import { StageText, StageVisual, keyLabel } from './Details';
import { MATRIX, STAGES, TOTAL_MS, describeKey, timeline, type KeyInfo } from './keystroke';

/** Seconds each step stays on screen when playing automatically. */
const AUTO_SECONDS = 3.5;
const LAST = STAGES.length - 1;
const STEPS = timeline();

function useMedia(query: string) {
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', listener);
      return () => list.removeEventListener('change', listener);
    },
    () => window.matchMedia(query).matches,
  );
}

function stepTime(ms: number) {
  return ms < 1
    ? t('computer.stepUs', { time: formatNumber(ms * 1000, 0) })
    : t('computer.stepMs', { time: formatNumber(ms, Number.isInteger(ms) ? 0 : 1) });
}

export function Computer() {
  const [keyInfo, setKeyInfo] = useState<KeyInfo>(() => describeKey('a')!);
  const [text, setText] = useState('a');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [real, setReal] = useState<'off' | 'running' | 'done'>('off');
  const [shift, setShift] = useState(false);
  const narrow = useMedia('(max-width: 640px)');
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const figure = useRef<HTMLElement>(null);

  const stage = STAGES[index]!;

  // Following a key all the way to the screen earns a badge, once per visit to this page.
  const finished = useRef(false);
  useEffect(() => {
    if (index === LAST && !finished.current) {
      finished.current = true;
      record({ type: 'walkthrough' });
    }
  }, [index]);

  const send = useCallback((char: string) => {
    const info = describeKey(char);
    if (!info) return false;
    setKeyInfo(info);
    setText((previous) => (previous + char).slice(-40));
    setIndex(0);
    setReal('off');
    setPlaying(true);
    return true;
  }, []);

  // The visitor's own keyboard drives the walkthrough.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select')) return;
      // Space on a focused button should still press that button.
      if (event.key === ' ' && target.closest('button')) return;
      if (send(event.key)) event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send]);

  // Automatic play: one step every few seconds, stopping at the screen.
  useEffect(() => {
    if (!playing) return;
    if (index >= LAST) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setIndex((i) => i + 1), AUTO_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, index]);

  // Real speed: the whole journey in its true 27 ms, which the eye cannot follow.
  useEffect(() => {
    if (real !== 'running') return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= TOTAL_MS) {
        setIndex(LAST);
        setReal('done');
        return;
      }
      setIndex(STEPS.findLastIndex((s) => s.start <= elapsed));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [real]);

  const go = (next: number) => {
    setPlaying(false);
    setReal('off');
    setIndex(Math.max(0, Math.min(LAST, next)));
  };

  const type = (char: string) => {
    send(shift ? char.toUpperCase() : char);
    setShift(false);
    // On a phone the on-screen keys sit below the diagram; bring the diagram back into view.
    if (narrow) figure.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  const screen = index === LAST ? text : text.slice(0, -1);

  return (
    <main className="computer" id="main" tabIndex={-1}>
      <div className="intro">
        <h1>{t('computer.title')}</h1>
        <p>{t('computer.summary')}</p>
      </div>

      <figure className="figure" ref={figure}>
        <Diagram stage={stage} narrow={narrow} screen={screen} travel={1.6} still={still} />
        <figcaption className="key-chip" aria-live="polite">
          <kbd>{keyLabel(keyInfo.char)}</kbd>
          <span>{t('computer.prompt')}</span>
        </figcaption>
      </figure>

      <div className="transport">
        <button onClick={() => go(index - 1)} disabled={index === 0}>
          {t('computer.back')}
        </button>
        <button
          className="primary"
          onClick={() => {
            if (playing) return setPlaying(false);
            setReal('off');
            if (index >= LAST) setIndex(0);
            setPlaying(true);
          }}
        >
          {t(playing ? 'computer.pause' : 'computer.play')}
        </button>
        <button onClick={() => go(index + 1)} disabled={index === LAST}>
          {t('computer.next')}
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setIndex(0);
            setReal('running');
          }}
        >
          {t('computer.real')}
        </button>
      </div>

      <section className="side detail" aria-live="polite">
        <p className="step-count">
          {t('computer.stepOf', { n: formatNumber(index + 1, 0), total: formatNumber(STAGES.length, 0) })}
        </p>
        <h2>{t(`computer.stage.${stage.id}.title`)}</h2>
        <p className="step-time">{stepTime(stage.ms)}</p>
        {real === 'done' && <p className="reply">{t('computer.realDone', { ms: formatNumber(TOTAL_MS, 0) })}</p>}
        <StageText stage={stage.id} keyInfo={keyInfo} />
        <StageVisual stage={stage.id} keyInfo={keyInfo} text={text} />
      </section>

      <div className="keys" role="group" aria-label={t('computer.keyboardLabel')}>
        {MATRIX.slice(0, 4).map((row) => (
          <div key={row}>
            {[...row].map((char) => (
              <button key={char} onClick={() => type(char)}>
                {shift ? char.toUpperCase() : char}
              </button>
            ))}
          </div>
        ))}
        <div>
          <button className="wide" aria-pressed={shift} onClick={() => setShift((s) => !s)}>
            {t('computer.shift')}
          </button>
          <button className="space" onClick={() => type(' ')}>
            {t('computer.space')}
          </button>
        </div>
      </div>

      <section className="time">
        <div className="section-head">
          <h2>{t('computer.timeline')}</h2>
          <span className="muted">{t('computer.total', { ms: formatNumber(TOTAL_MS, 0) })}</span>
        </div>
        <ol className="time-bar" aria-label={t('computer.timelineLabel')}>
          {STEPS.map((step, i) => (
            <li key={step.id} style={{ flexGrow: Math.max(step.ms, TOTAL_MS * 0.03) }}>
              <button
                className={i === index ? 'on' : i < index ? 'past' : undefined}
                aria-current={i === index ? 'step' : undefined}
                aria-label={`${t(`computer.stage.${step.id}.title`)}, ${stepTime(step.ms)}`}
                onClick={() => go(i)}
              >
                {formatNumber(i + 1, 0)}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
