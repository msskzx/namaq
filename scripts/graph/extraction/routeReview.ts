import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { sahih } from '../../../src/lib/knowledge/domains/hadith';

export function routeReview(report:ReturnType<typeof sahih>) {
  return report.hadith.routes.map((route,i)=>{
    const chain=route.chain??[];
    return {witness:keyOf('canonical',report.id),route:i,
      reason:chain.length?'verify narrator identities and continuity':'read route before identification',
      pairs:chain.slice(1).map((source,j)=>({transmitter:chain[j],source}))};
  });
}
