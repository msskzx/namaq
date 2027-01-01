import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

const PAST = 26;

export const AtNameEnd = createContext<ReactNode>(null);

export function NameEnd({ past = PAST, children }: { past?: number; children: ReactNode }) {
  const mark = useContext(AtNameEnd);
  if (!mark) return children;
  return (
    <View style={{ alignSelf: 'flex-start' }}>
      {children}
      <View style={{ position: 'absolute', left: -past, top: 0, bottom: 0, width: 0, justifyContent: 'center', pointerEvents: 'none', direction: 'ltr' }}><View style={{ height: 0, alignItems: 'flex-end' }}>{mark}</View></View>
    </View>
  );
}
