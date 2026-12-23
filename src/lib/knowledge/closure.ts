import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { stable } from '../model/review';
import type { Evidence } from './evidence';

const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const renderer = digest(stable(['span.ts','render.ts'].map(file =>
  readFileSync(join(__dirname,'../model',file),'utf8'))));

export function revision(evidence: Evidence, rendering = renderer) {
  const payload = JSON.parse(JSON.stringify(evidence));
  return digest(stable({ rendering, payload }));
}
