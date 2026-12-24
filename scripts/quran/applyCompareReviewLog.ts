import { buildArtifacts } from '../build/artifacts';
import { applyReviewLog } from '../../src/lib/quran/curation/reviewLog';

const presses = applyReviewLog(() => buildArtifacts('quran:compare-cards',[]));
for (const { page, action } of presses) console.log(`${page} ${action}`);
console.log(`applied ${presses.length} presses`);
