import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

export type KeyPress = { key: string; meta: boolean; ctrl: boolean; alt: boolean; typing: boolean };

export function useKeys(onKey: (press: KeyPress) => boolean) {
  const latest = useRef(onKey);
  useEffect(() => { latest.current = onKey; });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const call = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || !!target.isContentEditable);
      const handled = latest.current({ key: event.key, meta: event.metaKey, ctrl: event.ctrlKey, alt: event.altKey, typing });
      if (handled) event.preventDefault();
    };
    window.addEventListener('keydown', call);
    return () => window.removeEventListener('keydown', call);
  }, []);
}

export const plainKey = (press: KeyPress) => !press.meta && !press.ctrl && !press.alt && !press.typing;
