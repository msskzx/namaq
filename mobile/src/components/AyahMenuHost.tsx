import { useMemo, useState, type ReactNode } from 'react';
import { pageOfAyah } from '@/lib/mushaf';
import { openIntent, openMushaf } from '@/lib/ways';
import { raised, usePalette, type Palette } from '@/lib/theme';
import { listen } from '@/lib/listen';
import { holdImmersive } from '@/lib/chrome';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { selectionOf, type HeldLines, type Selection } from '@shared/quran/selection';
import { AyahMenuContext, HeldAyahContext, heldAyahStore, type AyahMenuOpeners } from '@/ui/ayahMenuContext';
import type { MenuAt } from '@/ui/FloatingMenu';
import LiftedPage from '@/ui/LiftedPage';
import { inSight } from '@/ui/pageLift';
import AyahMenu, { type AyahMenuOpen } from './AyahMenu';
import NoteSheet from './NoteSheet';
import { IndexSheet } from './ReaderSheets';

function menuNow() {
  let shown: Menu | null = null;
  return { get: () => shown, set: (next: Menu | null) => { shown = next; } };
}

type Menu = { keys: readonly string[]; key: string; at: MenuAt; lines?: HeldLines; from?: string; anchor?: number; words?: Selection; holding?: boolean; palette?: Palette };

export default function AyahMenuHost({ children }: { children: ReactNode }) {
  const palette = usePalette();
  const [menu, setShown] = useState<Menu | null>(null);
  const [held] = useState(heldAyahStore);
  const [current] = useState(menuNow);
  const setMenu = useMemo(() => (next: Menu | null) => {
    current.set(next);
    setShown(next);
    held.set(next && { from: next.from, key: next.key, words: next.words });
  }, [held, current]);
  const [noting, setNoting] = useState<string | null>(null);
  const [phrase, setPhrase] = useState<{ text: string; key: string } | null>(null);
  const openers = useMemo<AyahMenuOpeners>(() => ({
    open: (keys, at, word, from, holding, lines, on) => setMenu({ keys, key: word?.key ?? keys[0], at, lines, from, holding, palette: on && raised(on), anchor: word?.word, words: word && selectionOf(word.key, word.word) }),
    drag: (from, now, at, done) => {
      const was = current.get();
      if (!was || was.from !== from || was.anchor === undefined) return;
      setMenu({ ...was, words: selectionOf(was.key, was.anchor, now), holding: !done, ...(done ? { at } : {}) });
    },
    release: from => {
      const was = current.get();
      if (was?.holding && was.from === from) setMenu({ ...was, holding: false });
    },
  }), [setMenu, current]);
  const open = useMemo<AyahMenuOpen | null>(() => (menu && !menu.holding ? { key: menu.key, words: menu.words, sight: inSight(menu.at.y, menu.lines), palette: menu.palette } : null), [menu]);
  const shown = !!open;
  useWhileOpen(() => (shown ? holdImmersive() : undefined), [shown]);
  return (
    <AyahMenuContext.Provider value={openers}>
      <LiftedPage over={<>
        <AyahMenu open={open} onClose={() => setMenu(null)} palette={palette}
          ayat={menu ? { keys: menu.keys, onPick: key => setMenu({ ...menu, key, anchor: undefined, words: undefined }) } : undefined}
          onMushaf={key => openMushaf(key)} onListen={listen} onRecite={at => openIntent({ tab: 'read', at, recite: true })} onNote={setNoting}
          onPhrase={text => setPhrase({ text, key: current.get()?.key ?? '' })}
          onJump={(surah, from, to) => openMushaf(`${surah}:${from}`, undefined, `${surah}:${to}`)} />
        <IndexSheet open={phrase !== null} query={phrase?.text} onClose={() => setPhrase(null)} onJump={to => openMushaf(to.key)} palette={palette} page={pageOfAyah(phrase?.key ?? '') ?? 1} />
        <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      </>}>
        <HeldAyahContext.Provider value={held}>{children}</HeldAyahContext.Provider>
      </LiftedPage>
    </AyahMenuContext.Provider>
  );
}
