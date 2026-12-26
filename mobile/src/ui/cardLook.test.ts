import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { light } from '../lib/palette';
import { cardLook } from './cardLook';

vi.mock('../lib/theme', () => ({ CARD: { borderRadius: 14 }, PAGE_GUTTER: 16 }));

const plain = { nested: false, bleed: false, atTop: false, pad: 14, spine: false, picked: false, dashed: false, faded: false, clip: false };

describe('a faded card', () => {
  it('says faded with a dashed edge on deep paper, and never with opacity over its words', () => {
    const look = cardLook(light, { ...plain, faded: true });
    expect(look.borderStyle).toBe('dashed');
    expect(look.backgroundColor).toBe(light.paperDeep);
    expect(look.opacity).toBeUndefined();
    const card = readFileSync(join(__dirname, 'Card.tsx'), 'utf8');
    expect(card).not.toMatch(/faded \? 0\./);
  });

  it('stays transparent where an outline or nested card is transparent, still dashed', () => {
    expect(cardLook(light, { ...plain, faded: true, outline: light.rule }).backgroundColor).toBe('transparent');
    const nested = cardLook(light, { ...plain, faded: true, nested: true });
    expect(nested.backgroundColor).toBe('transparent');
    expect(nested.borderStyle).toBe('dashed');
  });

  it('takes deep paper and a dashed edge when it bleeds to the page edges too', () => {
    const bleed = cardLook(light, { ...plain, faded: true, bleed: true });
    expect(bleed.backgroundColor).toBe(light.paperDeep);
    expect(bleed.borderStyle).toBe('dashed');
  });

  it('leaves an unfaded card on the card surface with a solid edge', () => {
    const look = cardLook(light, plain);
    expect(look.backgroundColor).toBe(light.card);
    expect(look.borderStyle).toBeUndefined();
  });
});

describe('a card in a shared picture (owner 2026-12-26)', () => {
  it('has no border, and keeps its colour and every outline that says something', () => {
    const look = cardLook(light, { ...plain, shared: true });
    expect(look.borderWidth).toBe(0);
    expect(look.backgroundColor).toBe(light.card);
    const bleed = cardLook(light, { ...plain, bleed: true, shared: true });
    expect([bleed.borderTopWidth, bleed.borderBottomWidth]).toEqual([0, 0]);
    expect(cardLook(light, { ...plain, picked: true, shared: true })).toEqual(cardLook(light, { ...plain, picked: true }));
  });
});

describe('a card on a page with the colour of its picture (owner 2026-12-25)', () => {
  it('loses its frame, and keeps every outline that says something', () => {
    expect(cardLook(light, { ...plain, open: true })).not.toHaveProperty('borderWidth');
    for (const said of [{ picked: true }, { outline: light.green }, { dashed: true }, { faded: true }, { spine: true }]) {
      expect(cardLook(light, { ...plain, ...said, open: true })).toEqual(cardLook(light, { ...plain, ...said }));
    }
  });
});
