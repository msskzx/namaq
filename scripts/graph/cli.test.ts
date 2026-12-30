import { expect,it } from 'vitest';
import { run } from './cli';

it('refuses mixed lock modes and a second target before starting a writer',async()=>{
  for (const mode of ['recover','reuse'])
    await expect(run('build',['--mode='+mode])).rejects.toThrow(/mode/);
  await expect(run('build',['--target=phone','--update-lock','--frozen-lock'])).rejects.toThrow(/lock flags/);
  await expect(run('build',['--target=phone','--target=research'])).rejects.toThrow(/Duplicate/);
  await expect(run('export',['--target=phone','--writer=json','--build=current'])).rejects.toThrow(/sqlite/);
});

it('requires a named reviewer and a matching decision before applying editorial work',async()=>{
  await expect(run('approve',['--type=story','--revision=old'])).rejects.toThrow(/reviewer/);
  await expect(run('approve',['--type=cards','--revision=old','--by=reader'])).rejects.toThrow(/Stale/);
  await expect(run('build',['--target=phone','--approve'])).rejects.toThrow(/approve/);
});

it('refuses empty and unknown scopes instead of extracting every unit',async()=>{
  await expect(run('extract',['--plan','--source='])).rejects.toThrow(/Empty/);
  await expect(run('extract',['--plan','--domain=unknown'])).rejects.toThrow(/scope/);
});

it('rejects unknown validators, mixed validation scopes and unscoped ledger writes',async()=>{
  for (const args of [['--only','typo'],['--only=integrity','--shrink'],['--only='],['--only=model','--source=one']])
    await expect(run('validate',args)).rejects.toThrow(/validate|validation/);
  await expect(run('extract',['--ledger=file','--save'])).rejects.toThrow(/scope/);
});

it('keeps report destinations away from the verified baseline',async()=>{
  for (const report of ['witnesses','roots','sweep'])
    await expect(run('inspect',['--report='+report,'data/graph.lock.json'])).rejects.toThrow(/report output/);
});

it('rejects a candidate path before any artifact writer runs',async()=>{
  await expect(run('build',['--artifact=quran:ayah-quizzes','--candidates','data/graph.lock.json'])).rejects.toThrow(/artifact arguments/);
});

it('shows the graph definitions alongside the source vocabulary',async()=>{
  const {readGraphGlossary}=await import('../glossary/graphGlossary');
  expect(await run('glossary',[])).toMatchObject({graph:readGraphGlossary(),entries:expect.any(Array)});
});
