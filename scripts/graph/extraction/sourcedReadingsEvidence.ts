import { readFileSync } from 'node:fs';
import places from '../../../data/graph/readings/place-excerpts.json';
import { bookPagesOf, pageOfSpot } from '../../../shared/bookReader';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { surahName } from '../../../shared/quran/surahNames';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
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

function precedingSources(reading: SiyarReading, claim: Span) {
  const pinned = new Set(reading.context);
  const [volume, page] = reading.anchor.split(/\/|-p/);
  const boundary = /^(?:\[|\p{N}+ -|وفيها(?: |:)|وفي سنة )/u;
  if (!('heading' in reading) && boundary.test(letters(claim.passage))) return [];
  const sources: string[] = [];
  for (let i = Number(page); i > 0; i--) {
    const { paragraphs } = eventPassages([volume + '/' + i]);
    const end = i === Number(page) ? paragraphs.findIndex(p => p.anchor === reading.anchor) : paragraphs.length;
    for (const { anchor, text } of paragraphs.slice(0, end).reverse()) {
      const line = letters(text);
      const included = pinned.delete(anchor);
      if (included) sources.push(line);
      if (boundary.test(line)) return sources;
      if (/^و?(?:قال|ذهب|ذكر|روي|يروى|عن) /u.test(line) || printedChain(line)) {
        if (!included) throw Error('Unbound reading context ' + anchor);
        if (!pinned.size) return sources;
      }
    }
  }
  return sources;
}

function printedChain(text: string) {
  if (!/^و?قال |^[^،:]+، انبانا /u.test(text)) return;
  const link = /(?:، عن |: قال |، قال: سمعت )/gu;
  for (const part of text.matchAll(link)) {
    const route = text.slice(0, part.index);
    if (!/^[^،:]+(?:(?:، |: |، قال: )(?:حدثنا|حدثني|اخبرنا|انبانا|عن) [^،:]+)*$/u.test(route)) break;
    const tail = text.slice(part.index + part[0].length);
    const holder = /^([\p{L} ]+?)(?:، قال:| يحدث قال:|:)/u.exec(tail)?.[1];
    if (holder && !holder.endsWith(' قال') && !holder.includes(' يقول ')) return { route, holder };
  }
}

function checkAttribution(reading: SiyarReading, claim: Span) {
  const { holder, route } = reading;
  const basis = letters(reading.basis);
  const prefix = letters(claim.passage.slice(0, claim.start));
  const opening = /(?:^|\s)و(?:قال|ذهب|ذكر|روي|يروى|عن) /u;
  if (opening.test(basis.slice(1))) throw Error('Unbound reading context: multiple accounts');
  const starts = /^و?(?:قال|ذهب|ذكر|روي|يروى|عن) /u.test(basis);
  const lead = prefix.split(/(?=\sو(?:قال|ذهب|ذكر|روي|يروى|عن) )/u).at(-1)!;
  const local = (starts ? basis : lead + basis).trimStart();
  const chain = /^(?:وبه، )?و?(?:قاله?|ذهب|ذكره?|روي|يروى|عن|سمعت|زعم|حدثنا|حدثني|اخبرنا) /u;
  const shortName = /^قال (\p{L}+):/u.exec(local)?.[1];
  const continuation = shortName && route && letters(route).startsWith(shortName + ' ');
  const sources = chain.test(local) && !continuation ? [local] : [local, ...precedingSources(reading, claim)];
  const cue = /(?:^|\s)[وف]?(?:قاله?|ذهب|ذكره?|روي|يروى|عن|سمعت|زعم|حدثنا|حدثني|اخبرنا) $/u;
  const printed = (/^(?:عن|قال) /u.test(basis) && printedChain((lead + basis).trimStart())) ||
    sources.map(printedChain).find(account => account !== undefined);
  if (printed) {
    const path = route && letters(route);
    if (holder && letters(holder) === printed.holder &&
        (path === printed.route || path === printed.route.replace(/^و?قال /u, ''))) return;
    throw Error('Unbound reading context ' + reading.anchor);
  }
  if (!sources.some(text => chain.test(text)) && !route && (!holder || holder === 'الذهبي')) return;
  if (!holder && !route) throw Error('Unbound reading context ' + reading.anchor);
  for (const text of sources) {
    const path = route && letters(route);
    const offset = path ? text.indexOf(path) : 0;
    if (offset < 0 || (path && cutsWord(text, offset, offset + path.length))) continue;
    if (path && !cue.test(text.slice(0, offset)) && !(offset === 0 && chain.test(path))) continue;
    if (!holder) return;
    const name = letters(holder);
    if (!name.trim()) break;
    const at = text.indexOf(name, offset + (path?.length ?? 0));
    if (at < 0 || !cue.test(text.slice(0, at))) continue;
    const after = text.slice(at + name.length);
    if (/^(?:، قال:| يحدث قال:| الى ان|:|$)/u.test(after) && !chain.test(after.replace(/^:\s*/u, ''))) return;
  }
  throw Error('Unbound reading context ' + (holder ?? route));
}

function follows(claim: Span, response: Span) {
  if (response.anchor === claim.anchor) {
    return response.start >= claim.end && !/[^\s\p{P}]/u.test(claim.passage.slice(claim.end, response.start));
  }
  if (/[\p{L}\p{N}]/u.test(claim.passage.slice(claim.end) + response.passage.slice(0, response.start))) return false;
  const [volume, page] = claim.anchor.split(/\/|-p/);
  const pages = [volume + '/' + page];
  if (response.anchor.startsWith(volume + '/' + (Number(page) + 1) + '-p')) pages.push(volume + '/' + (Number(page) + 1));
  const { paragraphs } = eventPassages(pages);
  const index = paragraphs.findIndex(p => p.anchor === claim.anchor);
  return index >= 0 && paragraphs[index + 1]?.anchor === response.anchor;
}

function checkPlace(place: string, phrase: string) {
  const label = places.find(p => p.slug === place)?.name;
  if (!label || !letters(phrase).includes(letters(label))) throw Error('Unbound place ' + place);
}

const localDefinitions = new Map([
  ['المسجد خاصة', 'local-mosque'],
  ['البيت وموضع الطواف', 'local-house-and-tawaf'],
  ['البيت خاصة', 'local-house'],
]);

function checkPlaceName(reading: Extract<ItqanReading, { kind: 'NAME' }>) {
  const { name, basis, place } = reading;
  const definition = letters(basis).split(letters(name) + ' ').at(-1)!.replace(/^وقيل /u, '');
  const local = localDefinitions.get(definition);
  if (!local) return checkPlace(place, basis);
  if (place !== local) throw Error('Unbound place ' + place);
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
    const prefix = passage.slice(passage.lastIndexOf('\n', start - 1) + 1, start);
    const words = basis.split(' ');
    const cues = words.map(letters);
    const said = cues.findIndex(word => word === 'قال' || word === 'قال:');
    const route = cues.slice(0, said);
    const first = route.indexOf('عن');
    let holder: string | undefined;
    let transmitter: string | undefined;
    if (said > 0 && first >= 1 && /^و?(?:اخرج|روى)$/u.test(cues[0])) {
      const end = route.findIndex((word, i) => word === 'عن' || word === 'في' ||
        (word === 'من' && route[i + 1] === 'طريق'));
      if (end > 1) transmitter = words.slice(1, end).join(' ');
      holder = words.slice(route.lastIndexOf('عن') + 1, said).join(' ');
    } else {
      for (const word of [reading.holder, reading.transmitter]) if (word) {
        const range = locate(basis, word);
        if (cutsWord(passage, start + range.start, start + range.end)) throw Error('Missing or ambiguous reading ' + word);
      }
      const reported = cues.indexOf('حكاه');
      if (reported >= 0) {
        transmitter = words.slice(reported + 1).join(' ').replace(/\p{P}+$/u, '');
      } else if (cues[0] === 'واشتهر' && cues[1] === 'عن' && cues.indexOf('القول') > 2) {
        holder = words.slice(2, cues.indexOf('القول')).join(' ');
      } else if (cues[0] === 'وذهب' && cues.indexOf('الى') > 1) {
        holder = words.slice(1, cues.indexOf('الى')).join(' ');
      } else if (cues[0] === 'الاكثرون' && cues[1] === 'على') {
        holder = words[0];
      }
    }
    if (reading.holder !== holder || reading.transmitter !== transmitter) throw Error('Unbound attribution');
    if ('surah' in reading) {
      const heading = passage.lastIndexOf(reading.heading, start);
      if (heading < 0 || !letters(reading.heading).includes(letters(surahName(reading.surah))) ||
          /سُورَةُ [\p{L}\p{M} ]+:/u.test(passage.slice(heading + reading.heading.length, start))) throw Error('Wrong surah heading');
      const afterHeading = prefix === reading.heading + ' ' && /^سُورَةُ [\p{L}\p{M} ]+:$/u.test(reading.heading);
      if ((prefix && !afterHeading) || basis.includes('\n') || (!holder && !transmitter)) {
        throw Error('Unbound attribution');
      }
      if (reading.kind === 'REVEALED_AT' && end < passage.length && passage[end] !== '\n') {
        throw Error('Unbound attribution');
      }
      if (reading.kind === 'REVEALED_AT') {
        const cue = reading.extent === 'halves' ? 'نصفها' : 'مرة';
        for (const [place, phrase] of reading.parts) {
          locate(basis, phrase);
          if (!letters(phrase).includes(cue)) throw Error('Unbound extent ' + reading.extent);
          checkPlace(place, phrase);
        }
      } else if (!words.includes(reading.wording) || !/^(?:مكية|مدنية)$/u.test(letters(reading.wording))) {
        throw Error('Invalid classification ' + reading.wording);
      }
    } else {
      if (!holder && /(?:^| )و?(?:اخرج|روى) /u.test(letters(prefix + basis))) throw Error('Unbound attribution');
      const context = locate(passage, reading.context);
      if (context.start > start || !reading.context.includes(reading.name) ||
          passage.slice(context.start, Math.max(context.end, end)).includes('\n')) throw Error('Missing printed name');
      if (context.start !== start || context.end > end) spans.push(...spansFor(entry, context.start, context.end));
      checkPlaceName(reading);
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

const personCues = new Map(readingDefinitions().filter(d => d.kind === 'vocabulary').map(d =>
  [d.predicate, d.include.map(letters)]));

function checkPredicate(reading: SiyarReading, names: Input['siyar']['eventNames']) {
  const text = letters(reading.basis).replace(/\(\p{N}+\) /gu, '');
  const { kind } = reading;
  if ('source' in reading) {
    if (personCues.get(kind)?.some(cue => text.includes(cue))) return;
    const patterns = {
      PACT_BROTHER: /(?:اخى|واخى) .+ بين|المواخاة/u,
      MILK_SIBLING_OF: /(?:اخ|اخت).+من (?:ال)?رضاع/u,
      NURSED: /ارضعت/u,
      KIN_OF: /(?<!\p{L})[ولف]?(?:عم|خال|سبط|قريب|نسيب)(?:ه|ها|هما)?(?!\p{L})/u,
      PATERNAL_COUSIN: /(?:ابن|ابنة|بنت) عم/u,
      ALLIED_WITH: /حليف|حالف|حلفاء/u,
      MAWLA_OF: /موالي|مولاه|ولاء/u,
      CALLED_TO_ISLAM: /دعا.+ الى الاسلام/u,
    };
    if (patterns[reading.kind].test(text)) return;
  } else {
    const cause = /(?:^|\s)[وف]?(?:ب?سبب|السبب|ادى الى|من اجل|لان|جراء|نتيجة ل)/u.test(text);
    if (kind === 'CAUSED') {
      if (cause) return;
    } else if (kind === 'CAUSE') {
      if (cause || text.includes('لما ' + letters(reading.wording) + ' ')) return;
    } else if ('wording' in reading) {
      const unit = /(?:^|\s)(?:ليلة|ليلتين|ليال\p{L}*|يوم(?:ا|ين|ان)?|ايام\p{L}*|شهر(?:ا|ين|ان)?|اشهر|شهور|سنة|سنتين|سنين|سنوات|عام(?:ا|ين|ان)?|ساعة|ساعات)$/u;
      const value = letters(reading.wording);
      const date = /^(?:على راس |قبل |بعد |سنة |عام |يوم |ليلة |في شهر |في سنة )/u;
      if (kind === 'EVENT_DATE' && date.test(value)) return;
      if (kind === 'OUTCOME' && !date.test(value) && !unit.test(value) &&
          /^(?:ف\p{L}|كانت النتيجة |اسفر |نتج )/u.test(value)) return;
      if (kind === 'DURATION' && unit.test(value) && !date.test(value)) {
        const prefix = text.slice(0, text.indexOf(value)).split(/[،,؛.:]/u).at(-1)!;
        const relative = /(?:^|\s)[وف]?(?:على راس|قبل|بعد)(?: |$)/u;
        if (!relative.test(prefix) && !relative.test(value)) return;
      }
    } else if (kind === 'BEFORE') {
      const governed = (cue: string, id: string) => names[id]?.some(name =>
        text.includes(cue + ' ' + letters(name)));
      if ('earlier' in reading) {
        if (reading.earlier.every(id => governed('بعد', id))) return;
      } else if ('later' in reading) {
        if (governed('قبل', reading.later)) return;
      } else {
        const between = text.slice(text.indexOf(letters(reading.name)) + letters(reading.name).length,
          text.indexOf(letters(reading.targetName)));
        if (governed('قبل', reading.target) ||
            (!cause && !governed('بعد', reading.target) && /(?:ثم |[،,] ف\p{L})/u.test(between))) return;
      }
    } else return;
  }
  throw Error('Unbound predicate ' + kind + ' at ' + reading.anchor);
}

function readingEndpoints(row: SiyarReading) {
  if ('source' in row) return [row.source[0], row.target[0]];
  if ('earlier' in row) return [row.event, 'earlier', ...row.earlier.toSorted()];
  if ('later' in row) return [row.event, 'later', row.later];
  if ('target' in row) return [row.event, 'target', row.target];
  if ('wording' in row) return [row.event, row.wording];
  if ('actions' in row) return [row.event, ...row.actions.map(a =>
    keyOf(a.kind, a.occurrence, a.source.key, 'target' in a ? a.target.key : row.event)).sort()];
  return [row.event];
}

function checkActionRoles(claim: Span, kind: 'SENT' | 'COMMANDED', from: Actor, to: Actor) {
  const text = letters(claim.passage);
  const start = letters(claim.passage.slice(0, claim.start)).length;
  const end = letters(claim.passage.slice(0, claim.end)).length;
  const actor = letters(from.wording);
  const group = letters(to.wording);
  const basis = text.slice(start, end);
  if (kind === 'SENT') {
    if (from.kind === 'GROUP') {
      for (const cue of text.matchAll(/[،,]? (?:بعثوا|ارسلوا) /gu)) {
        const object = cue.index + cue[0].length;
        const party = text.slice(object).split(/[،,.؛]| الى /u)[0];
        if (text.slice(start, cue.index).endsWith(actor) && party === group && object + party.length <= end) return;
      }
    }
    for (const cue of text.matchAll(/(?<!\S)[وف]?(?:بعث|ارسل) /gu)) {
      const afterCue = cue.index + cue[0].length;
      if (cue.index < start || afterCue >= end) continue;
      const clause = text.slice(afterCue).split(/[،,.؛]/u)[0];
      const explicit = /^(.+?) -[^-]+- /u.exec(clause);
      const direct = !explicit && /^(\S+(?: بن \S+)*) (?!من |الى |على |بن |بنت )/u.exec(clause);
      const subject = (direct && direct[1]) || explicit?.[1] || /(?:^|: )(?:ثم )?اقام (.+?)(?: -| بال|،)/u.exec(text.slice(0, cue.index))?.[1];
      const object = clause.slice(direct ? direct[0].length : explicit?.[0].length ?? 0);
      if (actor === subject && (direct || (explicit && from.kind === 'PERSON')) && !object.startsWith('الى ') &&
          (to.kind === 'GROUP' || !/^\S+ من /u.test(object)) &&
          object.split(/ (?:الى|حتى|فامر|على|في|مددا) /u)[0] === group &&
          afterCue + clause.lastIndexOf(group) + group.length <= end) return;
      const party = /^(?:الى .+? )?(\S+ من \S+)(?: (?:الى|حتى) .+)?$/u.exec(object)?.[1];
      if (from.kind === 'PERSON' && actor === subject && to.kind === 'GROUP' && party === group &&
          afterCue + clause.indexOf(party) + party.length <= end) return;
    }
    throw Error('Unbound dispatch ' + actor);
  }
  for (const command of text.matchAll(/(?<!\S)[وف]?امر عليهم ([^،,.؛]+)/gu)) {
    if (command.index < start || command.index + command[0].length > end) continue;
    const party = text.slice(start, command.index).split(': ').at(-1)!.replace(/[.،,]?\s+$/u, '');
    if (to.kind === 'GROUP' && party === group && command[1] === actor) return;
  }
  const direct = basis.replace(/^[وف](?=قاد |امر )/u, '');
  if (direct === 'قاد ' + actor + ' ' + group || direct === 'امر ' + actor + ' على ' + group) return;
  const command = /(?<!\S)(\S+ من \S+)[،,] عليهم ([^،,.؛]+)/u.exec(text) ??
    /(?<!\S)جعل [^،,.؛]+? على (\S+) يوم [^،,.؛]+[،,] وكانوا \S+[،,] ([^،,.؛]+)/u.exec(text);
  if (from.kind === 'PERSON' && to.kind === 'GROUP' && command?.[1] === group && command[2] === actor &&
      command.index >= start && command.index + command[0].length <= end) return;
  throw Error('Unbound command ' + actor);
}

function checkEvent(input: Input['siyar'], reading: Extract<SiyarReading, { event: string }>, claim: Span) {
  const names = input.eventNames;
  if (!names[reading.event]?.includes(reading.name)) throw Error('Unbound event ' + reading.event);
  const targets = 'earlier' in reading ? reading.earlier : 'later' in reading ? [reading.later] :
    'target' in reading ? [reading.target] : [];
  for (const target of targets) {
    if (!names[target]?.some(name => 'targetName' in reading ? name === reading.targetName : reading.basis.includes(name))) {
      throw Error('Unbound event target ' + target);
    }
  }
  if ('wording' in reading && !reading.basis.includes(reading.wording)) throw Error('Missing value ' + reading.wording);
  if ('interval' in reading && reading.interval && !reading.basis.includes(reading.interval)) throw Error('Missing interval');
  if ('targetName' in reading && !reading.basis.includes(reading.targetName)) throw Error('Missing target ' + reading.targetName);
  if (reading.kind === 'ACTION') {
    for (const action of reading.actions) {
      checkActor(input, reading.event, reading.basis, action.source);
      if ('target' in action) {
        checkActor(input, reading.event, reading.basis, action.target);
        checkActionRoles(claim, action.kind, action.source, action.target);
      }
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
    if ('source' in reading) {
      for (const [key, phrase, anchor = reading.anchor] of [reading.source, reading.target]) {
        if (anchor !== reading.anchor && !reading.context?.includes(anchor)) throw Error('Unrelated name anchor ' + anchor);
        checkPerson(input, key, phrase);
        span(anchor, phrase);
      }
      if (reading.kind === 'NURSED') {
        const nurse = letters(reading.source[1]);
        const child = letters(reading.target[1]);
        const introduction = letters(spans[0].passage.slice(0, spans[0].start));
        if (!introduction.includes(nurse + ' مرضعة ') || !letters(reading.basis).startsWith('ارضعت ') ||
            !letters(reading.basis).includes(child)) throw Error('Unbound nursing roles');
      }
      if (reading.response) {
        const { anchor, wording, holder } = reading.response;
        span(anchor, wording);
        const response = spans.at(-1)!;
        const { stance } = reading.response;
        const critic = letters(wording).replace(/[\p{P}\s]+$/gu, '');
        const denial = /^ف?انكر هذا (.+)$/u.exec(critic);
        const bound = stance === 'doubt' ? critic === 'كذا هذا' && holder === 'الذهبي' :
          denial?.[1] === letters(holder);
        if (!bound || cutsWord(response.passage, response.start, response.end)) throw Error('Unbound critic ' + holder);
        if (!follows(spans[0], response)) throw Error('Unrelated response ' + anchor);
      }
    }
    const claim = spans[0];
    if (cutsWord(claim.passage, claim.start, claim.end)) throw Error('Incomplete reading ' + reading.anchor);
    checkAttribution(reading, claim);
    const context = spans.filter(s => !('response' in reading && reading.response && s.anchor !== reading.anchor &&
      s.anchor === reading.response.anchor)).map(s => letters(s.passage)).join('\n');
    for (const word of 'name' in reading ? reading.name.split(' … ') : [reading.cue]) {
      if (word && word !== 'الذهبي' && !context.includes(letters(word))) throw Error('Unbound reading context ' + word);
    }
    if ('event' in reading) checkEvent(input, reading, claim);
    checkPredicate(reading, input.eventNames);
    const id = keyOf('SOURCED_READING', source, reading.anchor, String(spans[0].start), reading.kind,
      ...readingEndpoints(reading));
    return { id, source, reading, spans, ...status };
  });
}

export function readingEvidence(input: unknown) {
  const data = inputSchema.parse(input);
  return [...siyarEvidence(data.siyar), ...itqanEvidence(data.itqan)];
}
