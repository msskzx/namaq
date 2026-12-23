import { readdirSync } from 'node:fs';
import { expect,it } from 'vitest';
import { loadBatch } from '../../../src/lib/history/loadBatch';
import { locate } from '../extraction/historyRecovery';
import leads from '../../../data/graph/readings/history-leads.json';
import { excerptLocation,historyLead } from './entityGaps';

it('distinguishes normalized matches from exact evidence and rejects unrelated text',()=>{
  const citation=readdirSync('data/history/batches').flatMap(d=>loadBatch('data/history/batches/'+d).batch.claims)
    .flatMap(c=>c.citations).find(c=>locate(c)?.exact&&c.excerptArabic.includes(' '))!;
  expect(excerptLocation(citation)).toBe('exact paragraph');
  expect(excerptLocation({...citation,excerptArabic:citation.excerptArabic.replace(' ','   ')})).toBe('normalized page match');
  expect(excerptLocation({...citation,excerptArabic:'unrelated passage'})).toBe('check wording or location');
});

it('binds each new history lead to its original paragraphs without counting a match',()=>{
  expect(leads.length).toBeGreaterThan(0);
  for(const lead of leads){
    const found=historyLead(lead.item);
    expect(found?.readings.length).toBeGreaterThan(0);
    expect(found).not.toHaveProperty('after');
  }
});
