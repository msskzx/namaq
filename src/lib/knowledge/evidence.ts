import { sahih,sahihVolume } from './domains/hadith';
import { matchForm } from '../model/span';
import { createHash } from 'node:crypto';
import { loadSourceManifest, sourcesRoot } from '../history/sourceStore';
import { supportedStatements } from '../model/reportJudgment';
import { endpointMentions, standingAgent } from '../model/referents';
import { splitRef } from '../model/refs';
import { locateSpanRecord } from '../model/render';
import { closureOf, type UnitLookup } from '../model/review';
import type { EvidenceRef } from './types';

export const keyOf = (...parts: string[]) => JSON.stringify(parts);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

function one<T>(items: T[], path: string): T {
  if (items.length !== 1) throw new Error(path+' expected one record, found '+items.length);
  return items[0];
}

export function citation(lookup: UnitLookup, owner: string, ref: string, root = '.') {
  const {unit = owner,span} = splitRef(ref);
  const target = lookup(unit);
  const path = owner+' → '+unit+'#'+span;
  if (!target) throw new Error('unknown unit '+path);
  const {folder,file} = target;
  const selector = one(file.spans.filter(s => s.id === span),path);
  const {edition,volume,page,layer} = selector;
  const printing = one(folder.editions.filter(e => e.slug === edition && e.work === folder.work.slug),path+' '+edition);
  const witness = one(folder.witnesses.filter(w => w.edition === edition),path+' witness');
  try {
    const source = loadSourceManifest(root,witness.slug);
    const book=witness.slug==='sahih-al-bukhari'?'bukhari':witness.slug==='sahih-muslim'?'muslim':undefined;
    const numbered=book&&/^h\d+$/.test(page)?book:undefined;
    const hit=locateSpanRecord(folder,selector,root,numbered?()=>({
      body:sahih(numbered,Number(page.slice(1))).hadith.routes.map(route=>route.text).join(' '),notes:null,
    }):undefined);
    const filePath = numbered ? sahihVolume(numbered).path
      : [sourcesRoot,witness.slug,'v'+volume,page+(layer === 'MAIN' ? '.md':'.notes.md')].join('/');
    return {
      id:keyOf('span',unit,span), unit, selector, work:folder.work, printing, witness, volume, page, layer,
      source:{ title:source.title, author:source.author, publisher:source.publisher, host:source.digitalHost,
        url:source.url, filePath, retrievedAt:'retrievedAt' in source ? source.retrievedAt : null },
      metadataGaps:['retrievedAt','url'].filter(field => !Object.hasOwn(source,field)),
      pageHash:sha(hit.body), anchor:keyOf(hit.key,String(hit.start),String(hit.end)),
      raw:hit.body.slice(hit.start,hit.end), rendered:hit.text,
    };
  } catch (error) {
    throw new Error(path+' '+witness.slug+' '+volume+'/'+page+' '+layer+' '+String(error));
  }
}

export class UnresolvedMention extends Error {
  constructor(path:string, readonly reason:'missing attestation'|'unresolved') {
    super(reason+' '+path);
  }
}

export function attestation(lookup: UnitLookup, unit: string, id: string, root = '.', expectedKey?: string) {
  const file = lookup(unit)?.file;
  const path = unit+'#'+id;
  if (!file) throw new Error('unknown unit '+path);
  const mention = one(file.mentions.filter(m => m.id === id),path);
  const quote = citation(lookup,unit,mention.parent,root);
  const needle = matchForm(mention.exact);
  if (!needle || mention.occurrence >= quote.rendered.split(needle).length) throw new Error('missing mention '+path);
  const candidates = file.identifications.filter(i => i.mention === id);
  const standing = candidates.length ? undefined : standingAgent(mention.exact);
  const usable = candidates.filter(i => i.status !== 'REJECTED');
  if (!standing && usable.length !== 1) throw new UnresolvedMention(path,'unresolved');
  const identification = standing ? undefined : usable[0];
  const agent = standing ?? identification?.agent;
  const event = identification?.event;
  const place = identification?.place;
  const ayat = identification?.ayat;
  if ([agent,event,place,ayat].filter(Boolean).length !== 1 || (!standing && !identification?.basis.length)) throw new UnresolvedMention(path,'missing attestation');
  const key = agent ? keyOf('PERSON',agent) : ayat ? keyOf(ayat.includes('-') ? 'AYAT' : 'AYAH',ayat) : place ? keyOf('PLACE',place) : keyOf('EVENT',event!);
  if (expectedKey !== undefined && key !== expectedKey) throw new Error('wrong identity '+path);
  return { id:keyOf('mention',unit,id), key, mention, quote, identification, standing,
    basis:identification?.basis.map(b => citation(lookup,unit,b.span,root)) ?? [] };
}

type Citation = ReturnType<typeof citation>;

export function citedSpans(unit: string, citations: Citation[], quotes: Citation[]) {
  return (id: string) => {
    const citation = citations.find(c => c.unit === unit && c.selector.id === id);
    if (!citation) return false;
    const [page, start, end] = JSON.parse(citation.anchor);
    return quotes.some(q => {
      const [key, from, to] = JSON.parse(q.anchor);
      return key === page && Number(from) <= Number(start) && Number(end) <= Number(to);
    });
  };
}

export function resolveEvidence(ref: EvidenceRef, lookup: UnitLookup, root = '.') {
  const {unit} = ref;
  const file = lookup(unit)?.file;
  const path = unit+'#'+ref.assertion;
  if (!file) throw new Error('unknown unit '+path);
  const assertion = one(file.assertions.filter(a => a.id === ref.assertion),path);
  if (assertion.predicate !== ref.predicate) throw new Error('wrong predicate '+path);
  if (assertion.status === 'REJECTED' || !assertion.restsOn.length) throw new Error('unsupported assertion '+path);
  const subject = attestation(lookup,unit,assertion.subject,root);
  const value = assertion.value;
  const object = 'object' in value ? attestation(lookup,unit,value.object,root) : undefined;
  if ((ref.from && ref.from !== subject.key) || (ref.to && ref.to !== object?.key)) throw new Error('wrong endpoint '+path);
  const quote = (id: string) => citation(lookup,unit,id,root);
  const statementOf = (id: string) => {
    const statement = one(file.statements.filter(s => s.id === id),path+' statement '+id);
    const report = one(file.reports.filter(r => r.id === statement.report),path+' report '+statement.report);
    if (!statement.spans.length || report.unit !== unit) throw new Error('invalid statement '+path+' '+id);
    return { statement, report, quotes:statement.spans.map(quote) };
  };
  const closure = closureOf(file,assertion,[],lookup,root);
  const judgments = closure.reportJudgments;
  const supported = supportedStatements(assertion, judgments ?? []);
  const statements = (supported.length ? supported : assertion.restsOn).map(statementOf);
  const withheld = supported.length ? assertion.restsOn.filter(id => !supported.includes(id)) : [];
  const refs = new Set(closure.spans.map(s => s.id));
  if ('parsed' in value && value.decadeFrom) refs.add(value.decadeFrom);
  if ('object' in value && value.word) refs.add(value.word.span);
  for (const i of closure.identifications) for (const b of i.basis) refs.add(b.span);
  const citations = [...refs].map(quote);
  for (const link of closure.foreign) for (const span of link.linkSpans) citations.push(citation(lookup,link.unit,span.id,root));
  const covered = citedSpans(unit, citations, statements.flatMap(s => s.quotes));
  function surviving(id: string) {
    const matches = endpointMentions(closure, id).filter(m => covered(m.parent));
    return matches.find(m => m.id === id) ?? matches[0];
  }
  function endpoint(original: ReturnType<typeof attestation>) {
    if (!withheld.length) return original;
    const current = surviving(original.mention.id);
    return current && current.id !== original.mention.id
      ? attestation(lookup, unit, current.id, root, original.key) : original;
  }
  const beside = withheld.length && 'object' in value && value.with ? surviving(value.with) : undefined;
  return { id:keyOf('assertion',unit,assertion.id), unit:file.unit, assertion,
    subject:endpoint(subject), object:object && endpoint(object), statements,
    ...(beside && { beside }),
    ...(withheld.length && { withheldStatements: withheld.map(statementOf) }),
    ...(judgments && { reportJudgments: judgments.map(j => ({ ...j, verdict: statementOf(j.judgment),
      affected: j.matched.map(statementOf) })) }),
    ...(assertion.counterEvidence && { counterEvidence: assertion.counterEvidence.map(statementOf) }),
    ...(assertion.rejectedBy && { judgments:assertion.rejectedBy.map(statementOf) }),
    mentions:closure.mentions, identifications:closure.identifications, standing:closure.standing,
    foreignLinks:closure.foreign.map(f => ({unit:f.unit,links:f.links})), citations };
}

export type Evidence = ReturnType<typeof resolveEvidence>;
