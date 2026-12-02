import { createContext, useContext } from 'react';

export const LinksOff = createContext(false);

export function useLinked(linked = true) {
  const off = useContext(LinksOff);
  return linked && !off;
}
