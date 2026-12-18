import { inAppOrder,type AppPerson } from '../../tarajim';
import { matchesQuery,namesHay } from '../../tarajimLine';
import { peopleGraph } from '../../tarajimGraph';

export function tarajim(input:readonly AppPerson[]) {
  const people = inAppOrder(input);
  const byId = new Map(people.map(p=>[p.slug,p]));
  if (!people.length || byId.size!==people.length) throw new Error('invalid profiles');
  return {
    people,graph:peopleGraph(people),
    find:(id:string)=>byId.get(id),
    search:(query:string,title?:string)=>people.filter(p=>(!title || p.titles.some(t=>t.title===title)) &&
      (!query.trim() || matchesQuery(namesHay(p),query))),
    bookmark:(id:string,redirects:ReadonlyMap<string,string>)=>byId.get(id)??byId.get(redirects.get(id)??''),
  };
}

export interface ContentReader {
  getAllSync<T>(query:string,...values:string[]):T[];
}

export function shadowTarajim(db:ContentReader) {
  const [version] = db.getAllSync<{user_version:number}>('PRAGMA user_version');
  const rows = db.getAllSync<{header:string}>('SELECT header FROM metadata');
  if (version?.user_version!==1 || rows.length!==1) throw new Error('unsupported database');
  const {schema,target,projection} = JSON.parse(rows[0].header);
  if (schema!==1 || target!=='research' || !projection.startsWith('phone-v2-')) throw new Error('wrong projection');
  const records = db.getAllSync<{id:string;record:string}>("SELECT id,record FROM tarajim ORDER BY json_extract(record,'$.ordinal')");
  const people = records.map(({id,record},ordinal)=>{
    const row = JSON.parse(record);
    if (row.ordinal!==ordinal || row.person.slug!==id) throw new Error('invalid profile '+id);
    return row.person as AppPerson;
  });
  return {
    ...tarajim(people),
    asset(path:string) {
      const [row] = db.getAllSync<{record:string}>('SELECT record FROM asset WHERE id=?',path);
      if (!row) throw new Error('missing asset '+path);
      return JSON.parse(row.record);
    },
    evidence(id:string) {
      const [row] = db.getAllSync<{record:string}>('SELECT record FROM evidence WHERE id=?',id);
      if (!row) return;
      const data = JSON.parse(row.record);
      if (data.evidence?.id!==id || !data.evidence.statements?.length || !data.evidence.statements.every((s:{quotes:{raw:string}[]})=>
        s.quotes.length && s.quotes.every(q=>q.raw?.trim()))) throw new Error('missing citation '+id);
      return data;
    },
  };
}
