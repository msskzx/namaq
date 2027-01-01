import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

const PAST = 26;

export const AtNameEnd = createContext<ReactNode>(null);

export function NameEnd({ past = PAST, children }: { past?: number; children: ReactNode }) {
  const mark = useContext(AtNameEnd);
  if (!mark) return children;
  return <View style={{ alignSelf: 'flex-start' }}>{children}<View style={{ position: 'absolute', right: '100%', marginRight: past, top: '50%', pointerEvents: 'none', direction: 'ltr' }}>{mark}</View></View>;
}
