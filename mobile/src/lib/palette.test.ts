import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { CARD_TINTS } from '@shared/cardTint';
import { MARK_MODES } from '@shared/quran/wordMatch';
import { colourDistance, contrastRatio, over, parseHex } from './contrast';
import { BAND_TEXT, paletteOf, RAHMAN_PAPER, ROLE, TEXT_TOKENS, WORD_TONES, type Palette, type TokenRole } from './palette';

const WCAG_1_4_3_TEXT_MINIMUM = 4.5;

const REJECTED_AS_TOO_CLOSE_TO_INK = { tone: '#dcc5a0', ink: '#edeae2', judged: 'owner, 2026-11-30, «كلماتها» sketch in dark mode' };

type Tone = { name: string; colour: string };
type Named = { name: string; label: string; palette: Palette };

const PALETTES: Named[] = [
  ...(['light', 'dark'] as const).flatMap(scheme => CARD_TINTS[scheme].flatMap(tint => MARK_MODES.map(mode => ({
    name: `${scheme}, ${tint.key} cards, ${mode} marks`, label: scheme, palette: paletteOf(scheme, tint.key, mode),
  })))),
  { name: 'Rahman scene', label: 'Rahman scene', palette: RAHMAN_PAPER },
];

const tokensWith = (role: TokenRole) => (Object.keys(ROLE) as (keyof Palette)[]).filter(token => ROLE[token] === role);

function tonesOf(palette: Palette, token: keyof Palette): Tone[] {
  const value: unknown = palette[token];
  if (typeof value === 'string') return [{ name: token, colour: value }];
  return Object.entries(value as Record<string, string | undefined>)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .map(([key, colour]) => ({ name: `${token}.${key}`, colour }));
}

function surfacesOf(palette: Palette): Tone[] {
  return tokensWith('surface').flatMap(token => tonesOf(palette, token))
    .map(tone => ({ name: tone.name, colour: over(tone.colour, palette.paper) }));
}

function pairsOf({ palette }: Named) {
  const surfaces = surfacesOf(palette);
  const text = tokensWith('text').flatMap(token => tonesOf(palette, token));
  const onSurfaces = surfaces.flatMap(back => text.map(front => ({ front, back })));
  const opaque = surfaces.filter(surface => surface.name !== 'glass');
  const onBands = (Object.keys(BAND_TEXT) as (keyof typeof BAND_TEXT)[]).flatMap(band => {
    const tint = palette.bands[band];
    const backs = parseHex(tint).a === 1 ? [{ name: `bands.${band}`, colour: tint }]
      : opaque.map(surface => ({ name: `bands.${band} on ${surface.name}`, colour: over(tint, surface.colour) }));
    return backs.flatMap(back => BAND_TEXT[band].flatMap(token => tonesOf(palette, token)).map(front => ({ front, back })));
  });
  const onTones = tokensWith('onTone').flatMap(token => tonesOf(palette, token))
    .flatMap(front => text.map(back => ({ front, back })));
  const onFills = tokensWith('onFill').flatMap(token => tonesOf(palette, token))
    .flatMap(front => tokensWith('fill').flatMap(token => tonesOf(palette, token)).map(back => ({ front, back })));
  return [...onSurfaces, ...onBands, ...onTones, ...onFills];
}

const failing = (named: Named) => pairsOf(named)
  .filter(({ front, back }) => contrastRatio(front.colour, back.colour) < WCAG_1_4_3_TEXT_MINIMUM)
  .map(({ front, back }) => `${named.label}: ${front.name} ${front.colour} on ${back.name} ${back.colour} (${contrastRatio(front.colour, back.colour).toFixed(2)})`);

const KNOWN_BELOW_MINIMUM = [
  'Rahman scene: accent #a8432d on bands.forgot #f3cbcb (4.05)',
  'Rahman scene: accent #a8432d on bands.mark #f6dc9a (4.46)',
  'Rahman scene: accent #a8432d on bands.playing #f6dc9a (4.46)',
  'Rahman scene: accent #a8432d on bands.word #e6b13e (3.06)',
  'Rahman scene: accent #a8432d on paperDeep #eadcc2 (4.43)',
  'Rahman scene: amber #806239 on bands.forgot #f3cbcb (3.82)',
  'Rahman scene: amber #806239 on bands.mark #f6dc9a (4.20)',
  'Rahman scene: amber #806239 on bands.playing #f6dc9a (4.20)',
  'Rahman scene: amber #806239 on bands.word #e6b13e (2.88)',
  'Rahman scene: amber #806239 on paperDeep #eadcc2 (4.17)',
  'Rahman scene: green #506449 on bands.forgot #f3cbcb (4.36)',
  'Rahman scene: green #506449 on bands.word #e6b13e (3.29)',
  'Rahman scene: marks.written #806239 on paperDeep #eadcc2 (4.17)',
  'Rahman scene: muted #7a6e5c on bands.forgot #f3cbcb (3.37)',
  'Rahman scene: muted #7a6e5c on bands.mark #f6dc9a (3.71)',
  'Rahman scene: muted #7a6e5c on bands.playing #f6dc9a (3.71)',
  'Rahman scene: muted #7a6e5c on bands.word #e6b13e (2.55)',
  'Rahman scene: muted #7a6e5c on card #f3ead8 (4.17)',
  'Rahman scene: muted #7a6e5c on glass #f7f3e9 (4.50)',
  'Rahman scene: muted #7a6e5c on paper #f3ead8 (4.17)',
  'Rahman scene: muted #7a6e5c on paperDeep #eadcc2 (3.68)',
  'Rahman scene: phases.1 #8a6420 on card #f3ead8 (4.48)',
  'Rahman scene: phases.1 #8a6420 on paper #f3ead8 (4.48)',
  'Rahman scene: phases.1 #8a6420 on paperDeep #eadcc2 (3.95)',
  'Rahman scene: slots.1 #617047 on card #f3ead8 (4.49)',
  'Rahman scene: slots.1 #617047 on paper #f3ead8 (4.49)',
  'Rahman scene: slots.1 #617047 on paperDeep #eadcc2 (3.96)',
  'Rahman scene: slots.3 #806239 on paperDeep #eadcc2 (4.17)',
  'dark: accent #d9a6b0 on bands.mark #6a4e14 (3.70)',
  'dark: accent #d9a6b0 on bands.playing #6a4e14 (3.70)',
  'dark: accent #d9a6b0 on bands.word #94701c (2.18)',
  'dark: amber #dcc5a0 on bands.word #94701c (2.73)',
  'dark: green #b1c59f on bands.mark #6a4e14 (4.19)',
  'dark: green #b1c59f on bands.playing #6a4e14 (4.19)',
  'dark: green #b1c59f on bands.word #94701c (2.47)',
  'dark: ink #edeae2 on bands.word #94701c (3.80)',
  'dark: muted #c0b7a8 on bands.mark #6a4e14 (3.90)',
  'dark: muted #c0b7a8 on bands.playing #6a4e14 (3.90)',
  'dark: muted #c0b7a8 on bands.word #94701c (2.30)',
  'light: accent #783d49 on bands.word #e6b13e (4.18)',
  'light: amber #806239 on bands.forgot #f3cbcb (3.82)',
  'light: amber #806239 on bands.mark #f6dc9a (4.20)',
  'light: amber #806239 on bands.playing #f6dc9a (4.20)',
  'light: amber #806239 on bands.word #e6b13e (2.88)',
  'light: green #506449 on bands.forgot #f3cbcb (4.36)',
  'light: green #506449 on bands.word #e6b13e (3.29)',
  'light: muted #62645e on bands.forgot #f3cbcb (4.06)',
  'light: muted #62645e on bands.mark #f6dc9a (4.46)',
  'light: muted #62645e on bands.playing #f6dc9a (4.46)',
  'light: muted #62645e on bands.word #e6b13e (3.06)',
  'light: phases.1 #8a6420 on paperDeep #eee8da (4.38)',
  'light: slots.1 #617047 on paperDeep #eee8da (4.39)',
];

describe('text colours against what they sit on (WCAG 1.4.3)', () => {
  it('checks every palette the settings can build, and the Rahman scene', () => {
    expect(PALETTES).toHaveLength(['light', 'dark'].reduce((sum, scheme) => sum + CARD_TINTS[scheme as 'light' | 'dark'].length * MARK_MODES.length, 1));
  });

  it(`keeps every text colour at ${WCAG_1_4_3_TEXT_MINIMUM}:1 or more, except the frozen list, which may only shrink`, () => {
    const found = [...new Set(PALETTES.flatMap(failing))].sort();
    expect(found).toEqual([...KNOWN_BELOW_MINIMUM].sort());
  });
});

describe('word colours against the ink around them', () => {
  const floor = colourDistance(REJECTED_AS_TOO_CLOSE_TO_INK.tone, REJECTED_AS_TOO_CLOSE_TO_INK.ink);
  const KNOWN_TOO_CLOSE = [
    'dark: amber #dcc5a0 vs ink #edeae2 (13.8)',
    'dark: marks.written #dcc5a0 vs ink #edeae2 (13.8)',
    'dark: slots.3 #dcc5a0 vs ink #edeae2 (13.8)',
  ];

  it('keeps every word colour farther from the ink than the tone the owner rejected, except the frozen list', () => {
    const found = [...new Set(PALETTES.flatMap(({ label, palette }) => WORD_TONES.flatMap(token => tonesOf(palette, token))
      .filter(tone => colourDistance(tone.colour, palette.ink) <= floor)
      .map(tone => `${label}: ${tone.name} ${tone.colour} vs ink ${palette.ink} (${colourDistance(tone.colour, palette.ink).toFixed(1)})`)))].sort();
    expect(found).toEqual([...KNOWN_TOO_CLOSE].sort());
  });
});

describe('the lint rule and the palette agree on which colours are text', () => {
  it('lets a style colour use exactly the text tokens', () => {
    const config: { rules?: Record<string, unknown> }[] = createRequire(import.meta.url)('../../eslint.config.js');
    const options = config.map(block => block.rules?.['quality/palette-colours']).find(Boolean) as [string, { text: string[] }];
    expect([...options[1].text].sort()).toEqual([...TEXT_TOKENS].sort());
  });
});
