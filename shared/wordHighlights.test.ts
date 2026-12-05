import { beforeEach, describe, expect, it } from 'vitest';
import { setKeyStorage } from './storage';
import { isHighlighted, readWordHighlights, toggleWordHighlights } from './wordHighlights';

describe('word highlights', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    setKeyStorage({ getItem: key => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) });
  });

  it('lights the picked words and keeps them', () => {
    expect(toggleWordHighlights(['2:253:12', '2:253:13'])).toBe(true);
    expect([...readWordHighlights()].sort()).toEqual(['2:253:12', '2:253:13']);
  });

  it('clears a pick that is all lit, and fills a pick that is partly lit', () => {
    toggleWordHighlights(['2:253:12']);
    expect(toggleWordHighlights(['2:253:12', '2:253:13'])).toBe(true);
    expect(isHighlighted(['2:253:12', '2:253:13'], readWordHighlights())).toBe(true);
    expect(toggleWordHighlights(['2:253:12', '2:253:13'])).toBe(false);
    expect(readWordHighlights().size).toBe(0);
  });

  it('drops malformed entries', () => {
    setKeyStorage({ getItem: () => JSON.stringify(['2:253', 'x', 7, '2:253:0']), setItem: () => {} });
    expect([...readWordHighlights()]).toEqual(['2:253:0']);
  });
});
