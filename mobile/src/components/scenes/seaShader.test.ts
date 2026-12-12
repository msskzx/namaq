import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DARK_SEA_STEPS } from '@shared/quran/scenes/darkSea';
import { SEA_SKSL } from './seaShader';
import { LOOK, NIGHT_STEP, SEA_COLOURS, SHOT_KEYS, SHOTS, shotAt } from './seaShots';

const require = createRequire(import.meta.url);
const kitFile = require.resolve('canvaskit-wasm/bin/canvaskit.js');
const CanvasKitInit = require(kitFile) as (options: { locateFile: (file: string) => string }) => Promise<{
  RuntimeEffect: { Make: (source: string, onError: (error: string) => void) => { getUniformCount: () => number; getUniformName: (i: number) => string } | null };
}>;

describe('the an-Nur sea shader', () => {
  it('compiles, and takes exactly the size, the clock, the cloud drift, every shot value and every sea colour as uniforms', async () => {
    const kit = await CanvasKitInit({ locateFile: file => path.join(path.dirname(kitFile), file) });
    const errors: string[] = [];
    const effect = kit.RuntimeEffect.Make(SEA_SKSL, error => errors.push(error));
    expect(errors).toEqual([]);
    expect(effect).not.toBeNull();
    const names = Array.from({ length: effect!.getUniformCount() }, (_, i) => effect!.getUniformName(i));
    expect(names.sort()).toEqual(['res', 'time', 'drift', 'detail', ...SHOT_KEYS, ...Object.keys(SEA_COLOURS)].sort());
  });

  it('has a shot for every stop of the scene, the night stop\'s darkening included', () => {
    for (const step of DARK_SEA_STEPS) {
      const look = LOOK[step.layer] + (step.parts ? NIGHT_STEP : 0);
      expect(look, step.name).toBeLessThanOrEqual(SHOTS.length - 1);
      expect(shotAt(look)).toEqual(SHOTS[look]);
    }
  });

});
