import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GALAXY_SKSL } from './galaxyShader';
import { galaxyUniforms } from './galaxyLook';

const require = createRequire(import.meta.url);
const kitFile = require.resolve('canvaskit-wasm/bin/canvaskit.js');
type Effect = { getUniformCount: () => number; getUniformName: (i: number) => string; makeShader: (values: number[]) => unknown };
type Kit = {
  RuntimeEffect: { Make: (source: string, onError: (error: string) => void) => Effect | null };
  MakeSurface: (w: number, h: number) => { getCanvas: () => { drawPaint: (paint: unknown) => void; readPixels: (x: number, y: number, info: unknown) => Uint8Array };
    imageInfo: () => unknown; flush: () => void } | null;
  Paint: new () => { setShader: (shader: unknown) => void };
};
const CanvasKitInit = require(kitFile) as (options: { locateFile: (file: string) => string }) => Promise<Kit>;
const kitReady = CanvasKitInit({ locateFile: file => path.join(path.dirname(kitFile), file) });

describe('the galaxy shader', () => {
  it('takes its uniforms in the order galaxyUniforms gives them, so the share picture draws the same galaxy', async () => {
    const kit = await kitReady;
    const errors: string[] = [];
    const effect = kit.RuntimeEffect.Make(GALAXY_SKSL, error => errors.push(error));
    expect(errors).toEqual([]);
    const names = Array.from({ length: effect!.getUniformCount() }, (_, i) => effect!.getUniformName(i));
    expect(names).toEqual(Object.keys(galaxyUniforms(1, 1, 0, 1)));
  });

  it('draws ink dots on a clear page: the still frame is never blank and never a filled block', async () => {
    const kit = await kitReady;
    const effect = kit.RuntimeEffect.Make(GALAXY_SKSL, () => {})!;
    const [w, h] = [184, 110];
    const surface = kit.MakeSurface(w, h)!;
    const paint = new kit.Paint();
    paint.setShader(effect.makeShader(Object.values(galaxyUniforms(w, h, 0, 1)).flat()));
    surface.getCanvas().drawPaint(paint);
    surface.flush();
    const pixels = surface.getCanvas().readPixels(0, 0, surface.imageInfo());
    let inked = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) inked++;
    expect(inked).toBeGreaterThan(0);
    expect(inked).toBeLessThan((w * h) / 2);
  });
});
