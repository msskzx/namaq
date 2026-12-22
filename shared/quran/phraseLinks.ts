// see docs/adr/0037-one-rule-colours-words-the-ayat-share.md
import type { BranchAyah } from './branches';

const ROOTLESS_NAMES = new Set(['<iboraAhiym', 'muwsaY`', 'firoEawon', 'jahan~am', '<isoraA}iyl', 'nuwH', 'maroyam', 'yuwsuf', 'luwT', 'vamuwd', 'A^dam', 'EiysaY', 'ha`ruwn', 't~aworaY`p', 'sulayoma`n', '<isoHaAq', 'yaEoquwb', 'daAwud', '<isomaAEiyl', '<injiyl', '<iboliys', 'masiyH', '$uEayob', 'Eadon', 'madoyan', 'zakariy~aA', 'ha`ma`n', 'yaHoyaY`', 'muHam~ad', '>ay~uwb', 'yuwnus', 'qa`ruwn', 'saqar', 'jiboriyl', 'jaAluwt', 'Eimora`n', '<iloyaAs', 'TaAluwt', 't~aAbuwt', '{loyasaEa', 'ya>ojuwj', 'ma>ojuwj', 'firodawos', '<idoriys', 'saba<', 'luqoma`n', 'tub~aE', 'miykaY`l', 'baAbil', 'ha`ruwt', 'ma`ruwt', 'S~afaA', 'marowap', 'ramaDaAn', 'Earafa`t', 'bak~ap', 'bador', 'A^zar', 'Hunayon', 'Euzayor', 'juwdiY~', 'sayonaA^\'', 'r~uwm', 'yavorib', 'zayod', 'mak~ap', '{ll~a`t', '{loEuz~aY`', 'manaw`p', '>aHomad', 'laZaY`', 'yaguwv', 'yaEuwq', '<iram', 'qurayo$', 'yahuwdiy~']);
const ROOTLESS_NOUNS = new Set(['wayol', '>ayokap', '>amos', '_#a`n', '<isotaboraq', 'sundus', 'barozax', 't~an~uwr', '>abaAriyq', 'yaqoTiyn', 'yaAquwt', 'zanjabiyl', 'salosabiyl', 'namaAriq', 'zaraAbiY~', 'siyniyn']);
const PHRASE_WORDS = 3;

export function isContent(ayah: Pick<BranchAyah, 'roots' | 'lemmas'>, i: number): boolean {
  if (ayah.roots?.[i]) return true;
  const lemma = ayah.lemmas?.[i]?.replace(/\d+$/, '') ?? '';
  return ROOTLESS_NAMES.has(lemma) || ROOTLESS_NOUNS.has(lemma);
}

type Run = { from: [number, number]; to: [number, number]; places: number[]; content: boolean };

function runsOf(pairs: Map<number, number>, content: (i: number) => boolean): Run[] {
  return [...pairs].sort(([x], [y]) => x - y).reduce<Run[]>((runs, [i, j]) => {
    const last = runs[runs.length - 1];
    if (last && last.to[0] + 1 === i && last.to[1] + 1 === j) {
      last.to = [i, j];
      last.places.push(i);
      last.content ||= content(i);
    } else runs.push({ from: [i, j], to: [i, j], places: [i], content: content(i) });
    return runs;
  }, []);
}

function near(run: Run, phrase: Run): boolean {
  const [first, second] = run.from[0] < phrase.from[0] ? [run, phrase] : [phrase, run];
  return ([0, 1] as const).every(side => {
    const between = second.from[side] - first.to[side] - 1;
    return between >= 0 && between <= run.places.length;
  });
}

export function phraseLinks(pairs: Map<number, number>, content: (i: number) => boolean, lengths: [number, number]): Map<number, number> {
  const runs = runsOf(pairs, content);
  const phrases = new Set(runs.filter(run => run.content || run.places.length >= PHRASE_WORDS || run.from.every(at => at === 0) || lengths.includes(run.places.length)));
  for (let size = -1; size !== phrases.size;) {
    size = phrases.size;
    for (const run of runs) if (!phrases.has(run) && [...phrases].some(phrase => near(run, phrase))) phrases.add(run);
  }
  const kept = runs.filter(run => phrases.size ? phrases.has(run) : run.places.length > 1);
  return new Map(kept.flatMap(run => run.places.map(i => [i, pairs.get(i)!] as const)));
}
