import { expect, it } from 'vitest';
import { HADITH_SCENES } from '@shared/scenes/drawn';
import { num } from '@shared/quran/arabicNumber';
import { SCENE_SOURCE } from './welcome';

it('the welcome names the hadith its scene draws', () => {
  expect(SCENE_SOURCE).toBe(`صحيح البخاري ${num(HADITH_SCENES.find(scene => scene.id === 'castle')!.hadith)}`);
});
