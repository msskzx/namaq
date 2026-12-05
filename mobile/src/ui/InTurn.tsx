import { startTransition, useState, type ReactNode } from 'react';
import { inTurn } from '@/lib/idle';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

export default function InTurn({ children }: { children: ReactNode }) {
  const [come, setCome] = useState(false);
  useWhileOpen(() => inTurn(() => startTransition(() => setCome(true))));
  return come ? children : null;
}
