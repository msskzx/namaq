import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import * as Clipboard from 'expo-clipboard';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { ayahBookmarkId, ayahHref, readDueMarks, subscribeDueMarks, toggleForgotten } from '@shared/ayahMarks';
import { isForgotten, isPhrase, selectedText, selectionOf, wordKeys, type Selection } from '@shared/quran/selection';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { sectionAt, surahTopicsOf } from '@shared/quran/surahTopics';
import { ayahMushafWords, ayahText, pageOfAyah } from '@/lib/mushaf';
import { openAyahPage, openIntent, openMushaf } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import FloatingMenu, { type MenuAt } from '@/ui/FloatingMenu';
import { ayahMenuGroups, PartChoice, useAyahMenuFacts, type PartBubble, type PartKind } from './AyahMenu';
import { isPartSaved, savedMarks, togglePartBookmark } from '@shared/ayahBookmarks';
import { IndexSheet } from './ReaderSheets';
import { AyahMenuContext, HeldAyahContext, heldAyahStore, type AyahMenuOpeners } from '@/ui/ayahMenuContext';
import type { ButtonBox } from '@/ui/ActButton';
import AyahSheet, { type AyahPart, type AyahSheetOpen } from './AyahSheet';
import NoteSheet from './NoteSheet';
import TopicSheet, { type TopicOpen } from './TopicSheet';
import { shareAyah } from './AyahShare';
import { listen } from '@/lib/listen';
import { lemmasAtMushafWord } from '@shared/quran/words';
import { words } from '@/lib/words';

function menuNow() {
  let shown: Menu | null = null;
  return { get: () => shown, set: (next: Menu | null) => { shown = next; } };
}

type Menu = { keys: readonly string[]; key: string; at: MenuAt; from?: string; anchor?: number; words?: Selection; dragging?: boolean; holding?: boolean; bubble?: PartBubble };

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
  const [sheet, setSheet] = useState<AyahSheetOpen | null>(null);
  const [noting, setNoting] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicOpen | null>(null);
  const [phrase, setPhrase] = useState<string | null>(null);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeDueMarks, readDueMarks);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const facts = useAyahMenuFacts(menu?.key);
  const openers = useMemo<AyahMenuOpeners>(() => ({
    open: (keys, at, word, from, holding) => setMenu({ keys, key: word?.key ?? keys[0], at, from, holding, anchor: word?.word, words: word && selectionOf(word.key, word.word) }),
    drag: (from, now, at, done) => {
      const was = current.get();
      if (!was || was.from !== from || was.anchor === undefined) return;
      setMenu({ ...was, words: selectionOf(was.key, was.anchor, now), dragging: !done, holding: !done, bubble: undefined, ...(done ? { at } : {}) });
    },
    release: from => {
      const was = current.get();
      if (was?.holding && was.from === from) setMenu({ ...was, holding: false, dragging: false });
    },
  }), [setMenu, current]);
  const key = menu?.key ?? '';
  const [surah, ayah] = key.split(':').map(Number);
  const close = () => setMenu(null);
  const path = usePathname();
  const params = useGlobalSearchParams<{ key?: string }>();
  const onItsPage = path === '/ayah' && params.key === key;
  const then = (act: (key: string) => void) => () => { close(); act(key); };
  const lit = menu?.words;
  const word = lit?.from;
  const wordLemmas = lit && !isPhrase(lit) ? lemmasAtMushafWord(words, key, lit.from) : [];
  const litKeys = lit ? wordKeys(lit) : [];
  const litText = lit ? selectedText(ayahMushafWords(key), lit) : '';
  const ayahForgot = !!due[key];
  const litForgot = isForgotten(litKeys, due);
  const savedWords = savedMarks(bookmarks).words;
  const ayahSaved = bookmarks.some(item => item.id === ayahBookmarkId(key));
  const litSaved = !!lit && isPartSaved(lit, savedWords);
  const toggleAyah = (at: string) => toggleBookmark({ id: ayahBookmarkId(at), text: ayahText(at), href: ayahHref(at) });
  const openBubble = (kind: PartKind) => (box: ButtonBox) => menu && setMenu({ ...menu, bubble: menu.bubble?.kind === kind ? undefined : { box, kind } });
  const part = (to: AyahPart) => then(at => setSheet({ key: at, part: to, word }));
  return (
    <AyahMenuContext.Provider value={openers}>
      <HeldAyahContext.Provider value={held}>{children}</HeldAyahContext.Provider>
      {menu && (
        <FloatingMenu overlay at={menu.holding ? null : menu.at} label={`الآية ${num(ayah)} من السورة ${num(surah)}`} onClose={close} palette={palette}
          groups={ayahMenuGroups(facts, {
            ayat: menu.keys.length > 1 ? { keys: menu.keys, picked: key, onPick: picked => setMenu({ ...menu, key: picked, anchor: undefined, words: undefined }) } : undefined,
            listen: then(at => listen(at)),
            page: onItsPage ? undefined : then(openAyahPage),
            mushaf: then(at => openMushaf(at)),
            recite: then(at => openIntent({ tab: 'read', at, recite: true })),
            forgot: lit
              ? { on: ayahForgot || litForgot, label: 'نسيت: الآية أو ما أضاءته', expanded: menu.bubble?.kind === 'forgot', onPressAt: openBubble('forgot') }
              : { on: ayahForgot, onPress: () => toggleForgotten(key) },
            save: lit
              ? { on: ayahSaved || litSaved, label: 'احفظ: الآية أو ما أضاءته', expanded: menu.bubble?.kind === 'save', onPressAt: openBubble('save') }
              : { on: ayahSaved, onPress: then(toggleAyah) },
            note: { on: !!notes[key], onPress: then(setNoting) },
            tafsir: part('tafsir'),
            irab: word === undefined ? undefined : part('irab'),
            meaning: word === undefined ? undefined : part('meaning'),
            places: lit && isPhrase(lit)
              ? { label: `مواضع «${litText}» في القرآن`, onPress: then(() => setPhrase(litText)) }
              : wordLemmas.length ? { label: `مواضع «${words.lemmas[wordLemmas[0]][0]}» في القرآن`, onPress: part('places') } : undefined,
            balagha: part('balagha'),
            readings: part('readings'),
            trees: part('trees'),
            compare: part('compare'),
            topics: surahTopicsOf(surah) ? then(() => setTopic({ surah, section: Math.max(0, sectionAt(surah, ayah)), ayah })) : undefined,
            copy: then(at => void Clipboard.setStringAsync(`«${ayahText(at)}»\n${surahName(surah)} ${num(ayah)}`)),
            share: then(at => shareAyah(at, palette, notes[at]?.text)),
          }, palette)} />
      )}
      {menu?.bubble && lit && !menu.dragging && (
        <PartChoice bubble={menu.bubble} part={litText} {...(menu.bubble.kind === 'save'
          ? { ayahOn: ayahSaved, partOn: litSaved, onAyah: () => toggleAyah(key), onPart: () => togglePartBookmark(lit, litText, ayahHref(key), savedWords) }
          : { ayahOn: ayahForgot, partOn: litForgot, onAyah: () => toggleForgotten(key), onPart: () => toggleForgotten(litKeys) })}
          onClose={() => setMenu({ ...menu, bubble: undefined })} overlay palette={palette} />
      )}
      <IndexSheet open={phrase !== null} query={phrase} onClose={() => setPhrase(null)} onJump={to => openMushaf(to.key)} palette={palette} page={pageOfAyah(key) ?? 1} />
      <AyahSheet open={sheet} onClose={() => setSheet(null)} palette={palette} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      <TopicSheet open={topic} onClose={() => setTopic(null)} onJump={(s, a) => openMushaf(`${s}:${a}`)} palette={palette} />
    </AyahMenuContext.Provider>
  );
}
