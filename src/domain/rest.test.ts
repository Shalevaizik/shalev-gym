import { adjustRest, DEFAULT_REST_S, formatRest, restState } from './rest';

describe('restState', () => {
  it('counts down while resting', () => {
    expect(restState(36_000, DEFAULT_REST_S)).toEqual({ phase: 'resting', leftS: 84, fraction: 0.7 });
  });

  it('is ready at the target, then counts up', () => {
    expect(restState(120_000, 120)).toEqual({ phase: 'ready', overS: 0, restedS: 120 });
    expect(restState(155_400, 120)).toEqual({ phase: 'ready', overS: 35, restedS: 155 });
  });

  it('treats a clock that runs a little behind as no rest yet', () => {
    expect(restState(-2_000, 90)).toEqual({ phase: 'resting', leftS: 90, fraction: 1 });
  });
});

describe('adjustRest', () => {
  it('moves in steps and stays between 15 s and 10 minutes', () => {
    expect(adjustRest(120, 15)).toBe(135);
    expect(adjustRest(120, -15)).toBe(105);
    expect(adjustRest(15, -15)).toBe(15);
    expect(adjustRest(600, 15)).toBe(600);
  });
});

describe('formatRest', () => {
  it('shows minutes and seconds', () => {
    expect(formatRest(84)).toBe('1:24');
    expect(formatRest(725)).toBe('12:05');
    expect(formatRest(0)).toBe('0:00');
  });
});
