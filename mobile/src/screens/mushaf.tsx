import { useLocalSearchParams } from 'expo-router';
import Reader from '@/components/Reader';
import { parseWordSpan } from '@shared/quran/selection';

export default function MushafScreen() {
  const { at, word, through } = useLocalSearchParams<{ at: string; word?: string; through?: string }>();
  const words = parseWordSpan(word);
  return <Reader key={`${at}/${word ?? ''}/${through ?? ''}`} start={{ at, ...(words ? { words } : {}), ...(through ? { through } : {}) }} />;
}
