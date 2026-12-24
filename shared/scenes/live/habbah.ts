import { ease, HEIGHT, type Frame } from './pen';
import { overPages } from './shots';

export const STEMS = [[0, 590], [-150, 545], [150, 555], [-270, 455], [270, 465], [-335, 320], [335, 330]] as const;
export const ROOT = [540, 1590] as const;
export const ROWS = [['r0', 1440, 46, 70, 11], ['r1', 1530, 32, 120, 23], ['r2', 1680, 22, 200, 37], ['r3', 1900, 14, 310, 51], ['r4', 2210, 9, 470, 67]] as const;

const seed: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  const down = ease((grown - 1) / 5.5);
  pen.layer('sky');
  pen.layer('soil');
  pen.layer('grain', 1, wind * 60 * (1 - down) + Math.sin(clock * 0.8) * 6 * (1 - down), -90 + down * 330);
  pen.layer('cover', ease((grown - 5.5) / 2.5));
};

const seven: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  for (let i = STEMS.length - 1; i >= 0; i--) {
    const up = ease((grown - 0.4 - i * 0.6) / 3.4);
    if (up <= 0) continue;
    pen.within(ROOT[0], ROOT[1], 0.25 + up * 0.75, up, Math.sin(clock * 0.7 + i) * 0.012 - wind * 0.4, () => pen.layer(`s${i}`));
  }
  pen.layer('soil');
  pen.layer('grain', 1 - 0.55 * ease(grown / 6));
};

const hundred: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.within(540, HEIGHT, 1, 1, Math.sin(clock * 0.6) * 0.012 - wind * 0.3, () => {
    pen.layer('awns');
    for (let i = 9; i >= 0; i--) pen.layer(`g${i}`, ease((grown - 0.5 - i * 0.6) / 1.1));
  });
};

const field: Frame = (pen, { clock, grown, wind }) => {
  'worklet';
  pen.layer('sky');
  pen.layer('sun', 1, 0, 200 * (1 - ease(grown / 7)));
  pen.layer('ground');
  ROWS.forEach(([name, base], i) => {
    const come = ease((grown - i * 0.9) / 2);
    pen.within(540, base + 200, 1, 1, Math.sin(clock * 0.7 + i * 1.1) * 0.016 - wind * 0.35, () => pen.layer(name, come, 0, 40 * (1 - come)));
  });
};

export const frames = { seed, seven, hundred, field };
export const habbahShots = [
  ...overPages(0, seed, ['seed'], [8.5]),
  ...overPages(1, seven, ['seven'], [8]),
  ...overPages(2, hundred, ['hundred'], [7.5]),
  ...overPages(3, field, ['field'], [8]),
];
