import { describe, expect, it } from 'vitest';
import { ABOUT_CONTENTS, ABOUT_INTRO, ABOUT_REFERENCES, NAMAQ_NAME } from './infoPages';

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(texts);
  if (value && typeof value === 'object') return Object.values(value).flatMap(texts);
  return [];
}

describe('the about page text', () => {
  it('carries no review label (owner, 2026-11-17): it says how content is chosen and cited instead', () => {
    const all = texts([ABOUT_INTRO, ABOUT_CONTENTS, ABOUT_REFERENCES, NAMAQ_NAME]);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(text => /لم يُراجع|Not reviewed/.test(text))).toEqual([]);
  });
});
