import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LINKED_FILE, linkedSahih } from './linkedSahih';

describe('the Sahih hadith the app links to ship with it', () => {
  it('holds every linked hadith, word for word as the downloaded book has it', () => {
    expect(JSON.parse(readFileSync(LINKED_FILE, 'utf8')), 'run npm run hadith:linked').toEqual(linkedSahih());
  });
});
