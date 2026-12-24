import { View } from 'react-native';
import type { PlacedMeaning } from '@shared/scenes/drawn/meanings';
import Preserved from '@/ui/Preserved';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { DRAWN_ART } from '@/lib/theme';
import { MiniQuran } from '../quran/text/AyahFlow';
import type { AyahSheetOpen } from '../AyahSheet';

const SMALLER = 0.78;

export const quietInk = (darkInk: boolean) => (darkInk ? DRAWN_ART.onLightQuiet : DRAWN_ART.onDarkQuiet);

export default function SceneMeanings({ meanings, darkInk, onOpen }: { meanings: PlacedMeaning[]; darkInk: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const ink = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  const quiet = quietInk(darkInk);
  if (!meanings.length) return null;
  return (
    <View>
      <View style={{ width: 44, height: 1, alignSelf: 'center', marginBottom: 8, backgroundColor: quiet, opacity: 0.6 }} />
      {meanings.map(({ key, word, phrase, says }) => (
        <TapRow key={`${key}/${word}`} onPress={() => onOpen({ key, part: says.book === 'sadi' ? 'tafsir' : 'meaning', word })} hint="يفتح معنى الكلمة وتفسير الآية"
          style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ flexShrink: 1, color: quiet, fontSize: 18, lineHeight: 32, textAlign: 'center', writingDirection: 'rtl' }}>
            {'﴿'}<MiniQuran share={SMALLER} look={{ color: ink }}>{phrase}</MiniQuran>{'﴾ '}
            <Preserved passage={says} quran={quiet} selectable={false} />
          </Text>
        </TapRow>
      ))}
    </View>
  );
}
