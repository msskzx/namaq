import events from '../../../data/graph/decisions/model-events.json';
import excerpts from '../../../data/graph/readings/place-excerpts.json';

export function modelReferences() {
  return {events:new Set(events),places:new Set(excerpts.map(p=>p.slug))};
}
