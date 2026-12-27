import { useRef, useState, type ComponentRef } from 'react';
import { PixelRatio, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { copyText } from '@shared/copyText';
import { reportError } from '@shared/errors';
import { num } from '@shared/quran/arabicNumber';
import { ofBook, sceneKeys, topicOf, type DrawnScene } from '@shared/scenes/drawn';
import { HEIGHT, WIDTH } from '@shared/scenes/live/pen';
import { cutAfter, scenePassage } from '@shared/scenes/drawn/words';
import { drawnText } from '@/lib/drawnText';
import { useLater } from '@/lib/hooks/useLater';
import { useLatestRun } from '@/lib/hooks/useLatestRun';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { LinksOff } from '@/lib/linksOff';
import { sceneEnded, scenePageSaved, sceneShared, useSceneJobs, type SceneJob } from '@/lib/sceneShare';
import { CAPTURE_RESULT, mayWriteImages, shareImageFile, writeImage } from '@/lib/shareFile';
import { usePalette } from '@/lib/theme';
import { SharedPicture } from '@/ui/cardContext';
import { refLines } from '@/ui/CardShare';
import GlassBar from '@/ui/GlassBar';
import { passagesPiece } from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import { ayatPieces } from '../quran/text/CopyAyat';
import DrawnPicture, { usePictureSize } from './DrawnPicture';
import { drawnSourceList, pageSources, sceneSources } from './DrawnWords';

const SETTLE_MS = 200;
const GIVE_UP_MS = 20_000;
const NOTE_MS = 3000;
const OVER_BARS = 100;

function sceneText(scene: DrawnScene) {
  if (ofBook(scene)) return copyText([passagesPiece(scene.pages.map(page => scenePassage(scene, page, drawnText)), scene.pages.map(page => cutAfter(scene, page))), { kind: 'refs', lines: refLines([sceneSources(scene)[0]]) }]);
  const topic = topicOf(scene);
  return copyText([...ayatPieces(sceneKeys(topic)), { kind: 'refs', lines: refLines(drawnSourceList(topic)) }]);
}

function Note({ children }: { children: string }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + OVER_BARS, alignItems: 'center' }}>
      <GlassBar label={children} alert><Text style={{ color: palette.ink, fontSize: 15, textAlign: 'center' }}>{children}</Text></GlassBar>
    </View>
  );
}

function Working({ job, waiting, quiet = false }: { job: SceneJob; waiting: boolean; quiet?: boolean }) {
  const { scene, how, saved, end } = job;
  const pages = how === 'all' ? scene.pages.map((_, i) => i) : how === 'page' ? [job.page] : [];
  const [allowed, setAllowed] = useState(false);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const settle = useLater();
  const limit = useLater();
  const leave = useLater();
  const begin = useLatestRun();
  const { width, height } = usePictureSize();
  const failed = how === 'all' ? (saved ? `حُفظت ${num(saved)} من ${num(pages.length)}، وتعذّر حفظ الباقي.` : 'تعذّر حفظ الصور.') : how === 'page' ? 'تعذّر تجهيز الصورة.' : 'تعذّر نسخ النص.';
  const stop = (error: unknown) => { begin(); reportError('scene pictures', error); sceneEnded(job, failed); };
  useOnChange([job.id], () => {
    const live = begin();
    const start = async () => {
      if (how === 'copy') { await Clipboard.setStringAsync(sceneText(scene)); if (live()) sceneEnded(job, 'نُسخ النص'); return; }
      const may = how === 'page' || await mayWriteImages();
      if (!live()) return;
      if (may) setAllowed(true); else sceneEnded(job, 'لم يُسمح بحفظ الصور.');
    };
    start().catch((error: unknown) => { if (live()) stop(error); });
  });
  const making = allowed && end === undefined ? saved : null;
  useOnChange([making], () => {
    if (making === null) limit.cancel();
    else limit.after(GIVE_UP_MS, () => stop(new Error(`page ${pages[making]} of ${scene.id} was not drawn`)));
  });
  useOnChange([end, waiting], () => { if (end !== undefined) leave.after(waiting ? 0 : NOTE_MS, () => sceneShared(job)); });
  const painted = useRef<number | null>(null);
  const taken = useRef<number | null>(null);
  const take = async (index: number) => {
    if (!frame.current) return;
    taken.current = index;
    const live = begin();
    const uri = await captureRef(frame.current, { format: 'png', result: CAPTURE_RESULT, width: WIDTH / PixelRatio.get(), height: HEIGHT / PixelRatio.get() });
    if (!live()) return;
    limit.cancel();
    if (how === 'page') {
      await shareImageFile(uri);
      if (live()) sceneShared(job);
      return;
    }
    await writeImage(uri);
    releaseCapture(uri);
    if (!live()) return;
    if (index + 1 < pages.length) scenePageSaved(job);
    else sceneEnded(job, `حُفظت الصور في الجهاز (${num(pages.length)})`);
  };
  const settled = () => { if (making !== null && painted.current === making && taken.current !== making) settle.after(SETTLE_MS, () => { take(making).catch(stop); }); };
  const drawn = () => { painted.current = making; settled(); };
  const lastPage = making === pages.length - 1;
  return (
    <>
      {making === null ? null : (
        <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, zIndex: -1 }}>
          <View ref={frame} testID="scene-picture" collapsable={false} style={{ width, height }}>
            <LinksOff.Provider value><SharedPicture.Provider value>
              <DrawnPicture scene={scene} page={pages[making]} sources={how === 'page' ? pageSources(scene, pages[making]) : lastPage ? sceneSources(scene) : undefined} onDrawn={drawn} onMoved={settled} />
            </SharedPicture.Provider></LinksOff.Provider>
          </View>
        </View>
      )}
      {quiet ? null : end !== undefined ? <Note>{end}</Note>
        : how === 'page' ? <Note>جارٍ تجهيز الصورة</Note>
        : how === 'all' && making !== null ? <Note>{`جارٍ حفظ الصور، ${num(making + 1)} من ${num(pages.length)}`}</Note> : null}
    </>
  );
}

export default function ScenePictures() {
  const jobs = useSceneJobs();
  const [copy, ...copies] = jobs.filter(job => job.how === 'copy');
  const [drawing, ...drawings] = jobs.filter(job => job.how !== 'copy');
  return (
    <>
      {drawing ? <Working key={drawing.id} job={drawing} waiting={drawings.length > 0} quiet={copy !== undefined} /> : null}
      {copy ? <Working key={copy.id} job={copy} waiting={copies.length > 0} /> : null}
    </>
  );
}
