import { parseArgs } from 'node:util';

import { diagnostic,diagnostics,editorialRevision } from './operations';
import { buildArtifacts,tool } from '../build/artifacts';

const scope = {
  source:{type:'string'},domain:{type:'string'},predicate:{type:'string'},unit:{type:'string'},
} as const;

const flag = {type:'boolean'} as const;
const text = {type:'string'} as const;

export async function run(command:string,args:string[]) {
  const [first,...rest] = args;
  if (command!=='ingest') process.env.NAMAQ_OFFLINE='1';
  const flags = args.filter(arg=>arg.startsWith('--')).map(arg=>arg.split('=')[0]);
  if (new Set(flags).size!==flags.length) throw Error('Duplicate graph option');
  if (args.includes('--help')) return help(command);
  if (first?.startsWith('--') && Object.hasOwn(diagnostics[command]??{},first)) {
    if (first==='--identity' && rest.length) throw Error('Unexpected identity options');
    return diagnostic(command,first,rest);
  }
  if (command==='glossary') {
    const {values:v} = parseArgs({args,options:{diff:flag,base:text,generate:flag}});
    if (v.diff||v.base!==undefined) {
      if (!v.diff||!v.base||v.generate) throw Error('Expected --diff --base=REF');
      return (await import('../glossary/diff')).compareRegistry(v.base);
    }
    if (v.generate) return (await import('../glossary/generate')).generateGlossary();
    const {readGraphGlossary} = await import('../glossary/graphGlossary');
    return {...(await import('../../src/lib/glossary/registry')).loadRegistry(), graph:readGraphGlossary()};
  }
  if (command==='validate') {
    const only = first==='--only'?rest[0]:first?.startsWith('--only=')?first.slice(7):undefined;
    if (only!==undefined && only!=='glossary' && only!=='phone') {
      const options = first==='--only'?rest.slice(1):rest;
      const allowed = ['integrity','unsourced'].includes(only)?'--shrink':only==='adhkar'?'--show':undefined;
      if (options.length && (options.length!==1 || !(only==='model'&&!options[0].startsWith('-')||options[0]===allowed)))
        throw Error('Unexpected validation options');
      return diagnostic(command,only,options);
    }
    const {values:v} = parseArgs({args,options:{only:text,source:text}});
    if (v.source!==undefined) {
      if (!v.source||v.only!==undefined) throw Error('Expected a source ID');
      const {loadModel} = await import('../../src/lib/model/load');
      const folders = loadModel('.').filter(f=>f.work.slug===v.source||f.witnesses.some(w=>w.slug===v.source));
      if (!folders.length) throw Error('Unknown source '+v.source);
      (await import('./discovery/plan')).scopes(folders);
    }
    if (v.only==='phone') {
      const result = (await import('./lock')).status();
      if (!result.verified) throw Error(JSON.stringify(result));
      return result;
    }
    const result = (await import('../glossary/validate')).validateGlossary();
    if (!v.only) {
      for (const check of ['model','catalog','integrity']) diagnostic(command,check,[]);
      const graph = await (await import('./assembly/core')).buildHistory();
      (await import('./assembly/package')).verify(graph);
    }
    return result;
  }
  if (command==='review'||command==='approve') {
    const {values:v} = parseArgs({args,options:{type:text,by:text,revision:text,file:text,base:text}});
    if (!v.type) throw Error('Expected --type');
    if (command==='review') {
      if (args.length!==1) throw Error('Unexpected review arguments');
      if (v.type!=='vocabulary') return {type:v.type,revision:editorialRevision(v.type)};
      const {openPackage} = await import('./assembly/package');
      const {jsonWriter} = await import('./writers/json');
      return (await import('./vocabularyReview')).vocabularyReview(openPackage('.cache/graph/research/pages',jsonWriter,'research').graph);
    }
    if (!v.by?.trim()||!v.revision) throw Error('Explicit reviewer and revision required');
    if (v.type==='vocabulary') {
      if (!v.file||!v.base) throw Error('Expected --file and --base');
      (await import('./vocabularyReview')).applyVocabulary(v.file,v.base,v.revision);
    } else {
      if (v.file||v.base||v.revision!==editorialRevision(v.type)) throw Error('Stale or invalid editorial decision');
      diagnostic(command,v.type,[]);
    }
    return {reviewer:v.by,type:v.type,revision:v.revision};
  }
  if (command==='coverage') {
    if (first==='--readings') return (await import('./discovery/coverage')).reportCoverage(rest);
    if (first?.startsWith('--')) {
      const {values:v} = parseArgs({args,options:{base:text,build:text}});
      if (!v.base||!v.build) throw Error('Expected --base and --build');
      args=[v.base,v.build];
    }
    return tool('scripts/graph/evaluation/coverage.ts',args);
  }
  if (command==='export') {
    if (args.includes('--target=phone')) {
      const {values:v} = parseArgs({args,options:{target:text,build:text,writer:text}});
      if (v.target!=='phone'||!v.build||v.writer!=='sqlite') throw Error('Phone requires --build and --writer=sqlite');
      return (await import('../app/buildPhone')).buildPhone(v.build);
    }
    return (await import('./export')).exportGraph(args);
  }
  if (command==='ingest') {
    const {values:v} = parseArgs({args,options:{source:text}});
    if (v.source!==undefined) {
      const {readLock,servedBytes} = await import('../inputs/pinned');
      if (Object.hasOwn(readLock(),v.source)) {
        servedBytes(v.source);
        return {source:v.source,verified:true};
      }
      const {loadModel} = await import('../../src/lib/model/load');
      const folder = loadModel('.').find(f=>f.work.slug===v.source||f.witnesses.some(w=>w.slug===v.source));
      if (!folder) throw Error('Unknown source '+v.source);
      const {scopes} = await import('./discovery/plan');
      return {source:v.source,units:scopes([folder]).length};
    }
    return (await import('../build/fetchInputs')).prepareInputs();
  }
  if (command==='inspect') {
    if (first?.startsWith('--report=')) return diagnostic(command,first.slice(9),rest);
    if (args.length===1&&first.startsWith('--entity=')&&first.length>9)
      return (await import('./inspect')).entityReport(first.slice(9));
    if (args.length!==1||args[0]!=='--status') throw Error('Expected --status');
    return (await import('./lock')).status();
  }
  if (command==='build') {
    if (first?.startsWith('--artifact=')) {
      const name = first.slice(11);
      if (rest.length && !(name==='quran:ayah-quizzes'&&rest.length===1&&rest[0]==='--candidates')) throw Error('Unexpected artifact arguments');
      return buildArtifacts(name,rest);
    }
    if (first==='--mode=recover') return (await import('./assembly/recover')).recover(rest);
    if (first==='--mode=fixture'&&!rest.length) return (await import('./buildFixture')).buildFixture();
    if (first==='--mode=integrate'&&!rest.length) return (await import('./assembly/integrated')).integrate();
    if (first==='--mode=reuse') {
      const {values} = parseArgs({args:rest,options:{pages:flag}});
      const {recovered} = await import('./assembly/reuse');
      return (await import('./assembly/build')).publishGraph(recovered().graph,!!values.pages);
    }
    const {values:v} = parseArgs({args,options:{source:scope.source,domain:scope.domain,target:{type:'string',default:'research'},
      offline:{type:'boolean'},'update-lock':{type:'boolean'},'frozen-lock':{type:'boolean'}}});
    if (v['update-lock']&&v['frozen-lock']) throw Error('Incompatible lock flags');
    if (Object.values(v).includes('')) throw Error('Empty build option');
    (await import('./discovery/request')).checkSavedReadings();
    if (v.target==='research'&&!v['update-lock']&&!v['frozen-lock']&&!v.source&&!v.domain) {
      const {publishGraph} = await import('./assembly/build');
      return publishGraph(await (await import('./assembly/core')).buildHistory(),true);
    }
    if (v.target!=='phone') throw Error('Expected --target=phone for lock or scope options');
    if (v.source!==undefined||v.domain!==undefined) {
      const {loadModel} = await import('../../src/lib/model/load');
      const {loadGlossary} = await import('../../src/lib/glossary/registry');
      if (v.source!==undefined&&!loadModel('.').some(f=>f.work.slug===v.source||f.witnesses.some(w=>w.slug===v.source))) throw Error('Unknown source');
      if (v.domain!==undefined&&!loadGlossary().some(d=>d.domain===v.domain)) throw Error('Unknown domain');
      console.error('Rebuilding all saved readings because the phone requires complete cross-domain links');
    }
    const {beginBuild,lockPath} = await import('./lock');
    (await import('../app/publishPhone')).recoverPhone('.cache/graph/phone',lockPath);
    const finish = beginBuild(v['update-lock']?'update':v['frozen-lock']?'frozen':'local');
    return (await import('../app/buildPhone')).buildPhone(undefined,finish);
  }
  if (command==='extract') {
    if (first==='--discover'&&!rest.length) return (await import('./discovery/discover')).discover();
    if (!args.length||args[0]==='--event-pages'||(args.length===1&&args[0]==='--event-types')) {
      return (await import('./extraction/entry')).extractionPacket(args);
    }
    const {values} = parseArgs({args,options:{...scope,plan:{type:'boolean'},ledger:{type:'string'},save:flag}});
    if (Object.values(values).includes('')) throw Error('Empty extraction option');
    if (values.save && !values.source && !values.unit && !values.domain && !values.predicate)
      throw Error('Choose a reading scope before saving');
    return (await import('./discovery/request')).requestReadings(values);
  }
  throw Error('Unknown graph command '+command);
}

function help(command:string) {
  const options:Record<string,string> = {
    glossary:'[--diff --base=REF | --generate]',
    ingest:'[--source=ID | --pin ID | --shamela ...]',
    extract:'[--plan] [--source=ID] [--domain=ID] [--unit=ID] [--predicate=ID] [--ledger=FILE [--save]] | --discover | --people | --identity | --event-pages VOLUME/PAGE ... | --event-types',
    validate:'[--source=ID] | [--only=glossary|model|catalog|integrity|unsourced|adhkar|sahih|phone]',
    review:'--type=vocabulary|cards|story|compare | --cards | --proposals DIR',
    approve:'--type=vocabulary|cards|story|compare --by=NAME --revision=ID [--file=FILE --base=SHA]',
    build:'--target=research|phone [--offline] [--update-lock | --frozen-lock] [--source=ID] [--domain=ID] | --mode=fixture|recover|integrate|reuse | --artifact=NAME [--candidates]',
    export:'--build=ID --target=research|phone --writer=json|sqlite|neo4j|all',
    coverage:'--base=SHA --build=ID | --readings [--ledger=FILE] | --model UNIT',
    inspect:'--status | --entity=ID | --report=search|sweep|ledger|quotes|story|unsourced|witnesses|roots',
  };
  return 'graph:'+command+' '+options[command];
}

if (process.argv[1]?.endsWith('/cli.ts')) {
  void run(process.argv[2],process.argv.slice(3)).then(result=>{
    if (result!==undefined) console.log(typeof result==='string'?result:JSON.stringify(result,null,2));
  }).catch(error=>{
    console.error(error);
    process.exitCode=1;
  });
}
