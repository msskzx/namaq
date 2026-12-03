import { useLocalSearchParams } from 'expo-router';
import Reader from '@/components/Reader';

export default function MushafScreen() {
  const { at, word } = useLocalSearchParams<{ at: string; word?: string }>();
  return <Reader key={`${at}/${word ?? ''}`} start={{ at, ...(word !== undefined ? { word: Number(word) } : {}) }} />;
}
