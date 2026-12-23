import { readFileSync,readdirSync } from 'node:fs';
import { filesIn,readManifest } from '../../build/manifest';
import { loadSourceManifest,sourcesRoot } from '../../../src/lib/history/sourceStore';
import { loadModel } from '../../../src/lib/model/load';
import { digest } from '../assembly/records';
import type { Run } from '../discovery/coverage';

type Page = {key:string;hash:string;length:number};
type Interval = Pick<Page,'key'|'hash'> & {from:number;to:number;outcome:Run['outcome']};

export function progress(pages:Page[],intervals:Interval[]) {
  const read = pages.filter(page=>{
    let end = 0;
    const parts = intervals.filter(i=>i.key===page.key && i.hash===page.hash).sort((a,b)=>a.from-b.from);
    for (const i of parts) {
      if (!Number.isSafeInteger(i.from) || !Number.isSafeInteger(i.to) || i.from<0 || i.from>=i.to ||
          i.from>end || i.to>page.length || !['found','absent'].includes(i.outcome)) return false;
      end = Math.max(end,i.to);
    }
    return page.length>0 && end===page.length;
  }).length;
  return {read,total:pages.length,complete:pages.length>0 && read===pages.length};
}

export function inventory() {
  const expected = new Set<string>();
  const unknown:string[] = [];
  const pages:Page[] = [];
  const unsegmented:string[] = [];
  const folders = loadModel('.');
  for (const slug of readdirSync(sourcesRoot).sort()) {
    const dir = sourcesRoot+'/'+slug;
    const {volumes} = loadSourceManifest('.',slug);
    if (!folders.some(f=>f.witnesses.some(w=>w.slug===slug))) unsegmented.push(slug);
    if (!volumes.length) unknown.push(slug);
    for (const v of volumes) {
      const name = dir+'/v'+v.number;
      if (v.firstPrintedPage==null || v.lastPrintedPage==null) {unknown.push(name);continue;}
      for (let n=v.firstPrintedPage;n<=v.lastPrintedPage;n++) if (!v.skippedPrintedPages?.includes(n)) expected.add(name+'/'+n+'.md');
    }
    for (const key of filesIn(dir).filter(f=>f.endsWith('.md'))) {
      const body = readFileSync(key);
      pages.push({key,hash:digest(body),length:body.toString('utf8').length});
    }
  }
  const mapped = new Set(folders.flatMap(f=>f.units.flatMap(u=>u.spans.map(s=>{
    const witness = f.witnesses.find(w=>w.edition===s.edition)!;
    return sourcesRoot+'/'+witness.slug+'/v'+s.volume+'/'+s.page+(s.layer==='MAIN'?'.md':'.notes.md');
  }))));
  const actual = new Set(pages.map(p=>p.key));
  const manifest = readManifest();
  const registered = ['hadith:sahihayn','quran:mushaf','quran:qiraat','quran:tafsir','lexicon:maqayis','lexicon:mukhtar']
    .map(builder=>({builder,inputs:manifest[builder].pinned,outputs:Object.keys(manifest[builder].outputs).length}));
  return {pages,missing:[...expected].filter(key=>!actual.has(key)),unknown,unsegmented,registered,
    unmapped:[...actual].filter(key=>!mapped.has(key)),expected:expected.size};
}
