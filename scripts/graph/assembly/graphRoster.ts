import { DatabaseSync } from 'node:sqlite';
import { battleViews } from '../../../src/lib/model/battleViews';
import { ofBattle } from '../../../src/lib/model/types';
import { historical } from '../extraction/historyLinks';
import type { Graph } from './records';

export function graphRoster(graph:Pick<Graph,'relations'|'evidence'|'witnesses'>) {
  const db=new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE model_event_tie(event,agent,predicate,status,unit,assertion);
      CREATE TABLE assertion(unit,id,beside);
      CREATE TABLE mention_agent(unit,mention,agent);
      CREATE TABLE event_person_claim(event,agent,role,claim);
      CREATE TABLE named_in(event,agent,source,entry);
      ${battleViews}
    `);
    const witnesses=new Map(graph.witnesses?.map(w=>[w.id,w.payload]));
    const claim=db.prepare('INSERT INTO event_person_claim VALUES (?,?,?,?)');
    const tie=db.prepare('INSERT INTO model_event_tie VALUES (?,?,?,?,?,?)');
    const statement=db.prepare('INSERT INTO assertion VALUES (?,?,?)');
    const side=db.prepare('INSERT INTO mention_agent VALUES (?,?,?)');
    const evidence=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
    for(const edge of graph.relations) {
      if(!ofBattle(edge.kind))continue;
      const event=JSON.parse(edge.target)[1],agent=JSON.parse(edge.source)[1];
      for(const ref of edge.evidence){
        const record=evidence.get(ref);
        if(historical(edge)){
          const link=witnesses.get(ref);
          if(!link||!('passages' in link)||link.event!==edge.target||link.person!==edge.source||link.predicate!==edge.kind)
            throw Error('invalid roster witness '+ref);
          claim.run(event,agent,edge.kind,ref);
          continue;
        }
        if(!record)throw Error('missing roster assertion '+ref);
        const {unit:{id:unit},assertion:{id,value,status}}=record;
        const beside=record.withheldStatements?record.beside?.id:'with' in value?value.with:undefined;
        tie.run(event,agent,edge.kind,status,unit,id);
        statement.run(unit,id,beside??null);
        if(!beside)continue;
        const person=record.standing[beside]??record.identifications.find(i=>i.mention===beside&&i.status!=='REJECTED')?.agent;
        if(person)side.run(unit,beside,person);
      }
    }
    return db.prepare('SELECT event, agent, side, disputed, killed FROM battle_roster ORDER BY event, agent').all() as {event:string;agent:string;side:string|null;disputed:number;killed:number}[];
  } finally {
    db.close();
  }
}
