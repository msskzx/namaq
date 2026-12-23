import { parseArgs } from 'node:util';

const scope = {
  source:{type:'string'},domain:{type:'string'},predicate:{type:'string'},unit:{type:'string'},
} as const;

async function run(command:string,args:string[]) {
  if (command==='extract') {
    if (args.includes('--help')) return 'graph:extract --plan [--source=ID] [--domain=ID] [--unit=ID] [--predicate=ID] [--ledger=FILE] | --event-pages VOLUME/PAGE ... | --event-types';
    if (!args.length||args[0]==='--event-pages'||(args.length===1&&args[0]==='--event-types')) {
      return (await import('./extraction/entry')).extractionPacket(args);
    }
    const {values} = parseArgs({args,options:{...scope,plan:{type:'boolean'},ledger:{type:'string'}}});
    if (Object.values(values).includes('')) throw Error('Empty extraction option');
    return (await import('./discovery/request')).requestReadings(values);
  }
  throw Error('Unknown graph command '+command);
}

if (process.argv[1]?.endsWith('/cli.ts')) {
  void run(process.argv[2],process.argv.slice(3)).then(result=>{
    console.log(typeof result==='string'?result:JSON.stringify(result,null,2));
  }).catch(error=>{
    console.error(error);
    process.exitCode=1;
  });
}
