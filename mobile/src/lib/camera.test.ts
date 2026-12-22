import { describe, expect, it } from 'vitest';
import { clampCamera, coverCamera, coverScale, fitCamera, pickDirection, pinchCamera, settleCamera, zoomAt } from './camera';

const view = { width: 400, height: 600 };
const wide = { width: 1600, height: 600 };

describe('tree camera', () => {
  it('opens a wide tree scaled to the card width and centred', () => {
    const camera = fitCamera(wide, view);
    expect(camera.s).toBe(0.25);
    expect(camera.x).toBe(0);
    expect(camera.y).toBe((600 - 150) / 2);
  });

  it('keeps the point under the fingers in place while pinching', () => {
    const start = fitCamera(wide, view);
    const [fx, fy] = [300, 200];
    const treePoint = { x: (fx - start.x) / start.s, y: (fy - start.y) / start.s };
    const zoomed = zoomAt(start, 3, fx, fy, start.s);
    expect(zoomed.s).toBeCloseTo(0.75);
    expect(zoomed.x + treePoint.x * zoomed.s).toBeCloseTo(fx);
    expect(zoomed.y + treePoint.y * zoomed.s).toBeCloseTo(fy);
  });

  it('snaps back to the whole tree after zooming out past it', () => {
    const fit = fitCamera(wide, view);
    expect(settleCamera({ s: fit.s * 0.7, x: 90, y: 10 }, wide, view)).toEqual(fit);
  });

  it('stops a zoomed tree at its edges instead of dragging it off the card', () => {
    const camera = clampCamera({ s: 1, x: 200, y: -5000 }, wide, view);
    expect(camera).toEqual({ s: 1, x: 0, y: 0 });
    expect(clampCamera({ s: 1, x: -5000, y: 0 }, wide, view).x).toBe(400 - 1600);
  });
});

describe('a map camera over a picture larger than the screen', () => {
  const picture = { width: 800, height: 1200 };
  const covers = (camera: { s: number; x: number; y: number }) => {
    expect(camera.x).toBeLessThanOrEqual(0);
    expect(camera.y).toBeLessThanOrEqual(0);
    expect(camera.x + picture.width * camera.s).toBeGreaterThanOrEqual(view.width - 1e-9);
    expect(camera.y + picture.height * camera.s).toBeGreaterThanOrEqual(view.height - 1e-9);
  };

  it('never shows past the picture edge, however far a drag or a pinch goes (owner, 2026-12-21: black spots while moving)', () => {
    for (const s of [0.05, 0.3, 0.5, 1, 2, 7.9]) {
      for (const x of [-9000, -500, 0, 300, 9000]) {
        for (const y of [-9000, -700, 0, 400, 9000]) covers(coverCamera({ s, x, y }, picture, view, 8));
      }
    }
  });

  it('stops a pinch out where the picture just fills the screen, and leaves a camera already inside alone', () => {
    const start = { s: 1, x: -200, y: -300 };
    const held = coverCamera({ s: 0.1, x: 0, y: 0 }, picture, view, 8);
    expect(held.s).toBe(coverScale(picture, view));
    covers(held);
    expect(coverCamera(start, picture, view, 8)).toEqual(start);
  });

  it('keeps the place under the fingers through a pinch, and does not jump when one finger lifts first (owner, 2026-12-22: the zoom shifts to the top right)', () => {
    const start = { s: 1, x: -200, y: -300 };
    const middle = { x: 230, y: 350 };
    const place = { x: middle.x - start.x, y: middle.y - start.y };
    const steps = [1, 1.2, 1.5, 1.9].map(scale => ({ count: 2, scale, ...middle }));
    const pinched = steps.slice(1).reduce((camera, now, i) => pinchCamera(camera, steps[i], now), start);
    expect(pinched.s).toBeCloseTo(1.9);
    expect(pinched.x + place.x * pinched.s).toBeCloseTo(middle.x);
    expect(pinched.y + place.y * pinched.s).toBeCloseTo(middle.y);
    const left = { count: 1, scale: 1.9, x: 310, y: 260 };
    const lifted = pinchCamera(pinched, steps[3], left);
    expect(lifted).toEqual(pinched);
    expect(pinchCamera(lifted, left, { ...left, x: 315 })).toEqual({ ...lifted, x: lifted.x + 5 });
  });

  it('never zooms past the most it is given', () => {
    expect(coverCamera({ s: 20, x: 0, y: 0 }, picture, view, 5).s).toBe(5);
  });
});

describe('tree direction', () => {
  it('draws a tall narrow tree top down only when that shows it clearly bigger', () => {
    const phone = { width: 390, height: 600 };
    expect(pickDirection({ width: 1600, height: 300 }, { width: 500, height: 700 }, phone)).toBe('down');
    expect(pickDirection({ width: 400, height: 300 }, { width: 380, height: 320 }, phone)).toBe('side');
  });
});
