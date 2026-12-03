import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import * as Clipboard from 'expo-clipboard';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { ayahBookmarkId, ayahHref, readDueMarks, subscribeDueMarks, toggleForgotten } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { sectionAt, surahTopicsOf } from '@shared/quran/surahTopics';
import { ayahText } from '@/lib/mushaf';
import { openAyahPage, openIntent } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import FloatingMenu, { type MenuAt } from '@/ui/FloatingMenu';
import { ayahMenuGroups, useAyahMenuFacts } from './AyahMenu';
import { AyahMenuContext, HeldAyahContext, heldAyahStore, type OpenAyahMenu } from '@/ui/ayahMenuContext';
import AyahPreviewSheet, { type Preview } from './AyahPreviewSheet';
import BalaghaSheet from './BalaghaSheet';
import NoteSheet from './NoteSheet';
import TopicSheet, { type TopicOpen } from './TopicSheet';
import { shareAyah } from './AyahShare';
import GharibSheet, { type GharibTarget } from './GharibSheet';
import IrabSheet, { type IrabTarget } from './IrabSheet';
import WordSheet from './WordSheet';
import { listen } from '@/lib/listen';
import { lemmasAtMushafWord } from '@shared/quran/words';
import { words } from '@/lib/words';

type Menu = { keys: readonly string[]; key: string; at: MenuAt; word?: number; from?: string };

export default function AyahMenuHost({ children }: { children: ReactNode }) {
  const palette = usePalette();
  const [menu, setShown] = useState<Menu | null>(null);
  const [held] = useState(heldAyahStore);
  const setMenu = useMemo(() => (next: Menu | null) => { setShown(next); held.set(next && { from: next.from, key: next.key, word: next.word }); }, [held]);
  const [irab, setIrab] = useState<IrabTarget | null>(null);
  const [gharib, setGharib] = useState<GharibTarget | null>(null);
  const [lemmas, setLemmas] = useState<number[] | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [balagha, setBalagha] = useState<string | null>(null);
  const [noting, setNoting] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicOpen | null>(null);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeDueMarks, readDueMarks);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const facts = useAyahMenuFacts(menu?.key);
  const open = useMemo<OpenAyahMenu>(() => (keys, at, word, from) => setMenu({ keys, key: word?.key ?? keys[0], at, word: word?.word, from }), [setMenu]);
  const key = menu?.key ?? '';
  const [surah, ayah] = key.split(':').map(Number);
  const close = () => setMenu(null);
  const path = usePathname();
  const params = useGlobalSearchParams<{ key?: string }>();
  const onItsPage = path === '/ayah' && params.key === key;
  const then = (act: (key: string) => void) => () => { close(); act(key); };
  const word = menu?.word;
  const wordLemmas = word === undefined ? [] : lemmasAtMushafWord(words, key, word);
  return (
    <AyahMenuContext.Provider value={open}>
      <HeldAyahContext.Provider value={held}>{children}</HeldAyahContext.Provider>
      {menu && (
        <FloatingMenu overlay at={menu.at} label={`الآية ${num(ayah)} من السورة ${num(surah)}`} onClose={close} palette={palette}
          groups={ayahMenuGroups(facts, {
            ayat: menu.keys.length > 1 ? { keys: menu.keys, picked: key, onPick: picked => setMenu({ ...menu, key: picked, word: undefined }) } : undefined,
            listen: then(at => listen(at)),
            page: onItsPage ? undefined : then(openAyahPage),
            mushaf: then(at => openIntent({ tab: 'read', at })),
            recite: then(at => openIntent({ tab: 'read', at, recite: true })),
            forgot: { on: !!due[key], onPress: () => toggleForgotten(key) },
            save: { on: bookmarks.some(item => item.id === ayahBookmarkId(key)), onPress: then(at => toggleBookmark({ id: ayahBookmarkId(at), text: ayahText(at), href: ayahHref(at) })) },
            note: { on: !!notes[key], onPress: then(setNoting) },
            tafsir: then(at => setPreview({ kind: 'tafsir', key: at })),
            irab: word === undefined ? undefined : then(at => setIrab({ key: at, word })),
            meaning: word === undefined ? undefined : then(at => setGharib({ key: at, word })),
            places: wordLemmas.length ? { label: `مواضع «${words.lemmas[wordLemmas[0]][0]}» في القرآن`, onPress: then(() => setLemmas(wordLemmas)) } : undefined,
            balagha: then(setBalagha),
            readings: then(at => setPreview({ kind: 'readings', key: at })),
            trees: then(at => setPreview({ kind: 'trees', key: at })),
            compare: then(at => setPreview({ kind: 'compare', key: at })),
            topics: surahTopicsOf(surah) ? then(() => setTopic({ surah, section: Math.max(0, sectionAt(surah, ayah)), ayah })) : undefined,
            copy: then(at => void Clipboard.setStringAsync(`«${ayahText(at)}»\n${surahName(surah)} ${num(ayah)}`)),
            share: then(at => shareAyah(at, palette, notes[at]?.text)),
          }, palette)} />
      )}
      <AyahPreviewSheet preview={preview} onClose={() => setPreview(null)} palette={palette} />
      <BalaghaSheet ayah={balagha} onClose={() => setBalagha(null)} palette={palette} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      <IrabSheet target={irab} onClose={() => setIrab(null)} palette={palette} />
      <GharibSheet target={gharib} onClose={() => setGharib(null)} palette={palette} />
      <WordSheet lemmas={lemmas} onClose={() => setLemmas(null)} palette={palette} />
      <TopicSheet open={topic} onClose={() => setTopic(null)} onJump={(s, a) => openIntent({ tab: 'read', at: `${s}:${a}` })} palette={palette} />
    </AyahMenuContext.Provider>
  );
}
