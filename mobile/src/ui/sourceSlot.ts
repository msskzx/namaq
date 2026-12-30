import { createContext, useContext } from 'react';
import { useLiftInto } from '@/lib/hooks/useLiftInto';
import type { ReferenceLine } from '@shared/quiz/sources';

export type Quote = ReferenceLine;

export type Source = { line: string; book?: string; quotes: Quote[]; links?: { label: string; url: string }[];
  places?: string[]; editions?: string[]; fit?: string[]; notes?: string[] };

type SourceSlot = { set: (id: string, sources: Source[] | null) => void };
export const SourceSlotContext = createContext<SourceSlot | null>(null);

export function useLiftSources(sources: Source[]) {
  const slot = useContext(SourceSlotContext);
  useLiftInto(slot, sources);
  return !!slot;
}
