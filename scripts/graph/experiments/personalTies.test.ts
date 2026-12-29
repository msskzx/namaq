import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { personalTies, tiesFor } from './personalTies';
import { roundTrip } from './roundTrip';

const person = (slug: string) => keyOf('PERSON', slug);

it('keeps the reporter and the critic distinct from either end of a pairing', async () => {
  const graph = await roundTrip(personalTies());
  for (const [slug, holder, critic, stance] of [
    ['abdur-rahman-ibn-awf', 'أنس', 'الذهبي', 'doubt'],
    ['jaafar-ibn-abi-talib', 'ابن إسحاق', 'الواقدي', 'denial'],
  ]) {
    const pair = tiesFor(graph, person(slug)).find(t => t.edge.kind === 'PACT_BROTHER')!;
    expect(pair).toMatchObject({ disputed: true, accounts: [{ holder, response: { holder: critic, stance } }] });
    expect(tiesFor(graph, pair.edge.to)).toEqual([pair]);
  }
});

it('returns both kinship accounts without turning Khadijah into the speaker or reversing her kinship', async () => {
  const graph = await roundTrip(personalTies());
  const accounts = tiesFor(graph, person('khadijah-bint-khuwaylid'));
  expect(accounts).toEqual(tiesFor(graph, person('waraqah-ibn-nawfal')));
  expect(accounts.map(t => t.accounts[0].basis).sort()).toEqual(['لعمها ورقة بن نوفل', 'وهو ابن عمها'].sort());
  const uncle = accounts.find(t => t.edge.kind === 'KIN_OF')!;
  const cousin = accounts.find(t => t.edge.kind === 'PATERNAL_COUSIN')!;
  expect(uncle.accounts[0].holder).toBe('ابن إسحاق');
  expect(cousin.accounts[0].holder).toBeUndefined();
  expect(cousin.accounts[0].route).toBe('ابن إسحاق عن وهب بن كيسان في خبر عبيد بن عمير');
  for (const t of accounts) {
    expect(t.disputed).toBe(true);
    expect(t.edge.from).toBe(person('waraqah-ibn-nawfal'));
    expect(t.accounts[0].alternative).toBe('waraqah-kinship');
  }
});

it('only links milk siblings with explicit evidence and keeps both alliance citations', async () => {
  const graph = await roundTrip(personalTies());
  const hamzah = person('hamzah-ibn-abd-al-muttalib');
  const [nursing] = tiesFor(graph, person('abu-salamah'));
  expect(nursing.edge.kind).toBe('NURSED');
  expect(tiesFor(graph, nursing.edge.from).map(t => t.edge.to).sort()).toEqual(
    [hamzah, person('abu-salamah'), person('prophet-muhammad')].sort());
  expect(graph.relations.filter(r => r.kind === 'MILK_SIBLING_OF')).toMatchObject([
    { from: hamzah, to: person('prophet-muhammad') },
  ]);
  const allies = tiesFor(graph, hamzah).find(t => t.edge.kind === 'ALLIED_WITH')!;
  expect(allies.accounts).toMatchObject([
    { anchor: '1/346-p3', route: 'موسى بن عقبة' },
    { anchor: '1/446-p9', route: 'موسى بن عقبة', cue: 'ويقال' },
  ]);
  expect(allies.accounts[1].holder).toBeUndefined();
  expect(tiesFor(graph, allies.edge.from)).toEqual([allies]);
});

it('preserves directed ties and refuses evidence borrowed from a different tie', async () => {
  const graph = await roundTrip(personalTies());
  const [client] = tiesFor(graph, person('abu-hudhayfah'));
  const [call] = tiesFor(graph, person('abu-bakr-as-siddiq'));
  expect(client.edge).toMatchObject({ kind: 'MAWLA_OF', from: person('salim-mawla-abi-hudhayfah') });
  expect(call.edge).toMatchObject({ kind: 'CALLED_TO_ISLAM', to: person('abdur-rahman-ibn-awf') });
  call.edge.evidence = client.edge.evidence;
  expect(() => tiesFor(graph, call.edge.to)).toThrow('Mismatched tie evidence');
});
