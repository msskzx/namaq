import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENGAGEMENTS, legacyUnreviewed, type CatalogBattle, type Engagement } from '@/lib/catalog/types';
import { loadCatalog } from '@/lib/catalog/loadCatalog';
import { catalogFacts } from '@/lib/model/buildDatabase';
import translations from '@/components/language/translations';

const DIR = 'data/entities/battles';
const slugs = readdirSync(DIR)
  .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
  .map((name) => name.slice(0, -3));

const modules = await Promise.all(
  slugs.map(async (slug) => (await import(`./${slug}`)).default as CatalogBattle),
);

const stated = catalogFacts(await loadCatalog());
const kinds = new Map(modules.map((battle) => [battle.slug, stated.get(battle.slug)?.get('TYPE:expedition')?.value ?? battle.fields?.engagement?.value]));

describe('the engagement column', () => {
  it('is set on every battle, from the vocabulary', () => {
    expect([...kinds].filter(([, kind]) => !ENGAGEMENTS.includes(kind as Engagement))).toEqual([]);
  });

  // The projector creates a Battle row when the seed never had one, and it
  // needs a name to do that.
  it('gives every battle a name the projector can create a row with', () => {
    expect(modules.filter((battle) => !battle.name?.trim()).map((battle) => battle.slug)).toEqual([]);
  });

  // The sira labels its own chapters غزوة or سرية or بعث, so the value is read
  // off the source rather than assigned. Anything the pass has not reached yet
  // stays on the legacy marker instead of being guessed.
  it('cites the engagement of every expedition it authored', () => {
    const expeditions = modules.filter((battle) => battle.slug.startsWith('sariyyah-') || battle.slug.startsWith('ghazwah-'));
    expect(expeditions.length).toBeGreaterThan(0);
    const owed = expeditions.filter((battle) => !stated.get(battle.slug)?.has('TYPE:expedition') && battle.fields?.engagement?.claims === legacyUnreviewed);
    expect(owed.map((battle) => battle.slug)).toEqual([]);
  });

  it('labels every value in both languages', () => {
    for (const value of ENGAGEMENTS) {
      expect(translations.en.battles.engagement[value]).toBeTruthy();
      expect(translations.ar.battles.engagement[value]).toBeTruthy();
    }
  });
});
