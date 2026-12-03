import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Simulation } from '../core/simulation';
import type { Point } from '../core/types';
import { t } from '../i18n';
import { useCanvas } from './hooks';

export function SimCanvas({ sim }: { sim: Simulation }) {
  const { experiment } = sim;
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(true);
  const activePointer = useRef<number | null>(null);

  const ref = useCanvas(
    sim,
    useCallback(
      (ctx, view) => experiment.draw(ctx, view, sim.state, sim.params),
      [experiment, sim],
    ),
  );

  const locate = (e: { clientX: number; clientY: number }): Point => {
    const box = ref.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const view = () => ({ width: ref.current!.clientWidth, height: ref.current!.clientHeight });
  const grabbable = (point: Point) => experiment.canGrab(point, view(), sim.state, sim.params);

  // A swipe that starts on the bob drags it; a swipe anywhere else still
  // scrolls the page. React's touch listeners are passive, so attach directly.
  useEffect(() => {
    const canvas = ref.current!;
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch && e.cancelable && grabbable(locate(touch))) e.preventDefault();
    };
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    return () => canvas.removeEventListener('touchstart', onTouchStart);
  });

  const dragTo = (point: Point) => {
    sim.dispatch({ type: 'setParam', ...experiment.drag(point, view(), sim.params) });
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== null || e.button !== 0) return;
    const point = locate(e);
    if (!grabbable(point)) return;
    activePointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setHint(false);
    sim.dispatch({ type: 'pause' });
    dragTo(point);
    // dragTo is a no-op if the angle is unchanged; the bob must still be held.
    sim.dispatch({ type: 'restart' });
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const point = locate(e);
    if (e.pointerId === activePointer.current) dragTo(point);
    else if (e.pointerType === 'mouse') {
      e.currentTarget.style.cursor = grabbable(point) ? 'grab' : '';
    }
  };

  const release = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointer.current) return;
    activePointer.current = null;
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
      {hint && <p className="hint">{t(experiment.dragHint)}</p>}
    </div>
  );
}
