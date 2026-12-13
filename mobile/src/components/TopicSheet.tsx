import { ScrollView, View } from 'react-native';
import { List } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import ExternalLink from '@/ui/ExternalLink';
import { num } from '@shared/quran/arabicNumber';
import { surahTopicsCredit, surahTopicsOf } from '@shared/quran/surahTopics';
import { citeLabel, citeUrl } from '@shared/quran/surahOrder';
import { surahAim } from '@shared/quran/surahAims';
import { surahNames } from '@/lib/branches';
import type { Palette } from '@/lib/theme';
import Sheet from '@/ui/Sheet';
import SurahTopics from './SurahTopics';

export type TopicOpen = { surah: number; section: number; ayah?: number };

// see docs/plans/surah-topics.md
export default function TopicSheet({ open, onClose, onJump, palette }: { open: TopicOpen | null; onClose: () => void; onJump: (surah: number, from: number, to: number) => void; palette: Palette }) {
  const topics = open ? surahTopicsOf(open.surah) : null;
  const aim = open ? surahAim(open.surah) : undefined;
  return (
    <Sheet open={!!topics} onClose={onClose} palette={palette}>
      {open && topics && <View style={{ flexShrink: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
          <List size={20} color={palette.muted} />
          <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{`موضوعات سورة ${surahNames[open.surah] ?? num(open.surah)}`}</Text>
        </View>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 4 }}>
          {aim && (
            <View style={{ paddingBottom: 10, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: palette.rule, gap: 2 }}>
              <Text selectable style={{ fontSize: 17, lineHeight: 30, textAlign: 'right', color: palette.ink }}>{aim.text}</Text>
              <ExternalLink url={citeUrl(aim.src)} color={palette.muted} size={13} style={{ textAlign: 'right', fontSize: 13 }}>{citeLabel(aim.src, num)}</ExternalLink>
            </View>
          )}
          <SurahTopics surah={open.surah} section={open.section} ayah={open.ayah} surface={palette.paper} palette={palette} onJump={(from, to) => { onClose(); onJump(open.surah, from, to); }} />
        </ScrollView>
        <Text style={{ marginHorizontal: 18, marginTop: 8, marginBottom: 10, textAlign: 'right', fontSize: 13, lineHeight: 22, color: palette.muted }}>{surahTopicsCredit(topics)}</Text>
      </View>}
    </Sheet>
  );
}
