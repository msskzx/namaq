import { describe, expect, it } from 'vitest';
import { DEFAULT_GESTURES, MODE_ACTIONS, liftMark, parseGestures } from './readerGestures';

describe('reader gestures', () => {
  it('falls back to the defaults for missing, damaged or out-of-mode choices', () => {
    expect(parseGestures(null)).toEqual(DEFAULT_GESTURES);
    expect(parseGestures('{')).toEqual(DEFAULT_GESTURES);
    const parsed = parseGestures(JSON.stringify({ read: { tap: 'next-ayah', long: 'save' }, recite: { double: 'back', tap: 'bogus' } }));
    expect(parsed.read).toEqual({ tap: 'tools', double: 'forgot', long: 'save' });
    expect(parsed.recite).toEqual({ tap: 'next-ayah', double: 'back', long: 'actions' });
  });

  it('swipe up on a selection applies the mark the double tap does not', () => {
    expect(liftMark('save')).toBe('forgot');
    expect(liftMark('forgot')).toBe('save');
    for (const action of MODE_ACTIONS.read.filter(action => action !== 'save' && action !== 'forgot')) expect(liftMark(action)).toBe('save');
  });
});
