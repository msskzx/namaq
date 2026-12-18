import { type Outputs, writeBuild } from '../build/manifest';
import { OUT, buildUmarTexts } from './umarScene';

export const umarSceneOutputs = (): Outputs => ({ [OUT]: `${JSON.stringify(buildUmarTexts(), null, 1)}\n` });

if (process.argv[1]?.endsWith('buildUmarScene.ts')) void writeBuild('scenes:umar', ['data/hadith/forty.json', 'data/hadith/sahih/bukhari.json', 'data/history/sources/siyar-alam-al-nubala-risalah/v3/79.md', 'data/history/sources/sunan-al-tirmidhi-shakir/v5/648.md'], umarSceneOutputs);
