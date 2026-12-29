import type { Predicate } from '../model/types';
export type Ref = string;
export type Some<T> = readonly [T, ...T[]];
export interface EvidenceRef {
  unit: string;
  assertion: string;
  predicate: Predicate;
  from?: Ref;
  to?: Ref;
}
export interface Fact {
  id: Ref;
  predicate: string;
  role?: string;
  value: string | number | boolean;
  evidence: Some<Ref>;
}
export interface Entity {
  id: Ref;
  kind: string;
  attestations: Some<Ref>;
  facts: Fact[];
}
export interface Relation {
  id: Ref;
  kind: string;
  from: Ref;
  to: Ref;
  evidence: Some<Ref>;
  qualifiers: Fact[];
}
