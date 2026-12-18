import { appHadith } from '../../src/lib/model/appHadith';
import { type Outputs, writeBuild } from '../build/manifest';

export const appHadithOutputs = (): Outputs => ({ 'shared/data/hadith/units.json': `${JSON.stringify(appHadith())}\n` });

if (process.argv[1]?.endsWith('buildAppHadith.ts')) void writeBuild('model:app-hadith', ['data/hadith/sahih', 'src/lib/model/fixtures/jibril/data'], appHadithOutputs);
