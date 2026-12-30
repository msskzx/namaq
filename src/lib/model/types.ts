// docs/plans/data-model/plan.md, section 2; docs/plans/data-pipeline/plan.md, L3
import { graphGlossary } from '../../../shared/graphGlossary';
import { z } from 'zod';
import { predicateMetadata, predicates } from '../glossary/generated';

export { predicates };

export const genres = ['TARAJEM', 'SIRA', 'HADITH', 'SHARH', 'TAFSIR', 'HISTORY'] as const;
export const voices = ['AUTHOR', 'TRANSMITTED', 'EDITOR_NOTE', 'REPORTED_ANONYMOUS'] as const;
export const statementRoles = [
  'AUTHOR_REPORT',
  'AUTHOR_SYNTHESIS',
  'TRANSMITTED',
  'EDITOR_ANALYSIS',
] as const;
export const basisRoles = [
  'VERSE_REFERENCE',
  'EDITOR_NOTE',
  'RIJAL_ENTRY',
  'SAME_WORK_EXPLICIT',
  'NASAB',
  'COMMENTATOR_NOTE',
] as const;
const { GHAZWAH, SARIYYAH } = graphGlossary.kinds.EVENT.types;
export const eventKinds = { GHAZWAH, SARIYYAH };

/** What befell a man in a battle: each its own fact, since who says he was there and who says he fell there may differ. */
export const fates = ['KILLED_IN', 'INJURED_IN', 'CAPTURED_IN'] as const;
export const isFate = (predicate: string): predicate is (typeof fates)[number] => (fates as readonly string[]).includes(predicate);
export const ofBattle = (predicate: string) => predicate === 'PARTICIPATED_IN' || predicate === 'ABSENT_FROM' || isFate(predicate);

const definitionOf = (predicate: string) =>
  Object.hasOwn(predicateMetadata, predicate) ? predicateMetadata[predicate as Predicate] : undefined;

/** A tie from a person or a place to a place. An event has its own, `HAPPENED_AT`, and an ayah its own, `REVEALED_AT`. */
export const isPlaceTie = (predicate: string) => {
  const definition = definitionOf(predicate);
  const [source, target]: readonly (readonly string[])[] = [definition?.source ?? [], definition?.target ?? []];
  return target.includes('PLACE') && !source.includes('EVENT') && !source.includes('AYAH');
};

/** A tie from an ayah a passage quotes to a place or an event the passage names. */
export const isAyahTie = (predicate: string) => {
  const definition = definitionOf(predicate);
  const source: readonly string[] = definition?.source ?? [];
  return source.includes('AYAH') && definition?.shape === 'object';
};

export const officeKinds = predicateMetadata.OFFICE.values;

export const mentionRoles = ['SPEAKER', 'NARRATOR', 'SUBJECT', 'REFERENT'] as const;
export const chainStates = ['COMPLETE', 'DEFERRED'] as const;
export const layers = ['MAIN', 'NOTES'] as const;
export const identificationStatuses = ['PROPOSED', 'DISPUTED', 'REJECTED'] as const;
export const assertionStatuses = ['PROPOSED', 'DISPUTED', 'REJECTED'] as const;

export type Voice = (typeof voices)[number];
export type StatementRole = (typeof statementRoles)[number];
export type Predicate = (typeof predicates)[number];

export const KIN_KINDS = ['IBN_AMM', 'BINT_AMM', 'IBN_AMMA', 'BINT_AMMA'] as const;
export type KinKind = (typeof KIN_KINDS)[number];

const ids = z.array(z.string());

export const WorkSchema = z.strictObject({ slug: z.string(), author: z.string(), genre: z.enum(genres) });

export const EditionSchema = z.strictObject({
  slug: z.string(),
  work: z.string(),
  publisher: z.string(),
  editors: z.array(z.string()),
  printing: z.string(),
});

export const WitnessSchema = z.strictObject({
  slug: z.string(),
  edition: z.string(),
  vowelled: z.boolean(),
  hasFootnotes: z.boolean(),
  checkedAgainstPrint: z.boolean(),
});

export const EditionsFileSchema = z.strictObject({ editions: z.array(EditionSchema), witnesses: z.array(WitnessSchema) });

// docs/adr/0021-a-span-selects-text-by-quote.md
export const SpanSchema = z.strictObject({ exact: z.string(), prefix: z.string().optional(), suffix: z.string().optional() });

export const SpanRecordSchema = SpanSchema.extend({
  id: z.string(),
  edition: z.string(),
  volume: z.number().int(),
  page: z.string(),
  layer: z.enum(layers),
});

const HeadingSchema = z.strictObject({ page: z.string(), heading: z.string() });

// see docs/plans/data-pipeline/plan.md, row 6b
export const BoundsSchema = z.strictObject({
  volume: z.number().int(),
  from: HeadingSchema,
  to: z.union([HeadingSchema, z.literal('VOLUME_END')]),
});

export const UnitSchema = z.strictObject({
  id: z.string(),
  work: z.string(),
  type: z.string(),
  numbers: z.record(z.string(), z.string()),
  bounds: BoundsSchema.optional(),
});

export const TurnSchema = z.strictObject({
  id: z.string(),
  ordinal: z.number().int(),
  speaker: z.string().optional(),
  derivedBy: z.string().optional(),
  addressee: z.string().optional(),
  mixed: z.literal(true).optional(),
  spans: ids,
});

export const SceneSchema = z.strictObject({
  ordinal: z.number().int(),
  inTurn: z.string().optional(),
  narrator: z.string().optional(),
  turns: z.array(TurnSchema),
});

export const LinkSchema = z.strictObject({ narrator: z.string(), mode: z.array(z.string()), modeKey: z.string() });
export const GapSchema = z.strictObject({ kind: z.literal('GAP'), marker: z.array(z.string()).optional() });

export const ChainSchema = z.strictObject({
  elements: z.array(z.union([LinkSchema, GapSchema])),
  get branches() {
    return z.array(ChainSchema).optional();
  },
  tahwil: z.array(z.string()).optional(),
});

export const ReportSchema = z.strictObject({
  id: z.string(),
  unit: z.string(),
  ordinal: z.number().int(),
  voice: z.enum(voices),
  voiceBasis: z.string().optional(),
  frame: ids.optional(),
  isnadSpan: z.string().optional(),
  scenes: z.array(SceneSchema).optional(),
  origin: z.union([z.strictObject({ mention: z.string() }), z.strictObject({ workAuthor: z.literal(true) }), z.strictObject({ workEditor: z.literal(true) })]),
  chain: ChainSchema.optional(),
  chainState: z.enum(chainStates),
});

export const StatementSchema = z.strictObject({ id: z.string(), report: z.string(), spans: ids, role: z.enum(statementRoles) });

export const MentionSchema = z.strictObject({
  id: z.string(),
  parent: z.string(),
  exact: z.string(),
  occurrence: z.number().int().min(1),
  role: z.enum(mentionRoles),
});

export const IdentificationSchema = z.strictObject({
  id: z.string(),
  mention: z.string(),
  agent: z.string().optional(),
  event: z.string().optional(),
  place: z.string().optional(),
  /** The ayah the words quote, `5:3`, or the ayat they run over, `2:285-286`. */
  ayat: z.string().optional(),
  basis: z.array(z.strictObject({ span: z.string(), role: z.enum(basisRoles) })),
  status: z.enum(identificationStatuses),
});

// see docs/person-ties.md
export const KinWordSchema = z.strictObject({
  span: z.string(),
  exact: z.string(),
  of: z.enum(['subject', 'object']),
  kind: z.enum(KIN_KINDS),
});

export const AssertionValueSchema = z.xor(
  [
    z.strictObject({ spans: ids }),
    /**
     * `with`: on PARTICIPATED_IN, the mention in its own quote of whom he fought beside («مع علي», «مع المشركين»).
     * `said`: the span of the book's own word for what befell him («استشهد» is not «قتل»), for why he stayed away, for
     * where he is from («من مولدي السراة» is not a birthplace), or for how far one place is from another.
     */
    z.strictObject({ object: z.string(), word: KinWordSchema.optional(), with: z.string().optional(), said: z.string().optional() }),
    /**
     * A number read from its quote. `decadeFrom` is for a year printed without its decade («ثم سنة ثمان» after «سنة سبع
     * وستين»): the units come from the quote, the decade from that other span, and the print stays as it is.
     * `yearFrom` is for an event the book dates only by placing it under a year's heading: `spans` are the event's own
     * words and the heading gives the year, so the date is the chapter's and not the narrator's. A count printed in parts
     * («ستة من قريش، وثمانية من الأنصار») has one span for each part, and `parsed` is their sum.
     */
    z.strictObject({ parsed: z.number(), spans: ids, decadeFrom: z.string().optional(), yearFrom: z.string().optional() }),
    z.strictObject({ classified: z.string(), spans: ids }),
  ],
  { error: 'a value is one of { spans }, { object, word?, with?, said? }, { parsed, spans, decadeFrom?, yearFrom? } or { classified, spans }' },
);

const ReportJudgmentSchema = z.union([
  z.strictObject({
    report: z.string(),
    judgment: z.string(),
    effect: z.enum(['AFFIRM', 'WEAK', 'REJECT', 'DOUBT']),
    target: z.discriminatedUnion('kind', [
      z.strictObject({ kind: z.literal('report') }),
      z.strictObject({ kind: z.literal('statements'), ids: ids.min(1), assertion: z.string().min(1).optional() }),
      z.strictObject({ kind: z.literal('attribution'), mention: z.string() }),
    ]),
  }),
  z.strictObject({
    report: z.string(),
    judgment: z.string(),
    effect: z.literal('SET_ASIDE'),
    target: z.strictObject({ kind: z.literal('report') }),
  }),
  z.strictObject({
    judgment: z.string(),
    effect: z.literal('SET_ASIDE'),
    target: z.strictObject({ kind: z.literal('readings'), ids: ids.min(1) }),
  }),
]);

export const AssertionSchema = z.strictObject({
  id: z.string(),
  subject: z.string(),
  predicate: z.enum(predicates),
  role: z.string().min(1).optional(),
  value: AssertionValueSchema,
  restsOn: ids,
  supportRoutes: z.array(ids.min(1)).min(1).optional(),
  verification: z.enum(['AS_PRINTED', 'CHECKED']).optional(),
  checkedRevision: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  status: z.enum(assertionStatuses),
  counterEvidence: ids.min(1).optional(),
}).refine(row => (row.verification === 'CHECKED') === (row.checkedRevision !== undefined),
  'Only CHECKED readings require a checkedRevision')
  .refine(row => !row.verification || row.status !== 'REJECTED',
    'Inactive assertions cannot be marked');

export const SharhLinkSchema = z.strictObject({ id: z.string(), explains: z.string(), basis: ids });
export const EventLinkSchema = z.strictObject({ id: z.string(), units: ids, basis: ids });

export const UnitFileSchema = z.strictObject({
  unit: UnitSchema,
  spans: z.array(SpanRecordSchema).default([]),
  reportJudgments: z.array(ReportJudgmentSchema).optional(),
  reports: z.array(ReportSchema).default([]),
  statements: z.array(StatementSchema).default([]),
  mentions: z.array(MentionSchema).default([]),
  identifications: z.array(IdentificationSchema).default([]),
  assertions: z.array(AssertionSchema).default([]),
  sharhLinks: z.array(SharhLinkSchema).optional(),
  eventLinks: z.array(EventLinkSchema).optional(),
});

export type Work = z.infer<typeof WorkSchema>;
export type Edition = z.infer<typeof EditionSchema>;
export type Witness = z.infer<typeof WitnessSchema>;
export type Span = z.infer<typeof SpanSchema>;
export type SpanRecord = z.infer<typeof SpanRecordSchema>;
export type Unit = z.infer<typeof UnitSchema>;
export type Turn = z.infer<typeof TurnSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Gap = z.infer<typeof GapSchema>;
export type Chain = z.infer<typeof ChainSchema>;
export type Report = z.infer<typeof ReportSchema>;
export type Statement = z.infer<typeof StatementSchema>;
export type Mention = z.infer<typeof MentionSchema>;
export type Identification = z.infer<typeof IdentificationSchema>;
export type KinWord = z.infer<typeof KinWordSchema>;
export type Assertion = z.infer<typeof AssertionSchema>;
export type SharhLink = z.infer<typeof SharhLinkSchema>;
export type UnitFile = z.infer<typeof UnitFileSchema>;

export interface WorkFolder {
  work: Work;
  editions: Edition[];
  witnesses: Witness[];
  units: UnitFile[];
}
