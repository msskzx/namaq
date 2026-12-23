import { expect,it } from 'vitest';
import { attributedReports,reportPayload,sahih } from './hadith';
import type { Report } from '../../model/types';

it('preserves anonymous voice, nested chains, gaps, modes and turns without asserting hearing',()=>{
  const report:Report = {unit:'u',id:'r',ordinal:1,voice:'REPORTED_ANONYMOUS',origin:{mention:'a'},chainState:'DEFERRED',
    chain:{elements:[{kind:'GAP'}],tahwil:['t'],branches:[{elements:[{narrator:'n',mode:['s'],modeKey:'heard'}]}]},
    scenes:[{ordinal:1,turns:[{id:'one',ordinal:1,speaker:'n',spans:['s']},{id:'two',ordinal:2,spans:['q']}]}]};
  const result = reportPayload(report,new Map([['n','person']]));
  expect(result.report).toEqual(report);
  expect(result.people).toEqual([{mention:'n',id:'["PERSON","person"]'}]);
  expect(result).not.toHaveProperty('relations');
});

it('resolves a numbered report in each registered witness',()=>{
  for (const book of ['bukhari','muslim'] as const) {
    const report = sahih(book,1);
    expect(report.hadith.routes[0].pages.length).toBeGreaterThan(0);
    expect(report.hadith.routes[0].text.length).toBeGreaterThan(0);
  }
});

it('retains the transmitted speaker and citations from the People witness',async()=>{
  const { peopleFixture } = await import('../../../../scripts/graph/experiments/pilot');
  const { loadModel } = await import('../../model/load');
  const {evidence} = peopleFixture(loadModel('.')).evidence[0];
  const [result] = attributedReports(evidence);
  expect(result.report.origin).toEqual(evidence.statements[0].report.origin);
  expect(result.quotes[0].page).toBe('501');
  expect(result.report.chainState).toBe('DEFERRED');
});
