import { useState } from 'react';
import { usePathname } from 'expo-router';
import GuideNote from '@/ui/GuideNote';
import { useTopBarSpace } from '@/ui/topBarSpace';
import { useAfter } from '@/lib/hooks/useAfter';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useKeyboardHeight } from '@/lib/keyboard';
import { hearDone } from '@/lib/quizSounds';
import { leaveStep, nextPress, STEPS, useGuidance } from '@/lib/guides';

const PAGE_SETTLED = 600;
const ARRIVED_FOR = 5000;
const ABOVE_FOOT: Record<string, number> = { '/atlas': 200, '/read': 72 };

export default function GuideBubble() {
  const guiding = useGuidance();
  const path = usePathname();
  const { arrived, below, press } = guiding;
  const top = useTopBarSpace();
  const keyboard = useKeyboardHeight(!!guiding.step);
  const reciting = arrived === STEPS.recite.arrived || !!press;
  const foot = path === '/read' && !reciting ? 0 : ABOVE_FOOT[path];
  if (arrived) return <><GuideNote key={arrived} says={arrived} done below={path === '/battle' ? top : below} foot={foot} closeLabel="أغلق" onClose={leaveStep} /><LeaveSoon key={`${arrived} leaves`} quiet={arrived === STEPS.recite.arrived} /></>;
  const says = nextPress(guiding, path);
  return says ? <GuideNote key={says} says={says} below={below} foot={foot} keyboard={keyboard} closeLabel="أوقف المساعدة" onClose={leaveStep} /> : null;
}

function LeaveSoon({ quiet }: { quiet: boolean }) {
  const path = usePathname();
  useOnChange([], () => { if (!quiet) hearDone(); });
  const [settledAt, setSettledAt] = useState<string>();
  useAfter(PAGE_SETTLED, () => setSettledAt(path));
  useAfter(ARRIVED_FOR, leaveStep);
  useOnChange([path, settledAt], () => { if (settledAt !== undefined && path !== settledAt) leaveStep(); });
  return null;
}
