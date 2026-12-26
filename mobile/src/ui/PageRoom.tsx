import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { FULL_PAGES } from '@/lib/tabGroups';
import { BesideList, isTablet, pageRoom, PageWidthProvider, showsSideList } from '@/ui/column';

function PageRoom({ page, children }: { page: string; children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const full = FULL_PAGES.has(page);
  const own = !isTablet(width, height) ? null : full ? (page.startsWith('quiz/') ? width : null) : pageRoom(width, height);
  return (
    <BesideList.Provider value={!full && showsSideList(width, height)}>
      <PageWidthProvider value={own}>{children}</PageWidthProvider>
    </BesideList.Provider>
  );
}

export const inPageRoom = ({ route, children }: { route: { name: string }; children: ReactNode }) => <PageRoom page={route.name}>{children}</PageRoom>;
