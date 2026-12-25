import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { FullScreen } from '@/ui/Sheet';
import { Text } from '@/ui/Text';
import { ChevronLeft, Pause, Play, RotateCcw, Send } from 'lucide-react-native';
import ProgressBar from '@/ui/ProgressBar';
import { num } from '@shared/quran/arabicNumber';
import VideoFrame, { type FrameHandle } from './VideoFrame';
import { readRecorderMessage, recorderPage, type VideoInput } from '@/lib/scene';
import { filmParts, type FilmParts } from '@/lib/filmParts';
import { shareVideo } from '@/lib/shareVideo';
import type { HeadArt } from '@/ui/headArt';
import type { Palette } from '@/lib/theme';
import IconButton, { roundCentre } from '@/ui/IconButton';
import { reportError } from '@shared/errors';
import { useOnChange } from '@/lib/hooks/useOnChange';

const SHAPE = 9 / 16;

type Video = { data: string; mime: string };

export default function VideoSheet({ input, page, art, onClose, palette, part, onNext, tools, instead }: { input?: VideoInput | null; page?: ((font: string, picture: string) => string) | null; art?: HeadArt; onClose: () => void; palette: Palette; part?: string; onNext?: () => void; tools?: ReactNode; instead?: ReactNode }) {
  const filming = !!input || !!page;
  const open = filming || !!instead;
  const [parts, setParts] = useState<FilmParts | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [failed, setFailed] = useState(false);
  const [long, setLong] = useState(false);
  const [paused, setPaused] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [made, setMade] = useState<{ at: number; total: number } | null>(null);
  const [wide, setWide] = useState(0);
  const frame = useRef<FrameHandle>(null);
  const request = useRef(0);
  const [own, setOwn] = useState(0);
  const begin = () => { request.current++; setOwn(request.current); return request.current; };
  useOnChange([input, page, art, filming], () => {
    const own = begin();
    setVideo(null);
    setFailed(false);
    setLong(false);
    setPaused(false);
    setShareFailed(false);
    setMade(null);
    setParts(null);
    if (!filming) return;
    filmParts(art).then(made => { if (request.current === own) setParts(made); });
  });
  const message = useCallback((own: number, data: string) => {
    if (request.current !== own) return;
    const said = readRecorderMessage(data);
    if (said?.type === 'video') setVideo({ data: said.data, mime: said.mime });
    if (said?.type === 'progress') setMade({ at: said.at, total: said.total });
    if (said?.type === 'long') setLong(true);
    if (said?.type === 'error') { reportError('video: record', said.reason); setFailed(true); }
    if (said?.type === 'warning') reportError('video: recorder', said.reason);
  }, []);
  const again = () => { begin(); setVideo(null); setFailed(false); setPaused(false); setShareFailed(false); setMade(null); };
  const share = (made: Video) => {
    setSharing(true);
    setShareFailed(false);
    shareVideo(made.data, made.mime).catch(error => { reportError('video: share', error); if (request.current === own) setShareFailed(true); }).finally(() => setSharing(false));
  };
  const toggle = () => { frame.current?.send({ type: paused ? 'resume' : 'pause' }); setPaused(!paused); };
  return (
    <FullScreen open={open} onClose={onClose} end="إلغاء" title={part ? `مشاركة كفيديو · ${part}` : 'مشاركة كفيديو'} palette={palette}>
      {instead ?? <View style={{ flex: 1 }}>
        <View style={{ flex: 1, marginHorizontal: 12, alignItems: 'center', justifyContent: 'center' }} onLayout={event => { const { width, height } = event.nativeEvent.layout; setWide(Math.min(width, height * SHAPE)); }}>
          <View style={{ width: wide, height: wide / SHAPE, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: palette.rule }}>
            {filming && parts && <VideoFrame ref={frame} key={own} html={page ? page(parts.font, parts.picture) : recorderPage(input!, parts.font)} onMessage={data => message(own, data)} />}
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 64, paddingHorizontal: 20 }}>
          {long ? <Text style={{ color: palette.muted }}>هذا السؤال أطول من أن يتّسع له الفيديو.</Text>
            : failed ? <Text style={{ color: palette.miss }}>لا يمكن تسجيل الفيديو على هذا الجهاز.</Text>
            : video ? <>
              {tools}
              <IconButton centre={roundCentre(true)} name="أعِد" label="إعادة" onPress={again} Icon={RotateCcw} tone="ink" />
              <IconButton name="شارك" Icon={Send} label="شارك الفيديو" onPress={() => { if (!sharing) share(video); }} round big />
              {onNext && <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel="الجزء التالي"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, paddingHorizontal: 12, borderRadius: 24, borderWidth: 1, borderColor: palette.rule }}>
                <Text style={{ color: palette.ink, fontSize: 15 }}>الجزء التالي</Text>
                <ChevronLeft size={20} color={palette.ink} />
              </Pressable>}
              {shareFailed && <Text style={{ color: palette.miss }}>تعذّرت المشاركة.</Text>}
            </> : <>
              {tools}
              {parts && <IconButton name={paused ? 'تابع' : 'أوقف'} label={paused ? 'متابعة' : 'إيقاف مؤقت'} onPress={toggle} Icon={paused ? Play : Pause} tone="ink" />}
              {made && <IconButton name="أعِد" label="ابدأ من جديد" onPress={again} Icon={RotateCcw} tone="ink" />}
              <View style={{ flex: 1, maxWidth: 320, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: palette.ink, fontSize: 15 }}>{paused ? 'الفيديو متوقف' : 'جارٍ صنع الفيديو'}</Text>
                  {made && <Text style={{ color: palette.muted, fontSize: 15 }}>{`${num(Math.floor(made.at))} من ${num(Math.ceil(made.total))} ثانية`}</Text>}
                </View>
                <ProgressBar share={made ? made.at / made.total : 0} label="صنع الفيديو" palette={palette} />
              </View>
            </>}
        </View>
      </View>}
    </FullScreen>
  );
}
