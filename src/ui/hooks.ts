import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type { Simulation } from '../core/simulation';
import type { Viewport } from '../core/types';

/**
 * Re-render on 'change' (the user did something) or on 'tick' (about 10 times a
 * second while running). Canvases use neither: they repaint every frame without
 * involving React, which is what keeps slow phones smooth.
 */
export function useSimulation(sim: Simulation, channel: 'change' | 'tick'): void {
  const subscribe = useCallback(
    (listener: () => void) => sim.subscribe(channel, listener),
    [sim, channel],
  );
  useSyncExternalStore(subscribe, () => sim.versions[channel]);
}

/** Feed real elapsed time to the simulation once per frame. */
export function useAnimationLoop(sim: Simulation): void {
  useEffect(() => {
    let last = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      sim.advance(Math.max(0, now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [sim]);
}

type Paint = (ctx: CanvasRenderingContext2D, view: Viewport) => void;

/**
 * A sharp, auto-sized canvas that repaints only when the simulation state, its
 * size or `paint` itself has changed, so a paused lab uses almost no battery.
 */
export function useCanvas(sim: Simulation, paint: Paint) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const view = { width: 0, height: 0 };
    let dirty = true;
    let painted: unknown = null;
    let active = true;

    const observer = new ResizeObserver(() => {
      view.width = canvas.clientWidth;
      view.height = canvas.clientHeight;
      dirty = true;
    });
    observer.observe(canvas);
    // Text measured before the web font arrives would keep the fallback font.
    void document.fonts.ready.then(() => {
      dirty = true;
    });

    let frame = requestAnimationFrame(function loop() {
      if (!active) return;
      frame = requestAnimationFrame(loop);
      if ((!dirty && painted === sim.state) || view.width === 0) return;
      if (dirty) {
        // More than 2x is invisible on a phone but costs fill rate.
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(view.width * ratio);
        canvas.height = Math.round(view.height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      ctx.clearRect(0, 0, view.width, view.height);
      paint(ctx, view);
      painted = sim.state;
      dirty = false;
    });

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [sim, paint]);

  return ref;
}
