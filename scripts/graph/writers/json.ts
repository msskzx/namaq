import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonical, type Writer } from '../assembly/records';

export const jsonWriter:Writer = {
  name:'json',
  write(dir,header,build,stream) {
    const {witnesses,...metadata} = header;
    if (witnesses) writeFileSync(join(dir,'witnesses.json'),canonical(witnesses));
    writeFileSync(join(dir,'header.json'),canonical({header:metadata,build}));
    const names = ['entities','relations','evidence'] as const;
    const started = new Set<string>();
    for (const name of names) writeFileSync(join(dir,name+'.json'),'[');
    for (const {kind,records} of stream) {
      const body = records.map(canonical).join(',\n');
      appendFileSync(join(dir,kind+'.json'),(started.has(kind) ? ',\n':'')+body);
      started.add(kind);
    }
    for (const name of names) appendFileSync(join(dir,name+'.json'),']\n');
  },
  read(dir,expectedBuild) {
    const read = (name:string) => JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'));
    const {header,build} = read('header');
    const file = join(dir,'witnesses.json');
    if (existsSync(file)) header.witnesses = JSON.parse(readFileSync(file,'utf8'));
    if (expectedBuild && build !== expectedBuild) throw new Error('build mismatch');
    return {...header,entities:read('entities'),relations:read('relations'),evidence:read('evidence')};
  },
};
