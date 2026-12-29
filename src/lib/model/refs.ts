// docs/plans/data-model/plan.md, section 2.6
import type { locateSpanRecord } from './render';

export function splitRef(ref: string) {
  const at = ref.indexOf('#');
  return at === -1 ? { span: ref } : { unit: ref.slice(0, at), span: ref.slice(at + 1) };
}

type Placed = ReturnType<typeof locateSpanRecord>;
export const holds = (outer: Placed, inner: Placed) => outer.key === inner.key && outer.start <= inner.start && inner.end <= outer.end;
