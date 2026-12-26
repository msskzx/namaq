import { Pressable, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/Text';
import { BookOpen, ChevronLeft, Hand, Palette as PaletteIcon, PenLine, Paintbrush, Play, Pointer, ShieldCheck, Timer, Vibrate, Volume2 } from 'lucide-react-native';
import { goTo } from '@/lib/ways';
import Logo from '@/ui/Logo';
import ThemeTiles, { LookPreview, MUSHAF_LOOK_NAMES, MarkTiles, MushafLookTiles } from './ThemeTiles';
import Card from '@/ui/Card';
import SettingRow from '@/ui/SettingRow';
import { THEME_TILES, currentTile } from '@shared/cardTint';
import { MARK_MODE_NAMES } from '@shared/quran/wordMatch';
import { interestsAsked } from '@shared/interests';
import MoveList from './MoveList';
import { GestureSettings } from './ReaderSheets';
import { replayHints } from '@/lib/moveHints';
import { around, besideLayout, cardTints, haptics, markMode, mushafLook, mushafSpread, penRule, quizSounds, tajweedColours, themeChoice } from '@/lib/settings';
import Toggle from '@/ui/Toggle';
import Button, { Row } from '@/ui/Button';
import ColourKey from '@/ui/ColourKey';
import { TAJWEED_RULES } from '@shared/quran/tajweed';
import { FEATURE_ICON } from './featureIcons';
import { isTablet } from '@/ui/column';
import { MemorizedSetting } from './Memorized';
import { InterestsSetting } from './Interests';
import { PEN_NAMES, PenSetting } from './recite/PenSetting';
import type { Palette } from '@/lib/theme';
import { runWhenIdle } from '@/lib/idle';
import { STORE_BUILD } from '@/lib/storeBuild';

export function MushafSettings({ palette }: { palette: Palette }) {
  const [theme] = themeChoice.use();
  const [tints] = cardTints.use();
  const [marks] = markMode.use();
  const [spread] = mushafSpread.use();
  const [beside] = besideLayout.use();
  const [pen] = penRule.use();
  const [tajweed] = tajweedColours.use();
  const [look] = mushafLook.use();
  const { width, height } = useWindowDimensions();
  const tablet = isTablet(width, height);
  const lookLabel = `${THEME_TILES.find(tile => tile.key === currentTile(theme, tints))?.ar ?? ''} · ${MARK_MODE_NAMES[marks].ar}`;
  const mushafLabel = [...(tablet ? [spread ? 'صفحتان حين يُمال الجهاز' : 'صفحة واحدة'] : []), beside ? 'المقارنة جنبًا إلى جنب دائمًا' : 'المقارنة بحسب طولها'].join(' · ');
  return (
    <>
      <SettingRow Icon={PaletteIcon} title="المظهر" value={lookLabel} palette={palette}>
        <View style={{ gap: 16, paddingBottom: 8 }}>
          <LookPreview palette={palette} />
          <ThemeTiles palette={palette} />
          <MarkTiles palette={palette} />
        </View>
      </SettingRow>
      <SettingRow Icon={BookOpen} title="المصحف والآيات" value={mushafLabel} palette={palette}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <AroundSetting palette={palette} />
          <BesideSetting palette={palette} />
          {tablet ? <SpreadSetting palette={palette} /> : null}
        </View>
      </SettingRow>
      <SettingRow Icon={BookOpen} title="شكل الصفحة" value={MUSHAF_LOOK_NAMES[look]} palette={palette}>
        <MushafLookTiles palette={palette} />
      </SettingRow>
      <SettingRow Icon={Paintbrush} title="ألوان التجويد" value={tajweed ? 'ظاهرة' : 'مخفية'} palette={palette}>
        <TajweedSetting palette={palette} />
      </SettingRow>
      <SettingRow Icon={Pointer} title="طريقة استخدام المصحف" value="اضغط سطرًا لترى شرحه على الصفحة" palette={palette}>
        <MoveList palette={palette} />
      </SettingRow>
      <SettingRow Icon={Hand} title="اللمسات في المصحف" value="القراءة والتسميع" palette={palette}>
        <View style={{ paddingBottom: 8 }}><GestureSettings palette={palette} mode="read" /></View>
      </SettingRow>
      <SettingRow Icon={PenLine} title="التسميع بالقلم" value={PEN_NAMES[pen]} palette={palette}>
        <View style={{ paddingBottom: 8 }}><PenSetting palette={palette} /></View>
      </SettingRow>
    </>
  );
}

const REPLAY_AFTER = 400;

const LINKS = [
  { href: '/about' as const, label: 'عن نمق', Icon: null },
  { href: '/attributions' as const, label: 'المصادر والتراخيص', Icon: BookOpen },
  { href: '/privacy' as const, label: 'سياسة الخصوصية', Icon: ShieldCheck },
  { href: '/startup' as const, label: 'زمن الفتح', Icon: Timer },
];
const SHOWN_LINKS = LINKS.filter(link => link.href !== '/startup' || !STORE_BUILD);

export default function SettingsList({ palette }: { palette: Palette }) {
  const replay = () => { goTo('/'); runWhenIdle([() => { replayHints(); interestsAsked.again(); }], REPLAY_AFTER, 'settings: show the welcome again'); };
  return (
    <>
      <Card palette={palette} pad={[6, 14]} gap={6}>
        <InterestsSetting palette={palette} />
        <MemorizedSetting palette={palette} />
      </Card>
      <Card palette={palette} pad={[6, 14]} gap={6}>
        <MushafSettings palette={palette} />
      </Card>
      <Card palette={palette} pad={[14, 14]} gap={14}>
        <HapticsSetting palette={palette} />
        <QuizSoundsSetting palette={palette} />
      </Card>
      <Card palette={palette} pad={[0, 14]}>
        <Pressable onPress={replay} accessibilityRole="button" accessibilityLabel="اعرض الترحيب من جديد"
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: `${palette.rule}55`, opacity: pressed ? 0.6 : 1 })}>
          <Play size={20} color={palette.ink} />
          <Text style={{ flex: 1, color: palette.ink, fontSize: 16 }}>اعرض الترحيب من جديد</Text>
        </Pressable>
        {SHOWN_LINKS.map((link, i) => (
          <Pressable key={link.href} onPress={() => goTo(link.href)} accessibilityRole="link" accessibilityLabel={link.label}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: i < SHOWN_LINKS.length - 1 ? 1 : 0, borderColor: `${palette.rule}55`, opacity: pressed ? 0.6 : 1 })}>
            {link.Icon ? <link.Icon size={20} color={palette.ink} /> : <Logo size={22} />}
            <Text style={{ flex: 1, color: palette.ink, fontSize: 16 }}>{link.label}</Text>
            <ChevronLeft size={16} color={palette.muted} />
          </Pressable>
        ))}
      </Card>
    </>
  );
}

function AroundSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = around.use();
  return <Toggle on={on} onChange={setOn} label="إظهار الآيات المحيطة افتراضيًا" palette={palette} />;
}

function BesideSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = besideLayout.use();
  return <Toggle on={on} onChange={setOn} label="المقارنة جنبًا إلى جنب دائمًا، ولو كانت آية بآية" palette={palette} />;
}

function TajweedSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = tajweedColours.use();
  return (
    <View style={{ gap: 12, paddingBottom: 8 }}>
      <Toggle on={on} onChange={setOn} label="لوّن أحكام التجويد في الآيات" palette={palette} />
      <ColourKey items={TAJWEED_RULES.map(({ id, name }) => ({ key: id, label: name, colour: palette.tajweed[id] }))} palette={palette} />
      <Row><Button label="الأحكام في «تحفة الأطفال»" Icon={FEATURE_ICON.tuhfa} onPress={() => goTo('/tuhfa')} /></Row>
    </View>
  );
}

function SpreadSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = mushafSpread.use();
  return (
    <View style={{ gap: 2 }}>
      <Toggle on={on} onChange={setOn} label="صفحتان متقابلتان في المصحف والكتب" palette={palette} />
      <Text style={{ color: palette.muted, fontSize: 13 }}>حين يُمال الجهاز، كالمصحف المطبوع. وإن أُوقفت فصفحة واحدة.</Text>
    </View>
  );
}

function QuizSoundsSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = quizSounds.use();
  return (
    <View style={{ gap: 2 }}>
      <Toggle on={on} onChange={setOn} label="أصوات الاختبار" Icon={Volume2} palette={palette} />
      <Text style={{ color: palette.muted, fontSize: 13 }}>عند الإجابة وفي آخر ثواني الوقت. لا صوت والهاتف على الصامت.</Text>
    </View>
  );
}

function HapticsSetting({ palette }: { palette: Palette }) {
  const [on, setOn] = haptics.use();
  return <Toggle on={on} onChange={setOn} label="اهتزاز خفيف عند فتح أزرار البطاقة أو الآية" Icon={Vibrate} palette={palette} />;
}
