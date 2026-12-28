import type { GestureResponderEvent } from 'react-native';

/** Position of a view in the window. Plain numbers, so it fits in navigation params. */
export interface Origin {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Measures the pressed view, so the photo viewer can grow out of it. */
export function measurePressed(event: GestureResponderEvent, done: (origin?: Origin) => void): void {
  const view = event.currentTarget;
  if (typeof view === 'number') {
    done(undefined); // old view handles cannot be measured: open without the animation
    return;
  }
  view.measureInWindow((x: number, y: number, width: number, height: number) => done({ x, y, width, height }));
}
