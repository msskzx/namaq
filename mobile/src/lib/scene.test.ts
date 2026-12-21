import { describe, expect, it } from 'vitest';
import { WORDMARK, SLOGAN } from '@shared/brand';
import { logoUrl } from './logo';
import { FRAME, geometry, readRecorderMessage, recorderPage } from './scene';

const box = (x: number, y: number, w = 100, h = 40) => ({ id: '', size: 18, words: [], x, y, w, h });

describe('the video frame', () => {
  const { placeTree, edgePath } = geometry();

  it('fits a tree of any shape inside the frame, centred', () => {
    for (const scene of [{ width: 2000, height: 300 }, { width: 300, height: 3000 }, { width: 50, height: 50 }]) {
      const { scale, x, y } = placeTree(scene);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + scene.width * scale).toBeLessThanOrEqual(FRAME.width);
      expect(y + scene.height * scale).toBeLessThanOrEqual(FRAME.height);
      expect(Math.abs(FRAME.width - (2 * x + scene.width * scale))).toBeLessThan(1);
    }
  });

  it('draws a connector from the parent to the child, side or top down', () => {
    const parent = box(400, 100), child = box(100, 300);
    const side = edgePath(parent, child, false, false);
    expect(side[0]).toEqual([parent.x, parent.y + parent.h / 2]);
    expect(side.at(-1)).toEqual([child.x + child.w, child.y + child.h / 2]);
    const down = edgePath(box(100, 0), box(300, 200), true, false);
    expect(down[0]).toEqual([150, 40]);
    expect(down.at(-1)).toEqual([350, 200]);
  });
});

describe('the recorder page', () => {
  const look = { paper: '#f4ecdb', ink: '#2e2219', muted: '#6b5a4a', rule: '#ccc', accent: '#9c3b22', path: '#5e4689', green: '#4b644a', deep: '#eee', card: '#fff', lit: '#ddd', font: 'serif', ui: 'serif', logo: logoUrl('#2e2219') };
  const page = (ask: boolean) => recorderPage({ scene: { width: 100, height: 100, down: false, boxes: [], edges: [] }, beats: [], look, speed: 1, ask, timer: 3, types: [], ayat: [] });

  it("ends on the shared end frame: the emblem, the app's name and its slogan", () => {
    const html = page(false);
    expect(html).toContain('function outro(');
    expect(html).toContain(WORDMARK);
    expect(html).toContain(SLOGAN);
  });

  it('carries the emblem, and can be paused', () => {
    const html = page(false);
    expect(html).toContain(look.logo.replace(/</g, '\\u003c'));
    expect(html).toContain("data.type === 'pause'");
    expect(html).not.toContain('${');
  });

  it('draws the nib mark as an SVG in the ink colour', () => {
    const svg = decodeURIComponent(look.logo.split(',')[1]);
    expect(svg).toMatch(/^<svg [^>]*viewBox=/);
    expect(svg).toContain('fill="#2e2219" mask=');
  });
});

describe('what the recorder says back', () => {
  it('takes only a finished video of a video type, or a failure with its reason', () => {
    expect(readRecorderMessage(JSON.stringify({ type: 'video', mime: 'video/mp4', data: 'AAAA' }))).toEqual({ type: 'video', mime: 'video/mp4', data: 'AAAA' });
    expect(readRecorderMessage(JSON.stringify({ type: 'error', message: 'unsupported' }))).toEqual({ type: 'error', reason: 'unsupported' });
    expect(readRecorderMessage(JSON.stringify({ type: 'video', mime: 'text/html', data: 'AAAA' }))).toBeNull();
    expect(readRecorderMessage(JSON.stringify({ type: 'video', mime: 'video/webm' }))).toBeNull();
    expect(readRecorderMessage(JSON.stringify({ type: 'long' }))).toEqual({ type: 'long' });
    expect(readRecorderMessage('{not json')).toBeNull();
    expect(readRecorderMessage('null')).toBeNull();
    expect(readRecorderMessage(JSON.stringify({ type: 'video', mime: 'video/mp4', data: '' }))).toEqual({ type: 'error', reason: 'the recording is empty' });
  });

  it('reads how far the recording has got, in seconds of the video, never past its end', () => {
    expect(readRecorderMessage(JSON.stringify({ type: 'progress', at: 9, total: 15 }))).toEqual({ type: 'progress', at: 9, total: 15 });
    expect(readRecorderMessage(JSON.stringify({ type: 'progress', at: 16, total: 15 }))).toEqual({ type: 'progress', at: 15, total: 15 });
    expect(readRecorderMessage(JSON.stringify({ type: 'progress', at: 1, total: 0 }))).toBeNull();
    expect(readRecorderMessage(JSON.stringify({ type: 'progress', card: 1, total: 2 }))).toBeNull();
  });
});
