import { useRef, useState, type ReactNode } from 'react';
import { inTurn, type TurnGroup } from '@/lib/idle';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

export default function InTurn({ now = false, group, children }: { now?: boolean; group?: TurnGroup; children: ReactNode }) {
  const [come, setCome] = useState(now);
  const finish = useRef<() => void>(() => {});
  useWhileOpen(() => {
    if (come) return;
    return inTurn(done => {
      finish.current = done;
      setCome(true);
    }, group);
  });
  useOnChange([come], () => { if (come) finish.current(); });
  return come ? children : null;
}
