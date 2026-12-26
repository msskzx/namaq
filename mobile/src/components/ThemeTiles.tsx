import { Pressable, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Check } from 'lucide-react-native';
import { MODE_PREVIEW, THEME_TILES, cardColour, currentTile, tintSurfaces, type CardMode } from '@shared/cardTint';
import { PrintedFrame, PrintedTitle } from './PrintedOrnament';
import { cardTints, markMode, mushafLook, themeChoice, type MushafLook } from '@/lib/settings';
import { MARK_MODE_NAMES, MARK_MODES, MARK_SETTING_LABEL, type Likeness } from '@shared/quran/wordMatch';
import { markSampleKinds } from '@shared/markSample';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';
import { modeTones } from '@/lib/marks';
import Card from '@/ui/Card';
import { MiniQuran } from './quran/text/AyahFlow';
import { MARK_SAMPLE, SAMPLE_AYAH, TILE_SHARE } from '@shared/viewPreview';
import { fillStyle } from '@/ui/fillStyle';

function Mini({ mode, tint, small }: { mode: CardMode; tint: string; small?: boolean }) {
  const colours = MODE_PREVIEW[mode];
  const card = cardColour(mode, tint);
  const share = small ? TILE_SHARE.half : TILE_SHARE.tile;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tintSurfaces(mode, tint)?.paper ?? colours.page }}>
      <View style={{ width: small ? '86%' : '76%', height: '66%', justifyContent: 'center', borderWidth: 1, borderColor: colours.rule, borderRadius: 5, backgroundColor: card, overflow: 'hidden' }}>
        <MiniQuran share={share} lines={1} look={{ color: colours.ink }}>{SAMPLE_AYAH.start}</MiniQuran>
        <MiniQuran share={share} lines={1} look={{ color: colours.ink }}>{SAMPLE_AYAH.end} <Text style={{ color: colours.accent, fontWeight: '700' }}>{SAMPLE_AYAH.ending}</Text></MiniQuran>
      </View>
    </View>
  );
}

export function Tile({ name, on, onPress, palette, children }: { name: string; on: boolean; onPress: () => void; palette: Palette; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name}
      style={({ pressed }) => ({ width: '31%', gap: 5, alignItems: 'center', opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: 12, borderWidth: 2, borderColor: on ? palette.accent : 'transparent', padding: 2 }}>
        <View style={{ flex: 1, flexDirection: 'row', borderRadius: 9, borderWidth: 1, borderColor: palette.rule, overflow: 'hidden' }}>{children}</View>
        {on && <View style={{ position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', ...fillStyle(palette, true) }}>
          <Check size={10} strokeWidth={3} color={palette.onAccent} />
        </View>}
      </View>
      <Text style={{ color: on ? palette.ink : palette.muted, fontSize: 13, fontWeight: on ? '600' : '400' }}>{name}</Text>
    </Pressable>
  );
}

export default function ThemeTiles({ palette }: { palette: Palette }) {
  const [theme, setTheme] = themeChoice.use();
  const [tints, setTints] = cardTints.use();
  const current = currentTile(theme, tints);
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>المظهر</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="المظهر" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {THEME_TILES.map(tile => {
          const on = current === tile.key;
          const choose = () => {
            if (tile.mode !== 'system') setTints({ ...tints, [tile.mode]: tile.key });
            setTheme(tile.mode);
          };
          return (
            <Tile key={tile.key} name={tile.ar} on={on} onPress={choose} palette={palette}>
              {tile.mode === 'system'
                ? <><Mini mode="light" tint={tints.light} small /><Mini mode="dark" tint={tints.dark} small /></>
                : <Mini mode={tile.mode} tint={tile.key} />}
            </Tile>
          );
        })}
      </View>
    </View>
  );
}

function MarkedAyah({ share, tones, lines, palette }: { share: number; tones: Partial<Record<Likeness, string>>; lines?: number; palette: Palette }) {
  const kinds = markSampleKinds();
  return (
    <MiniQuran share={share} lines={lines} look={{ color: palette.ink }}>
      {MARK_SAMPLE.words.map((word, at) => {
        const tone = kinds[at] && tones[kinds[at]!];
        return <Text key={at} style={tone ? { backgroundColor: tone } : undefined}>{at ? ' ' : ''}{word}</Text>;
      })}
    </MiniQuran>
  );
}

export function MarkTiles({ palette }: { palette: Palette }) {
  const [mode, setMode] = markMode.use();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{MARK_SETTING_LABEL.ar}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={MARK_SETTING_LABEL.ar} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {MARK_MODES.map(option => (
          <Tile key={option} name={MARK_MODE_NAMES[option].ar} on={mode === option} onPress={() => setMode(option)} palette={palette}>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, backgroundColor: palette.card }}>
              <MarkedAyah share={TILE_SHARE.words} lines={2} tones={modeTones(palette, option)} palette={palette} />
            </View>
          </Tile>
        ))}
      </View>
    </View>
  );
}

export function LookPreview({ palette }: { palette: Palette }) {
  const [mode] = markMode.use();
  const [surah, ayah] = MARK_SAMPLE.key.split(':').map(Number);
  return (
    <Card palette={palette} pad={[10, 14]} gap={4} node>
      <Text style={{ color: palette.muted, fontSize: 13 }}>هكذا تبدو البطاقات الآن</Text>
      <MarkedAyah share={0.8} tones={modeTones(palette, mode)} palette={palette} />
      <Text style={{ color: palette.muted, fontSize: 12 }}>{`${surahName(surah)} ${num(ayah)}`}</Text>
    </Card>
  );
}

export const MUSHAF_LOOK_NAMES = { printed: 'كالمطبوع', calm: 'هادئ' } satisfies Record<MushafLook, string>;
const MUSHAF_LOOKS: MushafLook[] = ['printed', 'calm'];

function MiniPage({ look, palette }: { look: MushafLook; palette: Palette }) {
  const lines = [0, 1, 2].map(at => <View key={at} style={{ height: 1.5, borderRadius: 1, backgroundColor: palette.muted, opacity: 0.7 }} />);
  if (look === 'printed') {
    return (
      <View style={{ width: 90, height: 62, paddingHorizontal: 13, paddingVertical: 12.5, justifyContent: 'space-between' }}>
        <PrintedFrame room={11} palette={palette} />
        <View style={{ height: 14 }}><PrintedTitle width={64} height={14} ring={7} palette={palette} /></View>
        {lines}
      </View>
    );
  }
  return (
    <View style={{ width: 84, height: 58, borderWidth: 1, borderColor: palette.rule, padding: 1.5 }}>
      <View style={{ flex: 1, borderWidth: 1, borderColor: palette.rule, padding: 6, justifyContent: 'space-between' }}>
        <View style={{ height: 14, borderWidth: 1, borderColor: palette.rule }} />
        {lines}
      </View>
    </View>
  );
}

export function MushafLookTiles({ palette }: { palette: Palette }) {
  const [look, setLook] = mushafLook.use();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>شكل صفحة المصحف</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="شكل صفحة المصحف" style={{ flexDirection: 'row', gap: 10 }}>
      {MUSHAF_LOOKS.map(option => (
        <Tile key={option} name={MUSHAF_LOOK_NAMES[option]} on={look === option} onPress={() => setLook(option)} palette={palette}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.card }}><MiniPage look={option} palette={palette} /></View>
        </Tile>
      ))}
      </View>
    </View>
  );
}
