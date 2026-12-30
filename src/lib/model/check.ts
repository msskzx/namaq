// docs/plans/data-model/plan.md, sections 2.3 to 2.7
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { graphGlossary } from '../../../shared/graphGlossary';
import { unitEndpoints } from '../glossary/capabilities';
import { predicateMetadata } from '../glossary/generated';
import { loadSourceManifest, sourcesRoot } from '../history/sourceStore';
import { ayatIn } from './ayat';
import { numberReader, isCount, readYearHeading } from './dateReader';
import { kinKindOf } from './kin';
import { locateSpanRecord, runsOn } from './render';
import { modeKeyOf, NO_MODE } from './modes';
import { holds, splitRef } from './refs';
import { HARAKAT, matchForm } from './span';
import { saysExpedition } from './eventKind';
import { validateJudgments } from './reportJudgment';
import { endpointMentions, standingAgent } from './referents';
import { eventKinds, isAyahTie, isFate, isPlaceTie, type Chain, type StatementRole, type UnitFile, type Voice, type WorkFolder } from './types';

type Placed = ReturnType<typeof locateSpanRecord>;
const OPPONENTS = /مشرك|قريش|قومه/;
const KILLED = /قتل|قتيل|استشهد|شهيد/;

const rolesByVoice: Record<Voice, StatementRole[]> = {
  AUTHOR: ['AUTHOR_REPORT', 'AUTHOR_SYNTHESIS'],
  TRANSMITTED: ['TRANSMITTED'],
  REPORTED_ANONYMOUS: ['TRANSMITTED'],
  EDITOR_NOTE: ['EDITOR_ANALYSIS'],
};

const TRANSMISSION_OPENING = /^و?(روى|قال|حدث|عن|قيل)(?=[\s:،]|$)/u;

function checkUnit(
  folder: WorkFolder,
  file: UnitFile,
  root: string,
  issues: string[],
  units: Map<string, { folder: WorkFolder; file: UnitFile }>,
  events?: ReadonlySet<string>,
  places?: ReadonlySet<string>,
) {
  const where = `${folder.work.slug}/${file.unit.id}`;
  const fail = (message: string) => issues.push(`${where}: ${message}`);
  const oneOf = (owner: string, value: unknown, list: readonly string[]) => {
    if (!list.includes(value as string))
      fail(`${owner}: "${String(value)}" is not one of ${list.join(', ')}`);
  };

  const ids = new Set<string>();
  const all = [
    ...file.spans,
    ...file.reports,
    ...file.statements,
    ...file.mentions,
    ...file.identifications,
    ...file.assertions,
    ...(file.sharhLinks ?? []),
    ...(file.eventLinks ?? []),
    ...file.reports.flatMap((r) => (r.scenes ?? []).flatMap((sc) => sc.turns)),
  ];
  for (const { id } of all) {
    if (ids.has(id)) fail(`duplicate id ${id}`);
    ids.add(id);
  }

  if (file.unit.work !== folder.work.slug) fail(`unit names work "${file.unit.work}"`);

  const declaredVolumes = new Map<string, number[] | undefined>();
  const rendered = new Map<string, string>();
  const placed = new Map<string, Placed>();
  const layerOf = new Map(file.spans.map((s) => [s.id, s.layer]));
  for (const span of file.spans) {
    const witness = folder.witnesses.find((w) => w.edition === span.edition);
    if (witness) {
      if (!declaredVolumes.has(witness.slug)) {
        declaredVolumes.set(
          witness.slug,
          existsSync(join(root, sourcesRoot, witness.slug, 'source.json'))
            ? loadSourceManifest(root, witness.slug).volumes.map((v) => v.number)
            : undefined,
        );
      }
      const declared = declaredVolumes.get(witness.slug);
      if (declared && !declared.includes(span.volume)) {
        fail(`span ${span.id}: volume ${span.volume} is not declared by source ${witness.slug}`);
      }
    }
    try {
      const found = locateSpanRecord(folder, span, root);
      rendered.set(span.id, found.text);
      placed.set(span.id, found);
    } catch (error) {
      fail(`span ${span.id}: ${(error as Error).message}`);
    }
  }

  const spanIds = new Set(file.spans.map((s) => s.id));
  const mentionIds = new Set(file.mentions.map((m) => m.id));
  const statementIds = new Set(file.statements.map((s) => s.id));
  const reportById = new Map(file.reports.map((r) => [r.id, r]));
  const needSpan = (owner: string, id: string) => {
    if (!spanIds.has(id)) fail(`${owner}: unknown span ${id}`);
  };

  for (const mention of file.mentions) {
    const owner = `mention ${mention.id}`;
    needSpan(owner, mention.parent);
    const needle = matchForm(mention.exact ?? '');
    if (!needle) {
      fail(`${owner}: empty quote`);
      continue;
    }
    const text = rendered.get(mention.parent);
    if (text === undefined) continue;
    const count = text.split(needle).length - 1;
    if (mention.occurrence > count) {
      fail(`${owner}: "${mention.exact}" occurs ${count} times in its parent span`);
    }
  }

  const within = (inner: string, outers: string[]) => {
    const a = placed.get(inner);
    return outers.some((id) => {
      const b = placed.get(id);
      return a && b && a.key === b.key && a.start >= b.start && a.end <= b.end;
    });
  };

  for (const report of file.reports) {
    const owner = `report ${report.id}`;
    if (report.unit !== file.unit.id) fail(`${owner}: names unit "${report.unit}"`);
    if (report.voice === 'AUTHOR') {
      if (!report.voiceBasis) fail(`${owner}: AUTHOR voice needs a voiceBasis`);
      else needSpan(owner, report.voiceBasis);
    }
    for (const id of report.frame ?? []) needSpan(owner, id);
    if (report.isnadSpan) needSpan(owner, report.isnadSpan);
    if ('workAuthor' in report.origin && report.voice !== 'AUTHOR') {
      fail(`${owner}: only an AUTHOR report may name the work author as origin`);
    }
    if ('workEditor' in report.origin !== (report.voice === 'EDITOR_NOTE')) {
      fail(`${owner}: an EDITOR_NOTE report, and only it, has the work's editor as origin`);
    }
    if ('mention' in report.origin && !mentionIds.has(report.origin.mention)) {
      fail(`${owner}: unknown origin mention ${report.origin.mention}`);
    }
    if (report.voice === 'TRANSMITTED' && report.chainState === 'COMPLETE' && !report.chain) {
      fail(`${owner}: a COMPLETE transmitted report needs a chain`);
    }
    if (report.chainState === 'DEFERRED' && report.chain) {
      fail(`${owner}: a DEFERRED report has no chain yet`);
    }
    if (report.chain) {
      const chainOwner = `${owner} chain`;
      if (report.voice !== 'TRANSMITTED')
        fail(`${chainOwner}: only a TRANSMITTED report has a chain`);
      if (!report.isnadSpan) fail(`${chainOwner}: a chain needs the report's isnadSpan`);
      const inIsnad = (id: string) =>
        !report.isnadSpan || !placed.has(id) || within(id, [report.isnadSpan]);
      const position = (mentionId: string): [number, number] | undefined => {
        const mention = file.mentions.find((m) => m.id === mentionId);
        const at = mention && placed.get(mention.parent);
        const text = mention && rendered.get(mention.parent);
        if (!mention || !at || text === undefined) return undefined;
        const needle = matchForm(mention.exact);
        let index = -1;
        for (let n = 0; n < mention.occurrence; n += 1) index = text.indexOf(needle, index + 1);
        return [at.start, index];
      };
      const ascending = (a: [number, number], b: [number, number]) =>
        a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
      let linksWalked = 0;
      const walk = (chain: Chain) => {
        const branches = chain.branches ?? [];
        if (chain.elements.length === 0 && branches.length < 2) {
          fail(`${chainOwner}: a chain needs links, or two branches`);
        }
        if (branches.length > 0 && (chain.tahwil ?? []).length === 0) {
          fail(`${chainOwner}: branches need the tahwil span that marks them`);
        }
        for (const id of chain.tahwil ?? []) {
          needSpan(chainOwner, id);
          if (!inIsnad(id)) fail(`${chainOwner}: span ${id} is outside the isnad`);
        }
        const seen = new Set<string>();
        let lastNarrator: [number, number] | undefined;
        let lastMode: number | undefined;
        for (const element of chain.elements) {
          if ('kind' in element) {
            for (const id of element.marker ?? []) needSpan(chainOwner, id);
            continue;
          }
          if (!mentionIds.has(element.narrator)) {
            fail(`${chainOwner}: unknown narrator ${element.narrator}`);
          } else {
            if (seen.has(element.narrator))
              fail(`${chainOwner}: ${element.narrator} appears twice in one route`);
            seen.add(element.narrator);
            const parent = file.mentions.find((m) => m.id === element.narrator)!.parent;
            if (placed.has(parent) && report.isnadSpan && !within(parent, [report.isnadSpan])) {
              fail(`${chainOwner}: narrator ${element.narrator} is named outside the isnad`);
            }
            const now = position(element.narrator);
            if (now && lastNarrator && !ascending(lastNarrator, now)) {
              fail(`${chainOwner}: narrator ${element.narrator} is out of reading order`);
            }
            lastNarrator = now ?? lastNarrator;
          }
          // The edition prints no formula before this narrator (Muslim 8 opens
          // «أَبُو خَيْثَمَةَ» with nothing before it): the link says so with
          // modeKey 'none' and no span, and nothing else may be left empty.
          // Only the isnad's first link can open on a bare name.
          const first = linksWalked++ === 0;
          if (element.modeKey === NO_MODE) {
            if (element.mode.length > 0) fail(`${chainOwner}: a link with no printed formula has a mode span`);
            if (!first) fail(`${chainOwner}: only the isnad's first link may have no printed formula`);
            continue;
          }
          if (element.mode.length === 0) fail(`${chainOwner}: a link has no mode span`);
          for (const id of element.mode) {
            needSpan(chainOwner, id);
            if (!inIsnad(id)) fail(`${chainOwner}: span ${id} is outside the isnad`);
          }
          const modeStart = placed.get(element.mode[0] ?? '')?.start;
          if (modeStart !== undefined && lastMode !== undefined && modeStart <= lastMode) {
            fail(`${chainOwner}: the formula of ${element.narrator} is out of reading order`);
          }
          lastMode = modeStart ?? lastMode;
          const printed = element.mode.map((id) => rendered.get(id) ?? '').join(' ');
          const key = modeKeyOf(printed);
          if (key === undefined) {
            fail(`${chainOwner}: no mode key for the printed formula "${printed}"`);
          } else if (key !== element.modeKey) {
            fail(
              `${chainOwner}: mode key ${element.modeKey} does not match the printed "${printed}" (${key})`,
            );
          }
        }
        for (const branch of branches) walk(branch);
      };
      walk(report.chain);
    }
  }

  for (const statement of file.statements) {
    const owner = `statement ${statement.id}`;
    const report = reportById.get(statement.report);
    if (!report) fail(`${owner}: unknown report ${statement.report}`);
    else if (rolesByVoice[report.voice]?.includes(statement.role) === false) {
      fail(`${owner}: role ${statement.role} does not fit ${report.voice}`);
    }
    if (statement.spans.length === 0) fail(`${owner}: no spans`);
    if (new Set(statement.spans).size !== statement.spans.length) fail(`${owner}: repeats a span`);
    for (const id of statement.spans) needSpan(owner, id);
    const opening = rendered.get(statement.spans[0])?.replace(HARAKAT, '');
    if (report?.voice === 'AUTHOR' && opening && TRANSMISSION_OPENING.test(opening)) {
      fail(`${owner}: an AUTHOR statement opens with a transmission formula`);
    }
    if (file.unit.bounds && report?.voice === 'AUTHOR' && statement.spans.some((id) => /^\[[^\]]*\]$/.test(rendered.get(id) ?? ''))) {
      fail(`${owner}: a heading in square brackets is the editor's, not the author's`);
    }
  }

  for (const report of file.reports) {
    const turnById = new Map<string, { spans: string[]; scene: number }>();
    const sceneOrdinals = (report.scenes ?? []).map((scene) => scene.ordinal);
    if (sceneOrdinals.some((o, i) => o !== i + 1)) {
      fail(`report ${report.id}: scene ordinals must run 1, 2, 3...`);
    }
    const statementSpans = file.statements
      .filter((s) => s.report === report.id)
      .flatMap((s) => s.spans);
    for (const scene of report.scenes ?? []) {
      for (const turn of scene.turns) {
        const owner = `turn ${turn.id} of report ${report.id}`;
        turnById.set(turn.id, { spans: turn.spans, scene: scene.ordinal });
        if (turn.spans.length === 0) fail(`${owner}: no spans`);
        for (const id of turn.spans) {
          needSpan(owner, id);
          if (placed.has(id) && !within(id, statementSpans)) {
            fail(`${owner}: span ${id} is outside the report's statements`);
          }
        }
        for (const id of [turn.speaker, turn.addressee]) {
          if (id !== undefined && !mentionIds.has(id)) fail(`${owner}: unknown mention ${id}`);
        }
      }
      const ordinals = scene.turns.map((t) => t.ordinal);
      if (ordinals.some((o, i) => o !== i + 1)) {
        fail(`report ${report.id} scene ${scene.ordinal}: turn ordinals must run 1, 2, 3...`);
      }
    }
    for (const scene of report.scenes ?? []) {
      if (scene.inTurn === undefined) continue;
      const outer = turnById.get(scene.inTurn);
      if (!outer || outer.scene >= scene.ordinal) {
        fail(
          `report ${report.id} scene ${scene.ordinal}: inTurn must name a turn of an earlier scene`,
        );
      } else {
        for (const turn of scene.turns) {
          for (const id of turn.spans) {
            if (placed.has(id) && !within(id, outer.spans)) {
              fail(`turn ${turn.id}: span ${id} is outside the turn it is quoted in`);
            }
          }
        }
      }
    }
  }

  const checkForeignBasis = (
    owner: string,
    foreignId: string,
    spanId: string,
    role: string,
    mention: { exact: string; parent: string } | undefined,
  ) => {
    const target = units.get(foreignId);
    const foreignSpan = target?.file.spans.find((s) => s.id === spanId);
    if (!target || !foreignSpan) {
      fail(`${owner}: unknown span ${foreignId}#${spanId}`);
      return;
    }
    const genre = target.folder.work.genre;
    if (role === 'COMMENTATOR_NOTE') {
      if (genre !== 'SHARH') fail(`${owner}: a COMMENTATOR_NOTE basis must be in a SHARH work`);
      if (!target.file.sharhLinks?.some((l) => l.explains === file.unit.id)) {
        fail(`${owner}: ${foreignId} has no sharh link to ${file.unit.id}`);
      }
    } else if (role === 'RIJAL_ENTRY') {
      if (genre !== 'TARAJEM') fail(`${owner}: a RIJAL_ENTRY basis must be in a TARAJEM work`);
    } else {
      fail(`${owner}: only a COMMENTATOR_NOTE or RIJAL_ENTRY basis may be in another unit`);
    }
    try {
      const text = locateSpanRecord(target.folder, foreignSpan, root).text;
      if (
        mention &&
        ((foreignId === file.unit.id && spanId === mention.parent) ||
          text === rendered.get(mention.parent))
      ) {
        fail(`${owner}: the mention's own span is not a basis`);
      }
      if (
        mention &&
        !text.replace(HARAKAT, '').includes(matchForm(mention.exact).replace(HARAKAT, ''))
      ) {
        fail(`${owner}: ${foreignId}#${spanId} does not name "${mention.exact}"`);
      }
    } catch (error) {
      fail(`${owner}: ${foreignId}#${spanId}: ${(error as Error).message}`);
    }
  };

  for (const identification of file.identifications) {
    const owner = `identification ${identification.id}`;
    const mention = file.mentions.find((m) => m.id === identification.mention);
    if (!mention) fail(`${owner}: unknown mention`);
    const targets = [identification.agent, identification.event, identification.place, identification.ayat].filter((t) => t !== undefined);
    const target = targets[0];
    if (targets.length > 1) fail(`${owner}: names more than one of an agent, an event, a place and an ayah`);
    else if (!target?.trim()) fail(`${owner}: no agent, event, place or ayah`);
    if (identification.place !== undefined && !places?.has(identification.place)) {
      fail(`${owner}: no place "${identification.place}" in the catalog`);
    }
    if (identification.event !== undefined && !events?.has(identification.event)) {
      fail(`${owner}: no battle or event "${identification.event}" in the catalog`);
    }
    if (identification.ayat !== undefined && !ayatIn(identification.ayat)) fail(`${owner}: ${identification.ayat} is not in the mushaf`);
    const twin = file.identifications.find(
      (i) =>
        i.id < identification.id &&
        i.mention === identification.mention &&
        i.agent === identification.agent &&
        i.event === identification.event &&
        i.place === identification.place &&
        i.ayat === identification.ayat &&
        i.status !== 'REJECTED' &&
        identification.status !== 'REJECTED',
    );
    if (twin)
      fail(`${owner}: ${twin.id} already identifies this mention as ${target}`);
    if (identification.basis.length === 0) fail(`${owner}: no basis`);
    for (const { span: ref, role } of identification.basis) {
      const { unit: foreignId, span } = splitRef(ref);
      if (foreignId !== undefined) {
        checkForeignBasis(owner, foreignId, span, role, mention);
        continue;
      }
      needSpan(owner, span);
      if (role === 'VERSE_REFERENCE') {
        if (!identification.ayat || !mention || !file.assertions.some(a => a.subject === mention.id &&
          a.predicate === 'REVEALED_ABOUT' && a.restsOn.some(id => file.statements.some(st => st.id === id && within(span, st.spans)))))
          fail(`${owner}: expected a verse reference in the cited statement`);
        continue;
      }
      if (role === 'EDITOR_NOTE' && layerOf.get(span) !== 'NOTES') {
        fail(`${owner}: an EDITOR_NOTE basis must be a notes-layer span`);
      }
      if (
        mention &&
        (span === mention.parent || rendered.get(span) === rendered.get(mention.parent))
      ) {
        fail(`${owner}: the mention's own span is not a basis`);
      }
    }
  }

  const placesOf = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const span = file.spans.find((each) => each.id === id);
      const found = placed.get(id);
      return span && found ? [{ ...found, volume: span.volume, page: Number(span.page) }] : [];
    });
  /** The statements a fact rests on that say none of it (or do not name this end of it), alone or run on with one of the same report. */
  const silentOn = (assertion: UnitFile['assertions'][number], end?: string) => {
    const { value } = assertion;
    const endpoint = 'object' in value ? end ?? value.object : undefined;
    const mentions = endpoint === undefined ? [] : (assertion.supportRoutes?.length ?? 0) > 1
      ? endpointMentions(file, endpoint)
      : file.mentions.filter(m => m.id === endpoint);
    const references = assertion.predicate === 'REVEALED_ABOUT' && end === undefined
      ? file.identifications.filter(i => i.mention === assertion.subject && i.status !== 'REJECTED')
        .flatMap(i => i.basis.filter(b => b.role === 'VERSE_REFERENCE').map(b => b.span))
      : [];
    const said = placesOf([
      ...('spans' in value ? value.spans : []),
      ...('yearFrom' in value && value.yearFrom ? [value.yearFrom] : []),
      ...mentions.map(m => m.parent),
      ...references,
    ]);
    const held = file.statements
      .filter((statement) => assertion.restsOn.includes(statement.id))
      .map((statement) => {
        const places = placesOf(statement.spans);
        return { statement, places, says: said.some((part) => places.some((place) => holds(place, part))) };
      });
    const oneSaying = (a: (typeof held)[number], b: (typeof held)[number]) =>
      a.statement.report === b.statement.report && a.places.some((x) => b.places.some((y) => runsOn(x, y) || runsOn(y, x)));
    return held.filter((each) => !each.says && !held.some((other) => other.says && oneSaying(each, other))).map(({ statement }) => statement.id);
  };

  for (const assertion of file.assertions) {
    const owner = `assertion ${assertion.id}`;
    if (!mentionIds.has(assertion.subject)) fail(`${owner}: unknown subject`);
    if (assertion.restsOn.length === 0) {
      fail(`${owner}: rests on no statement`);
    }
    for (const id of assertion.restsOn) {
      if (!statementIds.has(id)) fail(`${owner}: unknown statement ${id}`);
    }
    if (assertion.counterEvidence) {
      if (assertion.status !== 'DISPUTED') fail(`${owner}: counterEvidence requires a disputed reading`);
      const seen = new Set(assertion.restsOn);
      for (const id of assertion.counterEvidence) {
        if (!statementIds.has(id)) fail(`${owner}: unknown counterEvidence statement ${id}`);
        if (seen.has(id)) fail(`${owner}: repeated counterEvidence statement ${id}`);
        seen.add(id);
      }
    }
    const { value } = assertion;
    const definition = predicateMetadata[assertion.predicate];
    const qualifiers: readonly string[] = definition.kind === 'relation' ? definition.qualifiers : [];
    if (isFate(assertion.predicate) && !('object' in value && value.said)) fail(`${owner}: ${assertion.predicate} keeps the book's word for it (said)`);
    if (assertion.predicate === 'ORIGIN' && !('object' in value && value.said)) fail(`${owner}: ORIGIN keeps the book's word for it (said)`);
    if ('object' in value && value.said !== undefined) {
      needSpan(owner, value.said);
      const [word] = placesOf([value.said]);
      const quoted = placesOf(file.statements.filter((statement) => assertion.restsOn.includes(statement.id)).flatMap((statement) => statement.spans));
      if (!qualifiers.includes('said'))
        fail(`${owner}: only a fate, an absence, an origin or a distance keeps a word (said)`);
      if (word && !quoted.some((place) => holds(place, word))) fail(`${owner}: its word (said) is not in a statement it rests on`);
      if (word && assertion.predicate === 'KILLED_IN' && !KILLED.test(word.text.replace(HARAKAT, ''))) fail(`${owner}: «${word.text}» does not say he was killed`);
    }
    if (assertion.predicate === 'ABOUT_AYAH') {
      if (!('classified' in value)) fail(`${owner}: ${assertion.predicate} needs its ayah as classified surah:ayah`);
      else if (!isAyah(value.classified)) fail(`${owner}: ${value.classified} is not an ayah of the mushaf`);
    }
    if ('object' in value) {
      const {target} = unitEndpoints(definition);
      const candidates = file.identifications.filter(i => i.mention === value.object);
      const named = candidates.filter(i => i.status !== 'REJECTED');
      const person = candidates.length ? named.some(i => i.agent) : standingAgent(file.mentions.find(m => m.id === value.object)?.exact ?? '');
      const takes = target.includes('PERSON') && person ? 'agent' : target.includes('PLACE') ? 'place' : target.includes('EVENT') ? 'event' : 'agent';
      const wrong = (['agent', 'event', 'place', 'ayat'] as const).find((kind) => kind !== takes && named.some((i) => i[kind] !== undefined));
      if (wrong) fail(`${owner}: the object of ${assertion.predicate} must be identified as ${takes}, not ${wrong}`);
      if (takes === 'place' && !named.some((i) => i.place !== undefined)) fail(`${owner}: its object is not identified as a place`);
      if (isAyahTie(assertion.predicate) && takes === 'event' && !named.some((i) => i.event !== undefined)) fail(`${owner}: its object is not identified as an event`);
    }
    const roleOwners: Readonly<Record<string,string>> | undefined = 'roleOwners' in definition ? definition.roleOwners : undefined;
    const roles: readonly string[] = roleOwners ? Object.keys(roleOwners) : 'roles' in definition ? definition.roles : [];
    if (assertion.role ? !roles.includes(assertion.role) : roles.length && !roleOwners)
      fail(`${owner}: invalid role for ${assertion.predicate}`);
    if ('values' in definition) {
      if (!('classified' in value)) fail(`${owner}: ${assertion.predicate} needs a classified value`);
      else oneOf(`${owner} ${assertion.predicate}`, value.classified, definition.values);
    }
    const {source} = unitEndpoints(definition);
    if (!source.length) fail(`${owner}: ${assertion.predicate} is a graph reading, not a saved unit assertion`);
    const ofEvent = roleOwners ? roleOwners[assertion.role ?? ''] === 'EVENT' : source.includes('EVENT');
    if (assertion.predicate === 'TYPE' && 'classified' in value) {
      const ownerKind = ofEvent ? 'EVENT' : 'PERSON';
      if (!Object.hasOwn(graphGlossary.kinds[ownerKind].types, value.classified))
        fail(`${owner}: invalid ${ownerKind} type ${value.classified}`);
    }
    const subjects = file.identifications.filter((i) => i.mention === assertion.subject && i.status !== 'REJECTED');
    if (!source.includes('PLACE') && subjects.some((i) => i.place !== undefined)) fail(`${owner}: the subject is identified as a place`);
    if (source.length === 1 && source[0] === 'PLACE' && !subjects.some((i) => i.place !== undefined))
      fail(`${owner}: ${assertion.predicate} needs a subject identified as a place`);
    if (!ofEvent && subjects.some((i) => i.event !== undefined)) fail(`${owner}: the subject is identified as an event`);
    if (ofEvent && !subjects.some((i) => i.event !== undefined)) fail(`${owner}: ${assertion.predicate} needs a subject identified as an event`);
    const ofAyah = isAyahTie(assertion.predicate);
    if (!ofAyah && subjects.some((i) => i.ayat !== undefined)) fail(`${owner}: the subject is identified as an ayah`);
    if (ofAyah && !subjects.some((i) => i.ayat !== undefined)) fail(`${owner}: ${assertion.predicate} needs a subject identified as an ayah`);
    if (ofAyah && !('object' in value)) fail(`${owner}: ${assertion.predicate} needs an identified object`);
    if (assertion.predicate === 'REVEALED_ABOUT' && 'object' in value) {
      const verses = endpointMentions(file, assertion.subject);
      const targets = endpointMentions(file, value.object);
      for (const route of assertion.supportRoutes ?? [assertion.restsOn]) {
        const statements = file.statements.filter(s => route.includes(s.id));
        const quotes = statements.flatMap(s => s.spans);
        const reports = file.reports.filter(r => statements.some(s => s.report === r.id));
        if (!verses.some(m => within(m.parent, quotes)))
          fail(`${owner}: the route does not quote its ayah`);
        const namesTarget = targets.some(m => {
          if (within(m.parent, quotes)) return true;
          const parent = placed.get(m.parent);
          if (!parent) return false;
          return reports.some(r => {
            if ('mention' in r.origin && r.origin.mention === m.id) return true;
            if (within(m.parent, r.frame ?? [])) return true;
            const parts = file.statements.filter(s => s.report === r.id)
              .flatMap(s => placesOf(s.spans).filter(p => p.key === parent.key).map(p => ({s, ...p})))
              .sort((a, b) => a.start - b.start);
            return parts.some(({s, start, end}, index) => {
              const next = parts[index + 1];
              return next && route.includes(next.s.id) && !assertion.counterEvidence?.includes(s.id) &&
                start <= parent.start && parent.end <= end && end <= next.start;
            });
          });
        });
        if (!namesTarget) fail(`${owner}: the route does not identify whom the verse concerns`);
      }
    }
    if (ofAyah && assertion.predicate !== 'REVEALED_ABOUT') for (const id of silentOn(assertion, assertion.subject)) fail(`${owner}: it rests on ${id}, which does not quote its ayah`);
    if (ofEvent || ofAyah || isPlaceTie(assertion.predicate)) for (const id of silentOn(assertion)) fail(`${owner}: it rests on ${id}, which does not say it`);
    if (isPlaceTie(assertion.predicate) && source.includes('PLACE'))
      for (const id of silentOn(assertion, assertion.subject)) fail(`${owner}: it rests on ${id}, which does not name its first place`);
    if ((assertion.predicate === 'HAPPENED_AT' || isPlaceTie(assertion.predicate)) && !('object' in value)) fail(`${owner}: ${assertion.predicate} needs its place as an identified mention`);
    if (assertion.predicate === 'TYPE' && assertion.role === 'expedition') {
      const word = 'classified' in value ? eventKinds[value.classified as keyof typeof eventKinds] : undefined;
      const quote = 'classified' in value ? value.spans.map((id) => rendered.get(id) ?? '').join(' ') : '';
      if (!word) fail(`${owner}: TYPE expedition needs one of ${Object.keys(eventKinds).join(', ')}`);
      else if (!saysExpedition(quote, word)) fail(`${owner}: its quote does not say «${word}»`);
    }
    if ((isCount(assertion.predicate) || assertion.predicate === 'EVENT_DATE' && assertion.role === 'year') && 'spans' in value && !('parsed' in value) && !('classified' in value)) {
      const read = numberReader(assertion.predicate, assertion.role)?.(value.spans.map((id) => rendered.get(id) ?? '').join(' '));
      if (read !== undefined) fail(`${owner}: the quote gives the exact number ${read}, so the value is parsed`);
    } else if (numberReader(assertion.predicate, assertion.role) && !('parsed' in value)) {
      fail(`${owner}: ${assertion.predicate} needs a parsed number`);
    }
    if ('object' in value) {
      if (!mentionIds.has(value.object)) fail(`${owner}: unknown object mention`);
      if (value.with !== undefined) {
        const beside = file.mentions.find((m) => m.id === value.with);
        const quoted = file.statements.filter((st) => assertion.restsOn.includes(st.id)).flatMap((st) => st.spans);
        if (!qualifiers.includes('with')) fail(`${owner}: only an attendance names whom he fought beside`);
        if (!beside) fail(`${owner}: unknown mention ${value.with} for with`);
        else if (!quoted.includes(beside.parent)) fail(`${owner}: «${beside.exact}» (with) is not in the quote the attendance rests on`);
        const group = OPPONENTS.test(matchForm(beside?.exact ?? '').replace(HARAKAT, ''));
        if (!group && !file.identifications.some((i) => i.mention === value.with && i.agent !== undefined && i.status !== 'REJECTED')) fail(`${owner}: with must be identified as an agent, or name the side that fought the Muslims`);
      }
      if (value.word) {
        const { word } = value;
        if (!qualifiers.includes('word')) fail(`${owner}: only a cousin tie keeps its word`);
        needSpan(owner, word.span);
        const said = matchForm(rendered.get(word.span) ?? '');
        if (!said.includes(matchForm(word.exact))) fail(`${owner}: the word «${word.exact}» is not in span ${word.span}`);
        if (kinKindOf(word.exact) !== word.kind) fail(`${owner}: «${word.exact}» reads ${kinKindOf(word.exact) ?? 'no tie'}, not ${word.kind}`);
      }
    } else if ('spans' in value) {
      if (value.spans.length === 0) fail(`${owner}: no value spans`);
      for (const id of value.spans) needSpan(owner, id);
      if ('parsed' in value) {
        const read = numberReader(assertion.predicate, assertion.role);
        const quote = value.spans.map((id) => rendered.get(id) ?? '').join(' ');
        if (!read) fail(`${owner}: ${assertion.predicate} has no date reader`);
        else if (value.yearFrom !== undefined) {
          needSpan(owner, value.yearFrom);
          const heading = file.spans.find((s) => s.id === value.yearFrom);
          const from = file.unit.bounds?.from;
          if (assertion.predicate !== 'EVENT_DATE' || assertion.role !== 'year') fail(`${owner}: only an event's year may come from a heading`);
          if (!from || heading?.exact !== from.heading || heading.page !== from.page) fail(`${owner}: yearFrom must be the heading its own chapter opens with`);
          if (!file.statements.some((s) => assertion.restsOn.includes(s.id) && s.spans.includes(value.yearFrom!))) fail(`${owner}: it does not rest on the heading that gives its year`);
          const said = /(^|[^\p{L}])سنة(?!\p{L})/u.test(quote.replace(HARAKAT, '')) ? read(quote) : undefined;
          if (said !== undefined && said !== value.parsed) fail(`${owner}: the quote itself says the year ${said}`);
          if (readYearHeading(rendered.get(value.yearFrom) ?? '') !== value.parsed) fail(`${owner}: the heading does not read ${value.parsed}`);
        } else if (value.decadeFrom !== undefined) {
          needSpan(owner, value.decadeFrom);
          const units = read(quote);
          const context = read(rendered.get(value.decadeFrom) ?? '');
          const year = units !== undefined && context !== undefined && units < 10 ? Math.floor(context / 10) * 10 + units : undefined;
          if (year !== value.parsed)
            fail(`${owner} (${assertion.predicate}): parsed ${value.parsed} but the quote and its decade read ${year ?? 'nothing'}`);
        } else if (isCount(assertion.predicate) && value.spans.length > 1) {
          const parts = value.spans.map((id) => read(rendered.get(id) ?? ''));
          const sum = parts.every((part) => part !== undefined) ? parts.reduce((all, part) => all + part, 0) : undefined;
          if (sum !== value.parsed) fail(`${owner}: parsed ${value.parsed} but its parts add up to ${sum ?? 'nothing'}`);
        } else if (read(quote) !== value.parsed)
          fail(`${owner} (${assertion.predicate}): parsed ${value.parsed} but the quote reads ${read(quote) ?? 'nothing'}`);
      }
    }
    const needed = assertion.role === 'day' ? 'month' : assertion.role === 'month' ? 'year' : undefined;
    if (
      needed &&
      !file.assertions.some(
        (other) =>
          other.predicate === assertion.predicate && other.role === needed &&
          other.subject === assertion.subject &&
          other.status !== 'REJECTED' &&
          other.restsOn.some((id) => assertion.restsOn.includes(id)),
      )
    ) {
      fail(`${owner}: ${assertion.predicate} needs a ${needed} on the same statement`);
    }
  }
}

function checkSharhLinks(folders: WorkFolder[], issues: string[]) {
  const units = new Map(folders.flatMap((f) => f.units.map((u) => [u.unit.id, u.unit] as const)));
  for (const folder of folders) {
    for (const file of folder.units) {
      const targets = (file.sharhLinks ?? []).map((l) => l.explains);
      for (const link of file.sharhLinks ?? []) {
        const fail = (message: string) =>
          issues.push(`${folder.work.slug}/${file.unit.id}: sharh link ${link.id}: ${message}`);
        if (folder.work.genre !== 'SHARH') fail(`work ${folder.work.slug} is not a SHARH`);
        const target = units.get(link.explains);
        if (!target) fail(`unknown unit ${link.explains}`);
        else if (target.type !== 'hadith')
          fail(`${link.explains} is a ${target.type}, not a hadith`);
        if (link.explains === file.unit.id) fail('a commentary cannot explain itself');
        if (targets.indexOf(link.explains) !== targets.lastIndexOf(link.explains)) {
          fail(`more than one link to ${link.explains}`);
        }
        if (link.basis.length === 0) fail('no basis span');
        for (const id of link.basis) {
          if (!file.spans.some((s) => s.id === id))
            fail(`basis span ${id} is not in the commentary unit`);
        }
      }
    }
  }
}

function checkEventLinks(folders: WorkFolder[], issues: string[]) {
  const units = new Map(folders.flatMap((f) => f.units.map((u) => [u.unit.id, u.unit] as const)));
  for (const folder of folders) {
    for (const file of folder.units) {
      for (const link of file.eventLinks ?? []) {
        const fail = (message: string) =>
          issues.push(`${folder.work.slug}/${file.unit.id}: event link ${link.id}: ${message}`);
        if (folder.work.genre !== 'SHARH') fail(`work ${folder.work.slug} is not a SHARH`);
        if (link.units.length < 2 || new Set(link.units).size !== link.units.length) {
          fail('needs two or more distinct units');
        }
        for (const id of link.units) {
          const target = units.get(id);
          if (!target) fail(`unknown unit ${id}`);
          else if (target.type !== 'hadith') fail(`${id} is a ${target.type}, not a hadith`);
        }
        if (link.basis.length === 0) fail('no basis span');
        for (const id of link.basis) {
          if (!file.spans.some((s) => s.id === id)) fail(`basis span ${id} is not in the unit`);
        }
      }
    }
  }
}

const isAyah = (key: string) => !key.includes('-') && !!ayatIn(key);

/** Places that lie inside each other in a loop. A DISPUTED view may contradict another scholar's, so it closes no loop. */
function checkPlaceLoops(folders: WorkFolder[], issues: string[]) {
  const inside = new Map<string, { place: string; owner: string }[]>();
  for (const file of folders.flatMap((folder) => folder.units)) {
    const placeOf = (mention: string) => file.identifications.find((i) => i.mention === mention && i.status !== 'REJECTED')?.place;
    for (const { id, predicate, subject, value, status } of file.assertions) {
      if (status === 'REJECTED' || !('object' in value) || !isPlaceTie(predicate)) continue;
      const [one, other] = [placeOf(subject), placeOf(value.object)];
      if (!one || !other) continue;
      const owner = `${file.unit.id}: assertion ${id}`;
      if (one === other) issues.push(`${owner}: ${predicate} ties ${one} to itself`);
      else if (predicate === 'PART_OF' && status !== 'DISPUTED') inside.set(one, [...(inside.get(one) ?? []), { place: other, owner }]);
    }
  }
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean =>
    from === to || (!seen.has(from) && !!seen.add(from) && (inside.get(from) ?? []).some(({ place }) => reaches(place, to, seen)));
  for (const [place, outer] of inside)
    for (const each of outer) if (reaches(each.place, place)) issues.push(`${each.owner}: PART_OF puts ${place} inside itself`);
}

export function checkModel(folders: WorkFolder[], root: string, events?: ReadonlySet<string>, places?: ReadonlySet<string>) {
  const issues: string[] = [];
  const units = new Map(
    folders.flatMap((folder) =>
      folder.units.map((file) => [file.unit.id, { folder, file }] as const),
    ),
  );
  checkSharhLinks(folders, issues);
  checkEventLinks(folders, issues);
  checkPlaceLoops(folders, issues);
  for (const folder of folders) {
    const slug = folder.work.slug;
    const editions = folder.witnesses.map((w) => w.edition);
    if (new Set(editions).size !== editions.length) {
      issues.push(`${slug}: an edition has more than one witness`);
    }
    for (const file of folder.units) {
      checkUnit(folder, file, root, issues, units, events, places);
      try {
        validateJudgments(file);
      } catch (error) {
        issues.push(`${slug}/${file.unit.id}: ${String(error)}`);
      }
    }
  }
  return issues;
}
