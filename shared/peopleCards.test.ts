import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import peopleJson from './data/tarajim/people.json';
import battlesJson from './data/battles/battles.json';
import storiesJson from './data/events/stories.json';
import type { AppBattle } from './battles/battle';
import type { SahihText } from './sahih';
import type { AppPerson } from './tarajim';
import { peopleGraph, type TieKind } from './tarajimGraph';
import { lineOf, meetingOf } from './tarajimLine';
import { CALIPHS_MEET, GROUP_MOST, HADITH_RINGS, groupItems, groupOf, groupSources, meetItems, meetSuggestions, meetTies, ringList, settledTies, spread, TITLE_COUNTS } from './peopleCards';

const people = peopleJson as AppPerson[];
const graph = peopleGraph(people);
const sources = groupSources(storiesJson as { slug: string; name: string; people: { slug: string }[] }[], battlesJson as AppBattle[]);
const FAMILY: readonly TieKind[] = ['parent', 'child', 'spouse', 'sibling', 'cousin'];

describe('the «صلة بينهم» cards', () => {
  const items = groupItems(graph, sources, people);

  it('join each group by settled family ties alone, through at most one person who is not of it', () => {
    expect(items.some(id => !id.startsWith('inlaws:'))).toBe(true);
    for (const id of items) {
      const group = groupOf(graph, sources, id)!;
      expect(group.steps.every(step => FAMILY.includes(step.kind) && !step.link.disputed && !step.link.anonymous), id).toBe(true);
      if (id.startsWith('inlaws:')) continue;
      const own = new Set(group.slugs);
      expect(group.nodes.filter(slug => !own.has(slug)).length, id).toBeLessThanOrEqual(1);
      expect(group.nodes.filter(slug => own.has(slug)).length, id).toBeLessThanOrEqual(GROUP_MOST);
    }
  });

  it("name a story's group by the story's own name, never «من» before it, which would break its case («من القينتان يوم العيد»)", () => {
    const qaynatan = sources.find(source => source.id === 'story:' + (storiesJson as { slug: string; name: string }[]).find(story => story.name === 'القينتان يوم العيد')!.slug)!;
    expect(qaynatan.name).toBe('القينتان يوم العيد');
  });

  it('give «أصهاره» only for a man, each wife followed by her father, two fathers or more (one father of two wives is a pair)', () => {
    const inLaws = items.filter(each => each.startsWith('inlaws:'));
    expect(inLaws.length).toBeGreaterThan(0);
    for (const id of inLaws) {
      const { steps, slugs } = groupOf(graph, sources, id)!;
      expect(graph.nodes.get(slugs[0])!.sex, id).not.toBe('FEMALE');
      for (let i = 0; i < steps.length; i += 2) {
        expect([steps[i].kind, steps[i + 1].kind], id).toEqual(['spouse', 'parent']);
        expect(steps[i + 1].from, id).toBe(steps[i].to);
      }
      expect(new Set(steps.filter(step => step.kind === 'parent').map(step => step.to)).size, id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('the ring cards', () => {
  const rings = ringList(graph, people, () => ['parent', 'spouse', 'child', 'sibling', 'cousin'], () => true);

  it('leave a tie the book holds in doubt off the drawing and keep it to be said with both views', () => {
    const kin = rings.filter(each => each.by === 'kin');
    expect(kin.length).toBeGreaterThan(0);
    for (const ring of kin) {
      const ties = graph.ties.get(ring.slug)!;
      for (const slug of ring.people) expect(ties.some(tie => tie.to === slug && !tie.link.disputed), ring.id).toBe(true);
      expect(ring.doubted.every(tie => tie.link.disputed && !ring.people.includes(tie.to)), ring.id).toBe(true);
    }
    const children = rings.find(ring => ring.id === 'kin:prophet-muhammad:child')!;
    expect(children.doubted.length).toBeGreaterThan(0);
  });

  it('carry a scholar\'s note on its book\'s line in the references, naming every doubted tie it settles', () => {
    const noted = rings.filter(ring => ring.note);
    expect(noted.length).toBeGreaterThan(0);
    for (const ring of noted) {
      const note = ring.note!;
      expect(ring.sources.filter(source => source.quote === note.quote), ring.id).toHaveLength(1);
      for (const tie of ring.doubted) expect(note.quote, `${ring.id} ${tie.to}`).toContain(graph.nodes.get(tie.to)!.name);
    }
  });

  it('draw a title that names how many hold it only when the data holds every one', () => {
    const counted = rings.filter(ring => ring.by === 'title' && TITLE_COUNTS[ring.title] !== undefined);
    expect(counted.length).toBeGreaterThan(0);
    for (const ring of counted) if (ring.by === 'title') expect(ring.people, ring.id).toHaveLength(TITLE_COUNTS[ring.title]);
  });

  it('quote each hadith in the words of the route it names, and draw only people the app has', () => {
    const hadith = (book: 'bukhari' | 'muslim', n: number) => (JSON.parse(readFileSync(join(__dirname, `../data/hadith/sahih/${book}.json`), 'utf8')) as SahihText)
      .kitabs.flatMap(kitab => kitab.hadith).find(each => each.n === n)!;
    for (const ring of HADITH_RINGS) {
      expect(hadith(ring.book, ring.n).routes.some(route => route.text.normalize('NFC').includes(ring.quote.normalize('NFC'))), ring.id).toBe(true);
      for (const slug of [ring.middle, ...ring.people]) expect(graph.nodes.has(slug), `${ring.id} ${slug}`).toBe(true);
    }
  });
});

describe('the «ملتقى نسبيهما» cards', () => {
  it('give the Prophet ﷺ and the four caliphs a card, and only people whose lines meet', () => {
    const items = meetItems(people, [['abu-bakr-as-siddiq', 'umar-ibn-al-khattab']], graph);
    expect(items[0]).toBe(CALIPHS_MEET.join(','));
    const line = (slug: string) => lineOf(people.find(person => person.slug === slug)!, people);
    for (const item of items) {
      const [first, ...rest] = item.split(',');
      for (const slug of rest) expect(meetingOf(line(first), line(slug)), item).toBeTruthy();
    }
  });

  // see docs/feed-cards.md
  it('give a pair a card only for a recorded tie that is not parent, child or sibling', () => {
    const asked: [string, string][] = [['aban-ibn-said', 'al-hasan-ibn-ali'], ['prophet-muhammad', 'abu-bakr-as-siddiq'], ['ali-ibn-abi-talib', 'al-hasan-ibn-ali']];
    const items = meetItems(people, asked, graph);
    expect(items).toContain('prophet-muhammad,abu-bakr-as-siddiq');
    expect(items).not.toContain('aban-ibn-said,al-hasan-ibn-ali');
    expect(items).not.toContain('ali-ibn-abi-talib,al-hasan-ibn-ali');
    for (const item of items.slice(1)) {
      const [a, b] = item.split(',');
      expect(meetTies(graph, a, b).map(step => step.kind), item).not.toHaveLength(0);
    }
  });
});

// see docs/feed-cards.md
describe('the nasab page suggestions', () => {
  const to = (slug: string, drawn: string[]) => meetSuggestions(people, graph, slug, drawn).map(each => each.to);

  it('offer a drawn person\'s recorded ties whose lines meet his, never someone already drawn', () => {
    const offered = to('prophet-muhammad', ['prophet-muhammad', 'abu-bakr-as-siddiq']);
    expect(offered).toContain('aisha-bint-abi-bakr');
    expect(offered).toContain('az-zubayr-ibn-al-awwam');
    expect(offered).not.toContain('abu-bakr-as-siddiq');
    expect(new Set(offered).size).toBe(offered.length);
    const line = (slug: string) => lineOf(people.find(person => person.slug === slug)!, people);
    for (const slug of offered) expect(meetingOf(line('prophet-muhammad'), line(slug)), slug).toBeTruthy();
  });

  it('leave out a father and his children, whose lines are one line', () => {
    expect(to('abu-bakr-as-siddiq', ['abu-bakr-as-siddiq'])).not.toContain('aisha-bint-abi-bakr');
  });

  it('give each person once, by the first tie in kin order', () => {
    const zubayr = meetSuggestions(people, graph, 'az-zubayr-ibn-al-awwam', ['az-zubayr-ibn-al-awwam']);
    expect(zubayr.find(each => each.to === 'prophet-muhammad')?.kind).toBe('cousin');
  });
});

describe('spread', () => {
  it('keeps every item and shows no person twice in one pass while others are left', () => {
    const ids = ['a,b', 'a,c', 'a,d', 'b,c', 'e,f'];
    const out = spread(ids);
    expect([...out].sort()).toEqual([...ids].sort());
    expect(out.slice(0, 3)).toEqual(['a,b', 'e,f', 'a,c']);
  });
});

describe('settledTies', () => {
  it('leaves out the children a scholar\'s note settles, and only when its words are in the tie it is on', () => {
    const prophet = (peopleJson as AppPerson[]).find(person => person.slug === 'prophet-muhammad')!;
    const kept = settledTies('prophet-muhammad', 'child', prophet.children).map(child => child.slug);
    expect(kept).toContain('abdullah-ibn-muhammad');
    expect(kept).not.toContain('al-tayyib-ibn-muhammad');
    expect(kept).not.toContain('al-tahir-ibn-muhammad');
    expect(kept).toHaveLength(prophet.children.filter(child => !child.disputed).length);
    const unsaid = prophet.children.map(child => ({ ...child, text: '' }));
    expect(settledTies('prophet-muhammad', 'child', unsaid)).toHaveLength(unsaid.length);
  });
});
