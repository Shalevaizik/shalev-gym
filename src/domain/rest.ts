// The rest timer between sets (1.4.0, design v2). It counts down from the rest the trainer wants
// (2:00 unless they changed it for this exercise) and, once that has passed, counts up so they can
// see how long they really rested. It never stops them: resting longer is often on purpose.

export const DEFAULT_REST_S = 120;
export const REST_STEP_S = 15;
export const MIN_REST_S = 15;
export const MAX_REST_S = 600;

export type RestState =
  // Still resting: seconds left, and how much of the rest is left (1 → 0) for the ring.
  | { phase: 'resting'; leftS: number; fraction: number }
  // The rest is over: seconds past it, and the whole time rested.
  | { phase: 'ready'; overS: number; restedS: number };

export function restState(elapsedMs: number, targetS: number): RestState {
  const elapsedS = Math.max(0, Math.floor(elapsedMs / 1000));
  if (elapsedS < targetS) {
    const leftS = targetS - elapsedS;
    return { phase: 'resting', leftS, fraction: leftS / targetS };
  }
  return { phase: 'ready', overS: elapsedS - targetS, restedS: elapsedS };
}

// −15 s / +15 s, kept between 15 s and 10 minutes.
export function adjustRest(targetS: number, deltaS: number): number {
  return Math.min(MAX_REST_S, Math.max(MIN_REST_S, targetS + deltaS));
}

// "1:24", "12:05".
export function formatRest(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
