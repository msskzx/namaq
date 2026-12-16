import { describe, expect, it } from 'vitest';
import shipped from './rahmanSizes.json';
import { rahmanFingerprint } from '../../scripts/rahmanFingerprint.mjs';

describe('the Rahman page heights the app ships', () => {
  it('were measured from the scene as it is drawn now (else run `npm run rahman-sizes` in mobile/ )', () => {
    expect(shipped.fingerprint).toBe(rahmanFingerprint());
    expect(Object.keys(shipped.heights).length).toBeGreaterThan(0);
    expect(Object.values(shipped.heights).every(height => height > 0)).toBe(true);
  });
});
