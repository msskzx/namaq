import { createContext, useContext, useId, type ReactNode } from 'react';
import { useLiftInto, type LiftSlot } from '@/lib/hooks/useLiftInto';
import type { CopyPiece } from '@shared/copyText';

export const CopySlot = createContext<LiftSlot<CopyPiece> | null>(null);
export const Settling = createContext<LiftSlot<true> | null>(null);
const Line = createContext<string | undefined>(undefined);

export const useCopying = () => useContext(CopySlot) !== null;

export function useCopied(piece: () => CopyPiece | null) {
  const slot = useContext(CopySlot);
  const line = useContext(Line);
  const made = slot && piece();
  useLiftInto(slot, made && made.kind === 'words' && line ? { ...made, line } : made);
}

export const useSettling = (busy: boolean) => useLiftInto(useContext(Settling), busy || null);

export function CopyLine({ children }: { children: ReactNode }) {
  return <Line.Provider value={useId()}>{children}</Line.Provider>;
}

export function CopyWords({ children, ayah = false }: { children: string; ayah?: boolean }) {
  useCopied(() => ({ kind: ayah ? 'ayah' : 'words', text: children }));
  return null;
}

export function CopyTitle({ children }: { children: string }) {
  useCopied(() => ({ kind: 'title', text: children }));
  return null;
}

export function NoCopy({ children }: { children: ReactNode }) {
  return <CopySlot.Provider value={null}>{children}</CopySlot.Provider>;
}
