import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { pushPage } from '@/lib/ways';
import { ArrowLeft } from 'lucide-react-native';
import { NAME_MAX } from '@shared/party/rules';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Button from '@/ui/Button';
import { Section } from '@/components/QuizForm';
import { NoPartyServer, playerId, saveName, savedName, startParty } from '@/lib/party';
import Field from '@/ui/Field';
import { SECTION_LINE } from '@/lib/sectionLines';

const toLatin = (text: string) => text.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '');

export default function PartyStart() {
  const { palette, onScroll, atHead } = usePicturePage('party');
  const bottom = useTabBarSpace();
  const [name, setName] = useState(savedName);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const start = async () => {
    if (busy || !name.trim()) return;
    setBusy(true);
    setError(null);
    saveName(name);
    try {
      pushPage(`/quiz/party/${await startParty(playerId(), name.trim())}`);
    } catch (problem) {
      setError(problem instanceof NoPartyServer ? 'لم يُضبط خادم الاختبار الجماعي في هذه النسخة.' : 'تعذر بدء الاختبار. تحقق من الاتصال وحاول مرة أخرى.');
    }
    setBusy(false);
  };
  const join = () => {
    if (!/^\d{6}$/.test(code)) return;
    if (name.trim()) saveName(name);
    pushPage(`/quiz/party/${code}`);
  };
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TopBar back={() => router.back()} />
        <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 14, paddingBottom: bottom }} keyboardShouldPersistTaps="handled">
          <PageHead art="party" title="اختبار جماعي" line={SECTION_LINE.party} palette={palette} />
          <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>
            يبدأ أحدكم الاختبار ويشارك رقمه، ويدخل الباقون من أجهزتهم. يجيب الجميع السؤال نفسه، وتظهر الإجابة والترتيب بعد أن يجيب الكل.
          </Text>
          <Section uncapped="task" title="اسمك" palette={palette}>
            <Field value={name} onChangeText={setName} maxLength={NAME_MAX} autoComplete="nickname" label="اسمك" placeholder="اكتب اسمك" palette={palette} />
          </Section>
          <Section uncapped="task" title="ابدأ اختبارًا" palette={palette}>
            {error ? <Text accessibilityRole="alert" style={{ color: palette.miss, textAlign: 'right' }}>{error}</Text> : null}
            {!name.trim() ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>اكتب اسمك أولًا.</Text> : null}
            <View style={{ alignItems: 'flex-start' }}>
              <Button variant="primary" Icon={ArrowLeft} label={busy ? 'يبدأ…' : 'ابدأ'} disabled={!name.trim() || busy} onPress={start} />
            </View>
          </Section>
          <Section uncapped="task" title="انضم إلى اختبار" palette={palette}>
            <Field code value={code} onChangeText={text => setCode(toLatin(text).slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="رقم الاختبار" label="رقم الاختبار" palette={palette} />
            <View style={{ alignItems: 'flex-start' }}>
              <Button variant="primary" Icon={ArrowLeft} label="انضم" disabled={code.length !== 6} onPress={join} />
            </View>
          </Section>
        </ScrollView>
      </KeyboardAvoidingView>
    </PicturePage>
  );
}

