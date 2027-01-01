import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { setCompact } from '@/lib/chrome';
import { back } from '@/lib/ways';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { words } from '@/lib/words';
import { WordView } from '@/components/WordSheet';

export default function WordScreen() {
  const { palette, onScroll, atHead } = usePicturePage('words');
  const bottom = useTabBarSpace();
  const { ids = '' } = useLocalSearchParams<{ ids?: string }>();
  const lemmas = ids.split(',').map(Number).filter(id => Number.isInteger(id) && id >= 0 && id < words.lemmas.length);
  useStepDone('word', lemmas.length > 0);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      {lemmas.length > 0 && <View style={{ flex: 1 }}><WordView key={ids} full lemmas={lemmas} onScroll={onScroll} reveal={() => setCompact(false)} bottom={bottom} palette={palette} /></View>}
    </PicturePage>
  );
}
