// docs/plans/data-model/plan.md, sections 2.7 and 2.14
import { isFullName } from '@shared/biographyEvidence';
import type { QuizSource } from '@shared/quiz/sources';
import { verseIdentification } from './ayat';
import { joinName } from './name';
import { standingAgent } from './referents';
import { renderSpanRecord } from './render';
import type { Identification, KinWord, Predicate, WorkFolder } from './types';

export type Origin = { author: string } | { editors: string[] } | { mention: string };

export interface ProfileEntry {
  unit: string;
  assertionId: string;
  predicate: Predicate;
  role?: string;
  parts: string[];
  text: string;
  spanIds: string[];
  statementIds: string[];
  judgments?: QuizSource[];
  parsed?: number;
  classified?: string;
  object?: string;
  objectMention?: string;
  origins: Origin[];
  status: string;
  identification: Identification['status'];
  word?: KinWord;
}

/** Who a mention in a unit is: its identification's agent, or the standing referent of its text. */
export function agentOfMention(file: WorkFolder['units'][number], mention: string) {
  const found = file.identifications.find((i) => i.mention === mention && i.status !== 'REJECTED');
  if (found) return found.agent;
  if (file.identifications.some((i) => i.mention === mention)) return undefined;
  return standingAgent(file.mentions.find((m) => m.id === mention)?.exact ?? '');
}

export function profilesFromModel(folders: WorkFolder[], root: string) {
  const profiles = new Map<string, ProfileEntry[]>();
  for (const folder of folders) {
    for (const file of folder.units) {
      const spans = new Map(file.spans.map((span) => [span.id, span]));
      const textOf = (id: string) => {
        const span = spans.get(id);
        if (!span) throw new Error(`${file.unit.id}: unknown span ${id}`);
        return renderSpanRecord(folder, span, root);
      };
      const identified = new Map<string, Identification[]>();
      for (const identification of file.identifications) {
        if (identification.status === 'REJECTED') continue;
        identified.set(identification.mention, [
          ...(identified.get(identification.mention) ?? []),
          identification,
        ]);
      }
      const mentionText = new Map(file.mentions.map((m) => [m.id, m.exact]));
      const identify = (mention: string): Identification[] => {
        const found = identified.get(mention);
        if (found) return found;
        if (file.identifications.some((i) => i.mention === mention)) return [];
        const agent = standingAgent(mentionText.get(mention) ?? '');
        return agent
          ? [{ id: `standing:${mention}`, mention, agent, basis: [], status: 'PROPOSED' }]
          : [];
      };
      const statements = new Map(file.statements.map((s) => [s.id, s]));
      const reports = new Map(file.reports.map((r) => [r.id, r]));
      const originOf = (statementId: string): Origin | undefined => {
        const report = reports.get(statements.get(statementId)?.report ?? '');
        if (!report) return undefined;
        if ('workAuthor' in report.origin) return { author: folder.work.author };
        return 'workEditor' in report.origin
          ? { editors: folder.editions.flatMap((edition) => edition.editors) }
          : { mention: mentionText.get(report.origin.mention) ?? report.origin.mention };
      };

      for (const assertion of file.assertions) {
        if (assertion.status === 'REJECTED') continue;
        const { value } = assertion;
        const revealed = assertion.predicate === 'REVEALED_ABOUT' && 'object' in value;
        const from = revealed ? value.object : assertion.subject;
        const verse = revealed ? verseIdentification(file, assertion.subject) : undefined;
        if (revealed && !verse) continue;
        const spanIds = verse ? verse.basis.map(b => b.span) : 'spans' in value ? value.spans : [];
        const origins = assertion.restsOn
          .map(originOf)
          .filter((origin): origin is Origin => origin !== undefined);
        const objects = 'object' in value ? identify(value.object) : [];
        for (const subject of identify(from)) {
          if (subject.agent === undefined) continue;
          const parts = spanIds.map(textOf);
          const entry: ProfileEntry = {
            unit: file.unit.id,
            assertionId: assertion.id,
            predicate: assertion.predicate,
            role: assertion.role,
            parts,
            text: isFullName(assertion) ? joinName(parts) : parts.join(' '),
            spanIds,
            statementIds: assertion.restsOn,
            origins,
            status: assertion.status,
            identification: subject.status,
          };
          if ('parsed' in value) entry.parsed = value.parsed;
          if ('classified' in value) entry.classified = value.classified;
          if (verse) entry.classified = verse.ayat;
          else if ('object' in value) {
            entry.object = objects[0]?.agent ?? objects[0]?.event;
            entry.objectMention = mentionText.get(value.object);
            if (value.word) entry.word = value.word;
          }
          profiles.set(subject.agent, [...(profiles.get(subject.agent) ?? []), entry]);
        }
      }
    }
  }
  return profiles;
}
