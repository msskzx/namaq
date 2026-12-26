import { shuffle, type Random } from '../quiz/random';

export type ThingId = 'moon' | 'sun' | 'sea' | 'ship' | 'mountain' | 'palm';
export type Thing = { id: ThingId; name: string; that: 'هَذَا' | 'هَذِهِ'; ayah: string; alsoShows?: ThingId };

export const THINGS: readonly Thing[] = [
  { id: 'moon', name: 'القَمَر', that: 'هَذَا', ayah: '36:40' },
  { id: 'sun', name: 'الشَّمْس', that: 'هَذِهِ', ayah: '36:40' },
  { id: 'sea', name: 'البَحْر', that: 'هَذَا', ayah: '55:24' },
  { id: 'ship', name: 'السَّفِينَة', that: 'هَذِهِ', ayah: '29:15', alsoShows: 'sea' },
  { id: 'mountain', name: 'الجَبَل', that: 'هَذَا', ayah: '7:143' },
  { id: 'palm', name: 'النَّخْلَة', that: 'هَذِهِ', ayah: '19:23' },
];

export type Step = { kind: 'meet'; thing: Thing } | { kind: 'find'; thing: Thing; other: Thing; onTop: boolean };

const AT_ONCE = 3;

export const toldApart = (one: Thing, two: Thing) => one.id !== two.id && one.alsoShows !== two.id && two.alsoShows !== one.id;

export function hearRound(random: Random): Step[] {
  const order = shuffle(THINGS, random);
  const groups = Array.from({ length: Math.ceil(order.length / AT_ONCE) }, (_, at) => order.slice(at * AT_ONCE, (at + 1) * AT_ONCE));
  return groups.flatMap((group): Step[] => [
    ...group.map((thing): Step => ({ kind: 'meet', thing })),
    ...shuffle(group, random).map((thing): Step => ({ kind: 'find', thing, other: shuffle(group.filter(other => toldApart(thing, other)), random)[0], onTop: random() < 0.5 })),
  ]);
}

export const HEAR_SAYS = {
  start: 'المِسِ الصُّورَة',
  find: ({ name }: Thing) => `أَيْنَ ${name}؟`,
  missed: (touched: Thing, asked: Thing) => `${touched.that} ${touched.name}. أَيْنَ ${asked.name}؟`,
  end: 'انْتَهَتِ اللُّعْبَة. هَيَّا نَنْظُرْ إِلَى السَّمَاء',
};
