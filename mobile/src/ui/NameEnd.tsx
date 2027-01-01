import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

const PAST = 26;

export const AtNameEnd = createContext<ReactNode>(null);

export function NameEnd({ children }: { children: ReactNode }) {
  const mark = useContext(AtNameEnd);
  if (!mark) return children;
  return <View style={{ alignSelf: 'flex-start' }}>{children}<View style={{ position: 'absolute', right: '100%', marginRight: PAST, top: '50%', pointerEvents: 'none', direction: 'ltr' }}>{mark}</View></View>;
}
