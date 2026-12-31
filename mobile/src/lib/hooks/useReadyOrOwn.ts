import { useRef, useState } from 'react';

export function useReadyOrOwn<Ready extends string, Value>({ from, value, write }: { from: Ready | 'own' | null; value: Value; write: (value: Value) => void }) {
  const [at, setAt] = useState(from);
  const kept = useRef<{ own: Value } | null>(null);
  return {
    at,
    ready: (id: Ready, answer: Value) => {
      if (at === 'own') kept.current = { own: value };
      setAt(id);
      write(answer);
    },
    own: (start: Value) => {
      if (at === 'own') return;
      setAt('own');
      write(kept.current ? kept.current.own : start);
    },
  };
}
