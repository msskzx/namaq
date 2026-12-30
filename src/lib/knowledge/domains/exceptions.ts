import { orderingProblems } from '../../catalog/ordering';
import { legacyUnreviewed,type Catalog } from '../../catalog/types';
import { numberReader } from '../../model/dateReader';
import type { Predicate } from '../../model/types';

export function checkedDate(predicate:Predicate,parsed:number,text:string,decade?:string,role?:string) {
  const read = numberReader(predicate,role);
  if (!read) throw new Error('missing date reader '+predicate);
  const value = read(text);
  const context = decade===undefined ? undefined : read(decade);
  const actual = decade===undefined ? value :
    context!==undefined && value!==undefined && value<10 ? Math.floor(context/10)*10+value : undefined;
  if (parsed!==actual) throw new Error('date mismatch '+predicate);
  return parsed;
}

export function chronology(catalog:Pick<Catalog,'events'|'battles'|'orderings'>,
  claimSources:ReadonlyMap<string,readonly string[]>,disputedYears:ReadonlySet<string>) {
  const {errors,disputed} = orderingProblems(catalog,claimSources);
  for (const slug of disputedYears) disputed.add(slug);
  if (errors.length) throw new Error(errors.map(e=>e.message).join('\n'));
  const dates = new Map([...catalog.events,...catalog.battles].map(e=>[e.slug,e.fields?.hijriYear]));
  const orders = [...catalog.orderings??[]];
  const after = (slug:string)=>orders.filter(o=>o.later===slug);
  const before = (slug:string)=>orders.filter(o=>o.earlier===slug);
  function approximate(slug:string) {
    if (disputed.has(slug) || dates.get(slug)) return;
    const bounds = (items:typeof orders,key:'earlier'|'later')=>items.flatMap(order=>{
      const date = dates.get(order[key]);
      return disputed.has(order[key]) || !date || date.claims===legacyUnreviewed || order.claims===legacyUnreviewed
        ? [] : [{order,date}];
    });
    const start = bounds(after(slug),'earlier');
    const end = bounds(before(slug),'later');
    if (!start.length || !end.length || start.some(a=>end.some(b=>a.date.value>b.date.value))) return;
    return [...start,...end];
  }
  return {orders,after,before,approximate,disputed};
}
