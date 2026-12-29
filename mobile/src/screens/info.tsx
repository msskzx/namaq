import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/ui/Text';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageTitle from '@/ui/PageTitle';
import Card from '@/ui/Card';
import ExternalLink from '@/ui/ExternalLink';
import Button from '@/ui/Button';
import { shownUses } from '@/lib/games';
import { goTo } from '@/lib/ways';
import { usePalette, type Palette } from '@/lib/theme';
import { ABOUT_CONTENTS, ABOUT_INTRO, ABOUT_REFERENCES, ATTRIBUTIONS_INTRO, NAMAQ_FORMS, NAMAQ_NAME, SOURCE_EXTRAS } from '@shared/infoPages';
import { PRIVACY, PRIVACY_UPDATED } from '@shared/privacy';
import { GROUPS, SOURCES, type Source } from '@shared/sources';

export type InfoPage = 'about' | 'privacy' | 'attributions';
export const INFO_TITLES: Record<InfoPage, string> = { about: 'عن نمق', attributions: 'المصادر والتراخيص', privacy: 'سياسة الخصوصية' };

const paragraph = (palette: Palette, muted = false) => ({ color: muted ? palette.muted : palette.ink, fontSize: muted ? 15 : 17, lineHeight: muted ? 26 : 30, textAlign: 'right' as const });
const heading = (palette: Palette) => ({ color: palette.ink, fontSize: 20, textAlign: 'right' as const, marginTop: 8 });

function About({ palette }: { palette: Palette }) {
  const name = NAMAQ_NAME.ar;
  return (
    <>
      <Text style={paragraph(palette)}>{ABOUT_INTRO.ar}</Text>
      <Text accessibilityRole="header" style={heading(palette)}>ما فيه</Text>
      {ABOUT_CONTENTS.map(({ title, body }) => (
        <Text key={title.ar} style={paragraph(palette)}><Text style={{ color: palette.ink, fontWeight: '700' }}>{title.ar}: </Text>{body.ar}</Text>
      ))}
      <Text accessibilityRole="header" style={heading(palette)}>منهجه ومراجعه</Text>
      {ABOUT_REFERENCES.map(text => <Text key={text.ar} style={paragraph(palette)}>{text.ar}</Text>)}
      <View style={{ alignSelf: 'flex-start' }}><Button label={INFO_TITLES.attributions} onPress={() => goTo('/attributions')} /></View>
      <Text accessibilityRole="header" style={heading(palette)}>اسم نمق</Text>
      {[name.verb, name.noun].map(entry => (
        <Card key={entry.title} palette={palette} gap={4}>
          <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{entry.title}</Text>
          <Text style={paragraph(palette)}>{entry.definition}</Text>
          {entry.forms.filter(form => form !== entry.definition).map(form => <Text key={form} style={paragraph(palette, true)}>{form}</Text>)}
        </Card>
      ))}
      <Text style={[paragraph(palette, true), { textAlign: 'center' }]}>{NAMAQ_FORMS.join(' · ')}</Text>
    </>
  );
}

function Privacy({ palette }: { palette: Palette }) {
  return (
    <>
      <Text style={paragraph(palette, true)}>{PRIVACY_UPDATED.ar}</Text>
      {PRIVACY.map(({ title, body, points, link }) => (
        <View key={title.ar} style={{ gap: 4 }}>
          <Text accessibilityRole="header" style={heading(palette)}>{title.ar}</Text>
          <Text style={paragraph(palette)}>{body.ar}</Text>
          {points?.map(point => <Text key={point.ar} style={paragraph(palette)}>• {point.ar}</Text>)}
          {link && <View style={{ alignItems: 'flex-start' }}><ExternalLink url={link.url} color={palette.ink} size={17}>{link.label.ar}</ExternalLink></View>}
        </View>
      ))}
    </>
  );
}

function Line({ label, children, palette }: { label: string; children: React.ReactNode; palette: Palette }) {
  return <Text style={paragraph(palette)}><Text style={{ color: palette.muted }}>{label}</Text>{children}</Text>;
}

const appUse = (use: string) => use.replace(/،? في تطبيق الهاتف$/, '');

function SourceCard({ source, palette }: { source: Source; palette: Palette }) {
  const extra = SOURCE_EXTRAS[source.id];
  const uses = shownUses(source.uses);
  return (
    <Card uncapped="home" palette={palette} gap={2}>
      <Text style={{ color: palette.ink, fontSize: 19, textAlign: 'right', marginBottom: 4 }}>{source.title.ar}</Text>
      {source.author && <Line label="المؤلف: " palette={palette}>{source.author.ar}</Line>}
      {source.edition && <Line label="الطبعة: " palette={palette}>{source.edition}</Line>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={[paragraph(palette), { color: palette.muted }]}>المصدر:</Text>
        <ExternalLink url={source.link.url} color={palette.ink} size={17}>{source.link.label}</ExternalLink>
      </View>
      <Line label="الترخيص: " palette={palette}>{source.licence.ar}</Line>
      {uses.length > 0 && <Line label="يُستعمل في: " palette={palette}>{uses.map(use => appUse(use.ar)).join('، ')}</Line>}
      {extra?.links?.flat().map(link => (
        <View key={link.url} style={{ alignItems: 'flex-start' }}>
          {link.prefix.ar ? <Text style={paragraph(palette, true)}>{link.prefix.ar}</Text> : null}
          <ExternalLink url={link.url} color={palette.ink} size={17}>{link.label.ar}</ExternalLink>
        </View>
      ))}
      {extra?.notes.map(note => <Text key={note.ar} style={[paragraph(palette, true), { marginTop: 4 }]}>{note.ar}</Text>)}
    </Card>
  );
}

function Attributions({ palette }: { palette: Palette }) {
  return (
    <>
      <Text style={paragraph(palette)}>{ATTRIBUTIONS_INTRO.ar}</Text>
      {GROUPS.map(({ group, title }) => (
        <View key={group} style={{ gap: 12 }}>
          <Text accessibilityRole="header" style={heading(palette)}>{title.ar}</Text>
          {SOURCES.filter(source => source.group === group && !source.websiteOnly).map(source => <SourceCard key={source.id} source={source} palette={palette} />)}
        </View>
      ))}
    </>
  );
}

export default function InfoScreen({ page }: { page: InfoPage }) {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const Body = page === 'about' ? About : page === 'privacy' ? Privacy : Attributions;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        <PageTitle text={INFO_TITLES[page]} />
        <Body palette={palette} />
      </ScrollView>
    </View>
  );
}

export const AboutScreen = () => <InfoScreen page="about" />;
export const PrivacyScreen = () => <InfoScreen page="privacy" />;
export const AttributionsScreen = () => <InfoScreen page="attributions" />;
