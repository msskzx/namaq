import { useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { ArrowLeft, ArrowRight, Check, CheckCheck, RotateCcw } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { FIRST_ITEMS, interestsAsked, pickedItems } from '@shared/interests';
import { setMemorizedAsked } from '@shared/memorized';
import { Text } from '@/ui/Text';
import { FullScreen } from '@/ui/Sheet';
import Button, { Row } from '@/ui/Button';
import type { Palette } from '@/lib/theme';
import { MemorizedPicker, useWholeQuran, WholeQuranButton } from '@/components/Memorized';
import { EVERY_ITEM, InterestTree } from '@/components/Interests';

function Heading({ title, line, palette }: { title: string; line: string; palette: Palette }) {
  return (
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      <Text style={{ color: palette.muted, fontSize: 15.5, lineHeight: 26, textAlign: 'right' }}>{line}</Text>
    </View>
  );
}

export default function Welcome({ palette }: { palette: Palette }) {
  const asked = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const [step, setStep] = useState<'memorized' | 'topics'>('memorized');
  const whole = useWholeQuran();
  const done = () => { setMemorizedAsked(); interestsAsked.write(); setStep('memorized'); newVisit(); };
  return (
    <FullScreen open={!asked} onClose={done} title="" end="تخطَّ" palette={palette}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        {step === 'memorized' ? <>
          <Heading title="ما تحفظ من القرآن؟" line="منه تأتيك أسئلة الحفظ والمراجعة. تغيّره متى شئت من الإعدادات." palette={palette} />
          <MemorizedPicker whole={whole} palette={palette} />
          <Row>
            <WholeQuranButton whole={whole} />
            <Button grow variant="primary" Icon={ArrowLeft} label="تابع" onPress={() => { setMemorizedAsked(); setStep('topics'); }} />
          </Row>
        </> : <>
          <Heading title="ماذا تحب أن يظهر لك؟" line="اخترنا لك ما يناسب البداية. افتح أي قسم لتغيّره." palette={palette} />
          <InterestTree palette={palette} />
          <View style={{ gap: 8 }}>
            <Row>
              <Button grow Icon={CheckCheck} label="اختر الكل" onPress={() => pickedItems.write(EVERY_ITEM)} />
              <Button grow Icon={RotateCcw} label="استعمل المقترح" onPress={() => pickedItems.write(FIRST_ITEMS)} />
            </Row>
            <Row>
              <Button Icon={ArrowRight} label="ارجع" onPress={() => setStep('memorized')} />
              <Button grow variant="primary" Icon={Check} label="ابدأ" onPress={done} />
            </Row>
          </View>
        </>}
      </ScrollView>
    </FullScreen>
  );
}
