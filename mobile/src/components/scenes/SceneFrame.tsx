import { createContext, useContext, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { HEIGHT, WIDTH } from '@shared/scenes/live/pen';
import { dark } from '@/lib/theme';
import { COLUMN, PageWidthProvider } from '@/ui/column';

const SceneWidth = createContext<number | null>(null);

export function useSceneSize() {
  const framed = useContext(SceneWidth);
  const { width, height } = useWindowDimensions();
  return { width: framed ?? width, height };
}

export default function SceneFrame({ children }: { children: ReactNode }) {
  const { width: screen, height } = useWindowDimensions();
  const width = screen > height ? Math.round(height * WIDTH / HEIGHT) : screen;
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: dark.paper }}>
      <View style={{ flex: 1, width, overflow: 'hidden' }}>
        <SceneWidth.Provider value={width}><PageWidthProvider value={Math.min(width, COLUMN)}>{children}</PageWidthProvider></SceneWidth.Provider>
      </View>
    </View>
  );
}
