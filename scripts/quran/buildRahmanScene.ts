import { type Outputs, writeBuild } from '../build/manifest';
import { OUT, buildRahmanHadith } from './rahmanScene';

export const rahmanSceneOutputs = (): Outputs => ({ [OUT]: `${JSON.stringify(buildRahmanHadith(), null, 1)}\n` });

if (process.argv[1]?.endsWith('buildRahmanScene.ts')) void writeBuild('quran:rahman-scene', ['data/hadith/sahih', 'shared/data/quran/mutashabih.json'], rahmanSceneOutputs);
