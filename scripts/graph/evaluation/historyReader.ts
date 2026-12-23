import { nodeGraphDb } from '../nodeGraphDb';
import {graphPeople} from '../../../mobile/src/lib/graphPeople';
import type { DatabaseSync } from 'node:sqlite';
import type { Evidence } from '../../../src/lib/knowledge/evidence';
import type { Witness } from '../assembly/books';
import type { EventIndex } from '../assembly/events';

type RecordSource={evidence:Evidence}|{witness:Witness};

export function historyReader(db:DatabaseSync){
  const people=graphPeople(nodeGraphDb(db));
  const events=db.prepare('SELECT record FROM event_reader WHERE event=?');
  function event(id:string):Omit<EventIndex[number],'event'>|undefined{
    const row=events.get(id);
    return row&&JSON.parse(String(row.record));
  }
  return {
    event,
    moment(id:string,moment:string){
      return event(id)?.moments.find(m=>m.id===moment);
    },
    person:people.person,
    biography:people.biography,
    properties:people.properties,
    links:people.links,
    source(ref:string):RecordSource{
      return people.source(ref) as RecordSource;
    },
  };
}
