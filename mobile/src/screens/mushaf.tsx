import { useLocalSearchParams } from 'expo-router';
import Reader from '@/components/Reader';

export default function MushafScreen() {
  const { at, word, through } = useLocalSearchParams<{ at: string; word?: string; through?: string }>();
  return <Reader key={`${at}/${word ?? ''}/${through ?? ''}`} start={{ at, ...(word !== undefined ? { word: Number(word) } : {}), ...(through ? { through } : {}) }} />;
}
