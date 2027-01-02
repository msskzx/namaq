import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { DRAWN_SCENES } from '@shared/scenes/drawn';
import { SCENE_VEIL } from '@shared/scenes/veil';
import { CARD_TINTS } from '@shared/cardTint';
import { MARK_MODES } from '@shared/quran/wordMatch';
import { contrastRatio, over, parseHex } from './contrast';
import { hereTones } from './marks';
import { COVER_ART, DRAWN_ART, ON_FILL, FILL_EDGE, nameMiddle, onPage, onPicture, paletteOf, PICTURE_GROUND, PROPHET_VEIL, RAHMAN_PAPER, raised, ROLE, SEA_ART, stepNext, tajweedBands, TEXT_TOKENS, TINTS, tintOf, WASHES, washOf, type Palette, type Tint, type TokenRole } from './palette';

const WCAG_1_4_3_TEXT_MINIMUM = 4.5;
const WCAG_1_4_11_NON_TEXT_MINIMUM = 3;
const HERE_ROW_TEXT = ['ink', 'muted'] as const;

type Tone = { name: string; colour: string };
type Named = { name: string; label: string; palette: Palette };

const PICTURES = Object.keys(PICTURE_GROUND) as (keyof typeof PICTURE_GROUND)[];

const PALETTES: Named[] = [
  ...(['light', 'dark'] as const).flatMap(scheme => CARD_TINTS[scheme].flatMap(tint => MARK_MODES.map(mode => ({
    name: `${scheme}, ${tint.key} cards, ${mode} marks`, label: scheme, palette: paletteOf(scheme, tint.key, mode),
  })))),
  ...(['light', 'dark'] as const).flatMap(scheme => PICTURES.flatMap(art => MARK_MODES.map(mode => ({
    name: `${scheme}, under the ${art} picture, ${mode} marks`, label: scheme, palette: onPicture(paletteOf(scheme, CARD_TINTS[scheme][0].key, mode), art),
  })))),
  ...(['light', 'dark'] as const).flatMap(scheme => PICTURES.map(art => ({
    name: `${scheme}, a sheet over the ${art} picture`, label: scheme, palette: raised(onPicture(paletteOf(scheme, CARD_TINTS[scheme][0].key, MARK_MODES[0]), art)),
  }))),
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
    .map(tone => ({ name: tone.name, colour: over(tone.colour, palette.paper) }))
    .concat((Object.keys(TINTS) as Tint[]).map(tint => ({ name: `tint ${tint}`, colour: tintOf(palette, tint) })));
}

function onWashesOf(palette: Palette) {
  const opaque = surfacesOf(palette).filter(surface => ['paper', 'card'].includes(surface.name));
  return (Object.keys(WASHES) as (keyof typeof WASHES)[]).flatMap(wash => opaque.flatMap(surface => {
    const back = { name: `wash ${wash} on ${surface.name}`, colour: over(washOf(palette, wash), surface.colour) };
    return WASHES[wash][2].flatMap(token => tonesOf(palette, token)).map(front => ({ front, back }));
  }));
}

function pairsOf({ palette }: Named) {
  const surfaces = surfacesOf(palette);
  const text = tokensWith('text').flatMap(token => tonesOf(palette, token));
  const onSurfaces = surfaces.flatMap(back => text.map(front => ({ front, back })));
  const opaque = surfacesOf(palette).filter(surface => surface.name !== 'glass');
  const ink = { name: 'ink', colour: palette.ink };
  const onMiddle = { front: ink, back: { name: 'nameMiddle', colour: nameMiddle(palette) } };
  const onNext = { front: ink, back: { name: 'stepNext', colour: stepNext(palette) } };
  const onBands = tokensWith('band').flatMap(token => tonesOf(palette, token)).flatMap(band => (parseHex(band.colour).a === 1 ? [band]
    : opaque.map(surface => ({ name: `${band.name} on ${surface.name}`, colour: over(band.colour, surface.colour) }))))
    .map(back => ({ front: ink, back }));
  const onTones = tokensWith('onTone').flatMap(token => tonesOf(palette, token))
    .flatMap(front => text.map(back => ({ front, back })));
  const onFills = (Object.entries(ON_FILL) as [keyof Palette, keyof Palette][])
    .flatMap(([fill, on]) => tonesOf(palette, on).flatMap(front => tonesOf(palette, fill).map(back => ({ front, back }))));
  const onWashes = onWashesOf(palette);
  return [onMiddle, onNext, ...onSurfaces, ...onBands, ...onWashes, ...onTones, ...onFills];
}

const failing = (named: Named) => pairsOf(named)
  .filter(({ front, back }) => contrastRatio(front.colour, back.colour) < WCAG_1_4_3_TEXT_MINIMUM)
  .map(({ front, back }) => `${named.name}: ${front.name} ${front.colour} on ${back.name} ${back.colour} (${contrastRatio(front.colour, back.colour).toFixed(2)})`);

describe('text colours against what they sit on (WCAG 1.4.3)', () => {
  it('checks every palette the settings can build, and the Rahman scene', () => {
    expect(PALETTES).toHaveLength(['light', 'dark'].reduce((sum, scheme) => sum + (CARD_TINTS[scheme as 'light' | 'dark'].length + PICTURES.length) * MARK_MODES.length + PICTURES.length, 1));
  });

  it('pairs every fill with the text drawn on it', () => {
    expect(Object.keys(ON_FILL).sort()).toEqual(tokensWith('fill').sort());
    expect(Object.values(ON_FILL).sort()).toEqual(tokensWith('onFill').sort());
  });

  it(`edges every accent fill at ${WCAG_1_4_11_NON_TEXT_MINIMUM}:1 or more from every surface it sits on (WCAG 1.4.11)`, () => {
    const faint = PALETTES.flatMap(({ name, palette }) => surfacesOf(palette).filter(surface => surface.name !== 'glass')
      .filter(surface => contrastRatio(palette[FILL_EDGE], surface.colour) < WCAG_1_4_11_NON_TEXT_MINIMUM)
      .map(surface => `${name}: ${FILL_EDGE} on ${surface.name}`));
    expect(faint).toEqual([]);
  });

  it(`edges a picked choice at ${WCAG_1_4_11_NON_TEXT_MINIMUM}:1 or more from every surface it sits on (owner 2026-12-12, WCAG 1.4.11)`, () => {
    const faint = PALETTES.flatMap(({ name, palette }) => surfacesOf(palette).filter(surface => surface.name !== 'glass')
      .filter(surface => contrastRatio(palette.markEdge, surface.colour) < WCAG_1_4_11_NON_TEXT_MINIMUM)
      .map(surface => `${name}: markEdge on ${surface.name}`));
    expect(faint).toEqual([]);
  });

  it(`shows what is done at ${WCAG_1_4_11_NON_TEXT_MINIMUM}:1 or more from its card (owner 2027-01-02, WCAG 1.4.11)`, () => {
    const faint = PALETTES.filter(({ palette }) => contrastRatio(palette.doneFill, palette.card) < WCAG_1_4_11_NON_TEXT_MINIMUM).map(({ name }) => name);
    expect(faint).toEqual([]);
  });

  it(`keeps every text colour at ${WCAG_1_4_3_TEXT_MINIMUM}:1 or more on every surface, and the ink on every band`, () => {
    expect([...new Set(PALETTES.flatMap(failing))]).toEqual([]);
  });
});

// see docs/quality/contrast.md
describe('the row where the reader is (WCAG 1.4.11 and 1.4.3)', () => {
  const rows = PALETTES.map(named => ({ named, tones: hereTones(named.palette) }));

  it('draws its edge at 3:1 or more from every page and card it sits on', () => {
    const faint = rows.flatMap(({ named, tones }) => surfacesOf(named.palette).filter(surface => surface.name !== 'glass')
      .filter(surface => contrastRatio(tones.edge, surface.colour) < WCAG_1_4_11_NON_TEXT_MINIMUM)
      .map(surface => `${named.name}: edge ${tones.edge} on ${surface.name}`));
    expect(faint).toEqual([]);
  });

  it(`keeps the row's ink and muted text at ${WCAG_1_4_3_TEXT_MINIMUM}:1 on its band`, () => {
    const faint = rows.flatMap(({ named, tones }) => HERE_ROW_TEXT
      .filter(token => contrastRatio(named.palette[token], tones.band) < WCAG_1_4_3_TEXT_MINIMUM)
      .map(token => `${named.name}: ${token} on ${tones.band}`));
    expect(faint).toEqual([]);
  });
});

describe('a bar that stands out from the mushaf page (WCAG 1.4.11 and 1.4.3)', () => {
  it('draws its edge at 3:1 or more from the page and its own ground, and keeps its text readable', () => {
    const faint = PALETTES.flatMap(({ name, palette }) => {
      const { ground, edge } = onPage(palette);
      return [
        ...[palette.card, ground].map(back => ({ what: 'edge', ratio: contrastRatio(over(edge, back), back), least: WCAG_1_4_11_NON_TEXT_MINIMUM })),
        ...(['ink', 'muted', 'accent'] as const).map(token => ({ what: token, ratio: contrastRatio(palette[token], ground), least: WCAG_1_4_3_TEXT_MINIMUM })),
      ].filter(({ ratio, least }) => ratio < least).map(({ what, ratio }) => `${name}: ${what} (${ratio.toFixed(2)})`);
    });
    expect(faint).toEqual([]);
  });
});

describe('the toggle off track (WCAG 1.4.11)', () => {
  it(`keeps the off track at ${WCAG_1_4_11_NON_TEXT_MINIMUM}:1 or more from the knob on it and the paper and card under it, in every palette`, () => {
    const faint = PALETTES.flatMap(({ name, palette }) => ([
      ['knob', palette.onAccent], ['paper', palette.paper], ['card', palette.card],
    ] as const)
      .filter(([, colour]) => contrastRatio(palette.toggleOff, colour) < WCAG_1_4_11_NON_TEXT_MINIMUM)
      .map(([against, colour]) => `${name}: toggleOff ${palette.toggleOff} on ${against} ${colour}`));
    expect(faint).toEqual([]);
  });
});

describe('the lint rule and the palette agree on which colours are text', () => {
  it('lets a style colour use exactly the text tokens', () => {
    const linted: string[] = createRequire(import.meta.url)('../../textTokens.json');
    expect([...linted].sort()).toEqual([...TEXT_TOKENS].sort());
  });
});

describe('the party score bar: earlier points in one colour, the new points flash in ink first (owner 2026-12-15, WCAG 1.4.11)', () => {
  it('draws the bar at 3:1 or more from the empty track, and the flash at 3:1 or more from the bar', () => {
    const faint = PALETTES.flatMap(({ name, palette }) => [
      contrastRatio(palette.scoreBar, palette.paper) < WCAG_1_4_11_NON_TEXT_MINIMUM ? [`${name}: scoreBar ${palette.scoreBar} on paper ${palette.paper}`] : [],
      contrastRatio(palette.ink, palette.scoreBar) < WCAG_1_4_11_NON_TEXT_MINIMUM ? [`${name}: ink ${palette.ink} on scoreBar ${palette.scoreBar}`] : [],
    ].flat());
    expect(faint).toEqual([]);
  });
});

describe('the covers of books', () => {
  it.each(Object.entries(COVER_ART.leather))('gold is readable on the %s cover', (_, leather) => {
    expect(contrastRatio(COVER_ART.gold, leather)).toBeGreaterThanOrEqual(WCAG_1_4_3_TEXT_MINIMUM);
  });
});

it('reads the words of every scene page over its veil, whatever the picture does behind it', () => {
  const hex = (channels: number[]) => channels.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('');
  const drawn = DRAWN_SCENES.flatMap(({ id, pages }) => pages.map(({ veil, darkInk }, i) => ({ page: `${id} ${i + 1}`, tone: `#${hex(veil)}`, darkInk })));
  const prophets = Object.entries(PROPHET_VEIL).flatMap(([slug, veils]) => Object.entries(veils).map(([page, tone]) => ({ page: `${slug} ${page}`, tone: tone as string, darkInk: false })));
  const sea = { page: 'sea', tone: SEA_ART.veil, darkInk: false };
  const faint = [...drawn, ...prophets, sea].filter(({ tone, darkInk }) => {
    const ground = over(`${tone}${hex([SCENE_VEIL * 255])}`, darkInk ? '#000000' : '#ffffff');
    const inks = darkInk ? [DRAWN_ART.onLight, DRAWN_ART.onLightQuiet] : [DRAWN_ART.onDark, DRAWN_ART.onDarkQuiet, DRAWN_ART.onDarkAnswer];
    return inks.some(ink => contrastRatio(ink, ground) < WCAG_1_4_3_TEXT_MINIMUM);
  });
  expect(faint.map(({ page }) => page)).toEqual([]);
});

describe('the bands under tajweed letters', () => {
  it.each((['light', 'dark'] as const).map(scheme => [scheme, paletteOf(scheme, CARD_TINTS[scheme][0].key, MARK_MODES[0])] as const))('%s: every tajweed colour and the ink read on every band', (_, plain) => {
    const palette = tajweedBands(plain);
    const { here: _here, ...bands } = palette.bands;
    const faint = Object.entries(bands).flatMap(([band, under]) => Object.entries({ ...palette.tajweed, ink: palette.ink })
      .filter(([, tone]) => contrastRatio(tone, under) < WCAG_1_4_3_TEXT_MINIMUM).map(([rule, tone]) => `${rule} on ${band}: ${contrastRatio(tone, under).toFixed(2)}`));
    expect(faint).toEqual([]);
  });
});
