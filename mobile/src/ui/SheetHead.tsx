import { createContext, useContext, type ReactNode } from 'react';

export const SheetHead = createContext<ReactNode>(null);

export const useSheetHead = () => useContext(SheetHead);
