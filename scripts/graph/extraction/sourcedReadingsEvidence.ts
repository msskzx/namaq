import { readFileSync } from 'node:fs';
import places from '../../../data/graph/readings/place-excerpts.json';
import { bookPagesOf, pageOfSpot } from '../../../shared/bookReader';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { surahName } from '../../../shared/quran/surahNames';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical, digest } from '../assembly/records';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { cutsWord } from '../../../src/lib/model/span';
import { eventPassages } from './entry';
import { verifiedPassages } from './eventReadings';
import { inputSchema, type Actor, type Input, type ItqanReading, type ReadingEvidence, type SiyarReading, type Span } from './sourcedReadingsSchema';

function locate(passage: string, phrase: string) {
  const start = passage.indexOf(phrase);
  if (start < 0 || start !== passage.lastIndexOf(phrase)) throw Error('Missing or ambiguous reading ' + phrase);
  return { start, end: start + phrase.length };
}

function letters(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '');
}

function checkPlace(place: string, phrase: string) {
  if (place.startsWith('local-')) return;
  const label = places.find(p => p.slug === place)?.name;
  if (!label || !letters(phrase).includes(letters(label))) throw Error('Unbound place ' + place);
}

function itqanEvidence(input: Input['itqan']): ReadingEvidence[] {
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  if (canonical(input.edition) !== canonical(book.source)) throw Error('Itqan edition changed');
  const entries = headedEntries(book);
  const pages = bookPagesOf(entries, book.breaks);

  function spansFor(entry: number, start: number, end: number) {
    const spans: Span[] = [];
    const last = pageOfSpot(pages, { entry, at: end - 1 });
    for (let i = pageOfSpot(pages, { entry, at: start }); i <= last; i++) {
      const { part, page, slices } = pages[i];
      const slice = slices.find(s => s.entry === entry)!;
      const entryStart = Math.max(start, slice.from);
      const passage = entries[entry].text.slice(entryStart, Math.min(end, slice.to));
      spans.push({ anchor: part + '/' + page, passage, start: 0, end: passage.length, entryStart, hash: input.pins[entry] });
    }
    return spans;
  }

  return input.readings.map((reading: ItqanReading) => {
    const { entry, basis } = reading;
    const passage = entries[entry]?.text;
    const hash = input.pins[entry];
    if (!passage || digest(passage) !== hash) throw Error('Invalid Itqan entry ' + entry);
    const { start, end } = locate(passage, basis);
    const spans = spansFor(entry, start, end);
    for (const word of [reading.holder, reading.transmitter]) if (word) locate(basis, word);
    if ('surah' in reading) {
      const heading = passage.lastIndexOf(reading.heading, start);
      if (heading < 0 || !letters(reading.heading).includes(letters(surahName(reading.surah))) ||
          /سُورَةُ [\p{L}\p{M} ]+:/u.test(passage.slice(heading + reading.heading.length, start))) throw Error('Wrong surah heading');
      if (reading.kind === 'REVEALED_AT') {
        const cue = reading.extent === 'halves' ? 'نصفها' : 'مرة';
        for (const [place, phrase] of reading.parts) {
          locate(basis, phrase);
          if (!letters(phrase).includes(cue)) throw Error('Unbound extent ' + reading.extent);
          checkPlace(place, phrase);
        }
      } else if (!basis.includes(reading.wording)) throw Error('Missing value ' + reading.wording);
    } else {
      const context = locate(passage, reading.context);
      if (context.start > start || !reading.context.includes(reading.name)) throw Error('Missing printed name');
      if (context.start !== start || context.end > end) spans.push(...spansFor(entry, context.start, context.end));
      checkPlace(reading.place, basis);
    }
    const id = keyOf('SOURCED_READING', 'itqan', String(entry), String(start));
    return { id, source: 'itqan', edition: book.source, reading, spans, status: 'DISPUTED' };
  });
}

function checkPerson(input: Input['siyar'], key: string, phrase: string) {
  if (!input.personNames[key]?.includes(phrase)) throw Error('Unknown shared or local person wording ' + key);
}

function checkActor(input: Input['siyar'], event: string, basis: string, actor: Actor) {
  if (!basis.includes(actor.wording)) throw Error('Missing actor ' + actor.wording);
  if (actor.scope === 'shared') {
    if (actor.kind !== 'PERSON' || actor.key.startsWith('local-')) throw Error('Invalid shared actor ' + actor.key);
    return checkPerson(input, actor.key, actor.wording);
  }
  const local = input.eventActors[event]?.[actor.key];
  if (local?.kind !== actor.kind || !local.names.includes(actor.wording)) throw Error('Unbound event actor ' + actor.key);
}

function checkEvent(input: Input['siyar'], reading: Extract<SiyarReading, { event: string }>) {
  const names = input.eventNames;
  if (!names[reading.event]?.includes(reading.name)) throw Error('Unbound event ' + reading.event);
  const targets = 'earlier' in reading ? reading.earlier : 'later' in reading ? [reading.later] :
    'to' in reading ? [reading.to] : [];
  for (const target of targets) {
    if (!names[target]?.some(name => 'target' in reading ? name === reading.target : reading.basis.includes(name))) {
      throw Error('Unbound event target ' + target);
    }
  }
  if ('wording' in reading && !reading.basis.includes(reading.wording)) throw Error('Missing value ' + reading.wording);
  if ('interval' in reading && reading.interval && !reading.basis.includes(reading.interval)) throw Error('Missing interval');
  if ('target' in reading && !reading.basis.includes(reading.target)) throw Error('Missing target ' + reading.target);
  if (reading.kind === 'ACTION') {
    for (const action of reading.actions) {
      checkActor(input, reading.event, reading.basis, action.from);
      if ('to' in action) checkActor(input, reading.event, reading.basis, action.to);
    }
  }
}

function isYearHeading(text: string) {
  return /^\[?(?:ثم دخلت )?(?:السنة|سنة) [^\n]+:\]?$/.test(text) && readYearHeading(text) !== undefined;
}

function inYearChapter(heading: Span, reading: Extract<SiyarReading, { heading: string }>) {
  const { anchor, context = [], attribution, holder } = reading;
  const anchors = [anchor, ...context];
  if (!isYearHeading(heading.passage)) return false;
  const speaker = /^(?:على ما )?(?:زعم|قاله?|ذكره?|روى) ([\p{L} ]+)$/u.exec(letters(attribution))?.[1];
  if (!speaker || (holder && speaker !== letters(holder)) ||
      !/^وفيها(?:[ :،]|$)/u.test(reading.basis) || !letters(reading.basis).includes(letters(reading.name))) {
    throw Error('Missing date context');
  }
  const [volume, first] = heading.anchor.split(/\/|-p/);
  if (anchors.some(anchor => !anchor.startsWith(volume + '/'))) return false;
  const pending = new Set(anchors);
  const last = Math.max(...anchors.map(anchor => Number(anchor.split(/\/|-p/)[1])));
  let started = false;
  let attributed = false;
  let dateContext = false;
  for (let page = Number(first); page <= last; page++) {
    for (const paragraph of eventPassages([volume + '/' + page]).paragraphs) {
      if (!started) {
        started = paragraph.anchor === heading.anchor;
        continue;
      }
      if (isYearHeading(paragraph.text)) return false;
      if (!/^(?:و?قال: )?وفيها(?:[ :،]|$)/u.test(paragraph.text)) attributed = false;
      let cites = false;
      if (context.includes(paragraph.anchor)) {
        const text = paragraph.text;
        for (let start = text.indexOf(attribution); start >= 0; start = text.indexOf(attribution, start + 1)) {
          const end = start + attribution.length;
          if (cutsWord(text, start, end)) continue;
          cites = true;
          if (text[end] === ':') attributed = true;
        }
      }
      if (paragraph.anchor === anchor) dateContext = attributed || cites;
      pending.delete(paragraph.anchor);
      if (!pending.size) {
        if (!dateContext) throw Error('Missing date context');
        return true;
      }
    }
  }
  return false;
}

function siyarEvidence(input: Input['siyar']): ReadingEvidence[] {
  const { source, paragraphs } = verifiedPassages(Object.entries(input.pins).map(([anchor, hash]) => ({ anchor, hash })));
  const byAnchor = new Map(paragraphs.map(p => [p.anchor, p.passage]));
  return input.readings.map(reading => {
    const status = reading.alternative || ('response' in reading && reading.response) ? { status: 'DISPUTED' as const } : {};
    const spans: Span[] = [];
    function span(anchor: string, wording?: string) {
      const passage = byAnchor.get(anchor);
      if (!passage) throw Error('Missing pinned anchor ' + anchor);
      const range = wording ? locate(passage, wording) : { start: 0, end: passage.length };
      spans.push({ anchor, passage, ...range, hash: input.pins[anchor] });
    }
    span(reading.anchor, reading.basis);
    for (const anchor of reading.context ?? []) span(anchor);
    if ('heading' in reading) {
      span(reading.heading);
      if (!inYearChapter(spans.at(-1)!, reading)) throw Error('Wrong year chapter');
    }
    if ('from' in reading) {
      for (const [key, phrase, anchor = reading.anchor] of [reading.from, reading.to]) {
        if (anchor !== reading.anchor && !reading.context?.includes(anchor)) throw Error('Unrelated name anchor ' + anchor);
        checkPerson(input, key, phrase);
        span(anchor, phrase);
      }
      if (reading.response) {
        const { anchor, wording, holder } = reading.response;
        if (holder !== 'الذهبي' && !letters(wording).includes(letters(holder))) throw Error('Unbound critic ' + holder);
        span(anchor, wording);
      }
    }
    const context = spans.filter(s => !('response' in reading && reading.response && s.anchor !== reading.anchor &&
      s.anchor === reading.response.anchor)).map(s => letters(s.passage)).join('\n');
    for (const word of [reading.holder, reading.route, ...('name' in reading ? reading.name.split(' … ') :
      [reading.cue])]) {
      if (word && word !== 'الذهبي' && !context.includes(letters(word))) throw Error('Unbound reading context ' + word);
    }
    if ('event' in reading) checkEvent(input, reading);
    const id = keyOf('SOURCED_READING', source, reading.anchor, String(spans[0].start), reading.kind,
      ...('from' in reading ? [reading.from[0], reading.to[0]] : []));
    return { id, source, reading, spans, ...status };
  });
}

export function readingEvidence(input: unknown) {
  const data = inputSchema.parse(input);
  return [...siyarEvidence(data.siyar), ...itqanEvidence(data.itqan)];
}
