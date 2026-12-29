import { describe, expect, it } from 'vitest';
import { PRIVACY } from '../../shared/privacy';
import { privacyPage } from '../src/privacyPage';

describe('the public privacy page', () => {
  it('says in Arabic and in English everything the app’s own privacy page says', () => {
    const page = privacyPage();
    const texts = PRIVACY.flatMap(({ title, body, points = [], link }) => [title, body, ...points, ...(link ? [link.label] : [])]);
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) {
      expect(page).toContain(text.ar);
      expect(page).toContain(text.en);
    }
  });
});
