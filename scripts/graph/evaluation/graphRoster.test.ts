import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { entitiesOf } from '../../../src/lib/model/checkInputs';
import { openDatabase } from '../../../src/lib/model/database';
import { loadModel } from '../../../src/lib/model/load';
import { corpus } from '../assembly/corpus';
import { graphRoster } from './graphRoster';

it('reproduces the source-unit roster with sides, disputes and deaths from projected relations alone',async()=>{
  const folders=loadModel('.');
  const inputs=entitiesOf(await loadCatalog());
  const {db}=openDatabase(folders,{...inputs,eventPeople:[],namedIn:[]});
  try{
    const {graph}=corpus(folders,folders.flatMap(f=>f.units));
    const expected=db.prepare('SELECT event, agent, side, disputed, killed FROM battle_roster ORDER BY event, agent').all();
    expect(expected.length).toBeGreaterThan(0);
    expect(graphRoster(graph)).toEqual(expected);
    expect(graphRoster({...graph,relations:[]})).toEqual([]);
  }finally{
    db.close();
  }
},30000);
