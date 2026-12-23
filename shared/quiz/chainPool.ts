const CHOICES = 4;
export const bare = (text: string) => text.replace(/[ً-ْٰ]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
const nameKey = (name: string) => bare(name).replace(/[أإآٱ]/g, 'ا');
export const plain = (text: string) => text.replace(/[ً-ْٰ]/g, '');
export const shownName = (name: string) => plain(name).replace(/^(?:أبي|أبا) /, 'أبو ');
const ownFather = (name: string) => /^(?:أبي|أبيه)$/.test(shownName(name));

const telling = (name: string) => nameKey(name).split(' ').filter(word => !/^(?:بن|ابن|ابو|ابي|ابا|هو)$/.test(word));
const maySame = (a: string, b: string) => {
  const [x, y] = [telling(a), telling(b)];
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.length > 0 && short.every(word => long.includes(word));
};

export type ChainAsk = [chain: number, at: number, wrong: string[]];

type Input = { chain: { name: string }[]; texts: string[] };
export function chainPool(all: Input[]): ChainAsk[] {
  return all.flatMap(({ texts, chain }, which) => {
    const told = bare(texts.join(' ')).replace(/[أإآٱ]/g, 'ا');
    return chain.slice(1, -1).flatMap((link, k) => {
      const at = k + 1;
      if (ownFather(link.name)) return [];
      const near = (spread: number) => all.filter((_, index) => index !== which)
        .flatMap(other => other.chain.slice(Math.max(1, at - spread), Math.min(other.chain.length - 1, at + spread + 1)).map(each => each.name))
        .filter(name => !ownFather(name) && !chain.some(own => maySame(own.name, name)) && !told.includes(nameKey(name)));
      const pool = near(1).length >= CHOICES - 1 ? near(1) : near(chain.length);
      const wrong = pool.filter((name, i) => pool.findIndex(other => maySame(other, name)) === i).map(shownName);
      const right = bare(shownName(link.name));
      return new Set(wrong.map(bare).filter(label => label !== right)).size >= CHOICES - 1 ? [[which, at, wrong] as ChainAsk] : [];
    });
  });
}
