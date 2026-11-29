// docs/plans/data-model/plan.md, section 2
import type { Span } from './span';

export const genres = ['TARAJEM', 'SIRA', 'HADITH', 'SHARH', 'TAFSIR', 'HISTORY'] as const;
export const voices = ['AUTHOR', 'TRANSMITTED', 'EDITOR_NOTE', 'REPORTED_ANONYMOUS'] as const;
export const statementRoles = [
  'AUTHOR_REPORT',
  'AUTHOR_SYNTHESIS',
  'TRANSMITTED',
  'EDITOR_ANALYSIS',
] as const;
export const basisRoles = [
  'EDITOR_NOTE',
  'RIJAL_ENTRY',
  'SAME_WORK_EXPLICIT',
  'NASAB',
  'COMMENTATOR_NOTE',
] as const;
export const predicates = [
  'name.full',
  'name.kunya',
  'name.laqab',
  /** A variant the book gives for one name in the nasab («ويقال: حسيل», «وقيل: اسم أبيه ربيعة»), as its own words. */
  'name.variant',
  'appearance',
  'virtue',
  'born.year',
  'born.month',
  'born.day',
  'died.year',
  'died.month',
  'died.day',
  'died.place',
  'died.age',
  'islam.age',
  'CHILD_OF',
  'MARRIED',
  'PARTICIPATED_IN',
  'ABSENT_FROM',
  'title',
  'EXPLAINS_AYAH',
  'is-sahabi',
  'sex',
  'PATERNAL_COUSIN',
  'SIBLING_OF',
  'COMPANION_OF',
  'ABOUT_AYAH',
  'REVEALED_ABOUT',
  'office',
] as const;

export const officeKinds = ['caliph', 'amir'] as const;

export const mentionRoles = ['SPEAKER', 'NARRATOR', 'SUBJECT', 'REFERENT'] as const;
export const chainStates = ['COMPLETE', 'DEFERRED'] as const;
export const layers = ['MAIN', 'NOTES'] as const;
export const identificationStatuses = ['PROPOSED', 'DISPUTED', 'REJECTED'] as const;
export const assertionStatuses = ['LEGACY', 'PROPOSED', 'DISPUTED', 'REJECTED'] as const;

export type Genre = (typeof genres)[number];
export type Voice = (typeof voices)[number];
export type StatementRole = (typeof statementRoles)[number];
export type BasisRole = (typeof basisRoles)[number];
export type Predicate = (typeof predicates)[number];

export interface Work {
  slug: string;
  author: string;
  genre: Genre;
}

export interface Edition {
  slug: string;
  work: string;
  publisher: string;
  editors: string[];
  printing: string;
}

export interface Witness {
  slug: string;
  edition: string;
  vowelled: boolean;
  hasFootnotes: boolean;
  checkedAgainstPrint: boolean;
}

export interface SpanRecord extends Span {
  id: string;
  edition: string;
  volume: number;
  page: string;
  layer: 'MAIN' | 'NOTES';
}

export interface Unit {
  id: string;
  work: string;
  type: string;
  numbers: Record<string, string>;
}

export interface Turn {
  id: string;
  ordinal: number;
  speaker?: string;
  derivedBy?: string;
  addressee?: string;
  spans: string[];
}

export interface Scene {
  ordinal: number;
  inTurn?: string;
  narrator?: string;
  turns: Turn[];
}

export interface Link {
  narrator: string;
  mode: string[];
  modeKey: string;
}

export interface Gap {
  kind: 'GAP';
  marker?: string[];
}

export interface Chain {
  elements: (Link | Gap)[];
  branches?: Chain[];
  tahwil?: string[];
}

export interface Report {
  id: string;
  unit: string;
  ordinal: number;
  voice: Voice;
  voiceBasis?: string;
  frame?: string[];
  isnadSpan?: string;
  scenes?: Scene[];
  origin: { mention: string } | { workAuthor: true };
  chain?: Chain;
  chainState: 'COMPLETE' | 'DEFERRED';
}

export interface Statement {
  id: string;
  report: string;
  spans: string[];
  role: StatementRole;
}

export interface Mention {
  id: string;
  parent: string;
  exact: string;
  occurrence: number;
  role: 'SPEAKER' | 'NARRATOR' | 'SUBJECT' | 'REFERENT';
}

export interface Identification {
  id: string;
  mention: string;
  agent?: string;
  event?: string;
  basis: { span: string; role: BasisRole }[];
  status: 'PROPOSED' | 'DISPUTED' | 'REJECTED';
}

export type AssertionValue =
  | { spans: string[] }
  | { object: string; word?: KinWord }
  /**
   * A number read from its quote. `decadeFrom` is for a year printed without its decade («ثم سنة ثمان» after «سنة سبع
   * وستين»): the units come from the quote, the decade from that other span, and the print stays as it is.
   */
  | { parsed: number; spans: string[]; decadeFrom?: string }
  | { classified: string; spans: string[] };

export const KIN_KINDS = ['IBN_AMM', 'BINT_AMM', 'IBN_AMMA', 'BINT_AMMA'] as const;
export type KinKind = (typeof KIN_KINDS)[number];

// see docs/person-ties.md
export interface KinWord {
  span: string;
  exact: string;
  of: 'subject' | 'object';
  kind: KinKind;
}

export interface Assertion {
  id: string;
  subject: string;
  predicate: Predicate;
  value: AssertionValue;
  restsOn: string[];
  status: 'LEGACY' | 'PROPOSED' | 'DISPUTED' | 'REJECTED';
}

export interface SharhLink {
  id: string;
  explains: string;
  basis: string[];
}

export interface EventLink {
  id: string;
  units: string[];
  basis: string[];
}

export interface UnitFile {
  unit: Unit;
  spans: SpanRecord[];
  reports: Report[];
  statements: Statement[];
  mentions: Mention[];
  identifications: Identification[];
  assertions: Assertion[];
  sharhLinks?: SharhLink[];
  eventLinks?: EventLink[];
}

export interface WorkFolder {
  work: Work;
  editions: Edition[];
  witnesses: Witness[];
  units: UnitFile[];
}
