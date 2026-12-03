import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { findProphet, PROPHETS, prophetName } from '@shared/quran/prophets';
import ProphetStory from '@/components/ProphetStory';
import Sheet from '@/ui/Sheet';
import TabHint from '@/components/TabHint';
import BarPicker from '@/ui/BarPicker';
import TopBar from '@/ui/TopBar';
import { isString, readJson, writeJson } from '@/lib/storage';
import { usePalette } from '@/lib/theme';
import { hereRow } from '@/ui/hereRow';

const PICKED = 'prophets-picked';

export default function ProphetsTab() {
  const palette = usePalette();
  const [slug, setSlug] = useState(() => findProphet(readJson(PICKED, isString) ?? '')?.slug ?? 'musa');
  const [picking, setPicking] = useState(false);
  const prophet = findProphet(slug);
  const name = prophet ? prophetName(prophet) : '';
  const pick = (next: string) => {
    setPicking(false);
    setSlug(next);
    writeJson(PICKED, next);
  };
  return (
    <View style={{ flex: 1 }}>
      <ProphetStory key={slug} slug={slug} inTab header={help => (
        <TopBar hub center help={help}>
          <BarPicker text={name} label={`اختر نبيًّا: ${name}`} onPress={() => setPicking(true)} />
        </TopBar>
      )} />
      <Sheet open={picking} onClose={() => setPicking(false)} palette={palette}>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}>
          {PROPHETS.map(p => {
            const mark = hereRow(palette, p.slug === slug, { padding: 12, label: prophetName(p) });
            return (
              <Pressable key={p.slug} onPress={() => pick(p.slug)} accessibilityRole="button" accessibilityState={{ selected: p.slug === slug }} accessibilityLabel={mark.accessibilityLabel}
                style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48 }, mark.style]}>
                <Text style={{ flex: 1, color: palette.ink, fontSize: 17 }}>{prophetName(p)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Sheet>
      <TabHint id="prophets" palette={palette} />
    </View>
  );
}

