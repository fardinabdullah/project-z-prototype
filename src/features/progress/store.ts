import { useSyncExternalStore } from 'react';
import { apply, localDay, parse, type Progress, type ProgressEvent } from './progress';

const KEY = 'projectz.progress';

export interface Toast {
  id: number;
  xp: number;
  badges: string[];
}

let progress: Progress = typeof window === 'undefined' ? parse(null) : load();
let toasts: Toast[] = [];
let nextToast = 1;
const listeners = new Set<() => void>();

function load(): Progress {
  try {
    return parse(localStorage.getItem(KEY));
  } catch {
    return parse(null);
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

/** Count something the student did, save it, and show what they earned. */
export function record(event: ProgressEvent): void {
  const result = apply(progress, event, localDay());
  progress = result.progress;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage full or blocked: progress lasts for this visit only.
  }
  if (result.gained > 0 || result.newBadges.length > 0) {
    const toast = { id: nextToast++, xp: result.gained, badges: result.newBadges };
    toasts = [...toasts, toast];
    setTimeout(() => dismissToast(toast.id), 5000);
  }
  notify();
}

export function dismissToast(id: number): void {
  toasts = toasts.filter((t) => t.id !== id);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab may earn XP too.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      progress = parse(e.newValue);
      notify();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => progress);
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(subscribe, () => toasts);
}
