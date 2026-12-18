import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Simulation } from '../core/simulation';
import type { Params, Point } from '../core/types';
import { t } from '../i18n';
import { useCanvas } from '../ui/hooks';

interface Props {
  sim: Simulation;
  /** During a prediction the setup is fixed, so nothing can be dragged. */
  locked: boolean;
  runLabel: string | null;
}

export function SimCanvas({ sim, locked, runLabel }: Props) {
  const { experiment } = sim;
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const active = useRef<{ id: number; handle: string; from: Point; params: Params } | null>(null);

  const ref = useCanvas(
    sim,
    useCallback((ctx, view) => experiment.draw(ctx, view, sim), [experiment, sim]),
  );

  const locate = (e: { clientX: number; clientY: number }): Point => {
    const box = ref.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const view = () => ({ width: ref.current!.clientWidth, height: ref.current!.clientHeight });
  const handleAt = (point: Point) => (locked ? null : experiment.grab(point, view(), sim));

  // A swipe that starts on something draggable drags it; a swipe anywhere else
  // still scrolls the page. React's touch listeners are passive, so attach directly.
  useEffect(() => {
    const canvas = ref.current!;
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch && e.cancelable && handleAt(locate(touch))) e.preventDefault();
    };
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    return () => canvas.removeEventListener('touchstart', onTouchStart);
  });

  const dragTo = (point: Point) => {
    const { handle, from, params } = active.current!;
    const values = experiment.drag({ handle, from, point, view: view(), params });
    sim.dispatch({ type: 'setParams', values });
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (active.current || e.button !== 0) return;
    const from = locate(e);
    const handle = handleAt(from);
    if (!handle) return;
    active.current = { id: e.pointerId, handle, from, params: sim.params };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setTouched(true);
    sim.dispatch({ type: 'pause' });
    dragTo(from);
    // dragTo does nothing if no value changed, but the run must still reset.
    sim.dispatch({ type: 'restart' });
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const point = locate(e);
    if (e.pointerId === active.current?.id) dragTo(point);
    else if (e.pointerType === 'mouse') {
      e.currentTarget.style.cursor = handleAt(point) ? 'grab' : '';
    }
  };

  const release = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== active.current?.id) return;
    active.current = null;
    setDragging(false);
    sim.dispatch({ type: 'play' });
  };

  return (
    <div className={dragging ? 'stage dragging' : 'stage'}>
      <canvas
        ref={ref}
        role="img"
        aria-label={t(experiment.canvasLabel)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
      />
      {!touched && !locked && (
        <p className={`hint ${experiment.hintPosition ?? ''}`}>{t(experiment.dragHint)}</p>
      )}
      {runLabel && <p className="run-label">{runLabel}</p>}
    </div>
  );
}
