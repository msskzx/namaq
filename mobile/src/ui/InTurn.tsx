import { useRef, useState, type ReactNode } from 'react';
import { inTurn } from '@/lib/idle';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

export default function InTurn({ children }: { children: ReactNode }) {
  const [come, setCome] = useState(false);
  const finish = useRef<() => void>(() => {});
  useWhileOpen(() => inTurn(done => {
    finish.current = done;
    setCome(true);
  }));
  useOnChange([come], () => { if (come) finish.current(); });
  return come ? children : null;
}
