import { createContext, useContext, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

export const InsideCard = createContext(false);

export const useInsideCard = () => useContext(InsideCard);

export type OuterCard = { node: RefObject<ComponentRef<typeof View> | null>; contentTop: number; laidOut: number };
export const OuterCardContext = createContext<OuterCard | null>(null);

export type Slot = { set: (id: string, node: React.ReactNode | null) => void };
export const RowSlot = createContext<Slot | null>(null);

export const useCardRow = () => !!useContext(RowSlot);

export const OpenCards = createContext(false);

export const InCardRow = createContext(false);

export const SharedPicture = createContext(false);

export function OutsideCard({ children }: { children: React.ReactNode }) {
  return <InsideCard.Provider value={false}><OuterCardContext.Provider value={null}><RowSlot.Provider value={null}>{children}</RowSlot.Provider></OuterCardContext.Provider></InsideCard.Provider>;
}
