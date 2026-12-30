import { createContext, useContext, type ReactNode } from 'react';
import { ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { PAGE_GUTTER } from '@/lib/theme';

export const QuestionMoved = createContext<((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | undefined>(undefined);

export default function QuestionScroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={{ flex: 1 }} onScroll={useContext(QuestionMoved)} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: PAGE_GUTTER, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}
