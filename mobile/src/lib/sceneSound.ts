import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { reportError } from '@shared/errors';
import { onReciting, reciting, setAmbientAudioMode } from './listen';

const TICK = 100;
const FADE = 0.12;
const HUSH = 1;

export type SoundPart = { start: number; stop: number };

function loadSound(source: number): AudioPlayer | null {
  try {
    const player = createAudioPlayer(source, { keepAudioSessionActive: true });
    player.volume = 0;
    return player;
  } catch (error) {
    reportError('scene sound: load', error);
    return null;
  }
}

export class SceneSound {
  private player: AudioPlayer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private page = 0;
  private heard = -1;
  private failed = false;
  private seeking = false;
  private open = false;
  private unhear = () => {};
  private loud = false;
  private volume = 0;

  constructor(private readonly source: number, private readonly parts: readonly SoundPart[]) {}

  show(page: number) {
    if (page !== this.page) this.failed = false;
    this.page = page;
    if (!this.open) {
      this.open = true;
      this.player = loadSound(this.source);
      this.unhear = onReciting(() => this.hush());
    }
    this.timer ??= setInterval(() => this.tick(), TICK);
  }

  hear(loud: boolean) {
    this.loud = loud;
  }

  pause() {
    this.stopTimer();
    this.hush();
  }

  private hush() {
    this.volume = 0;
    if (!this.player) return;
    this.player.volume = 0;
    this.player.pause();
  }

  release() {
    this.pause();
    this.unhear();
    this.player?.remove();
    this.player = null;
    this.open = false;
    this.heard = -1;
    this.failed = false;
    this.seeking = false;
  }

  private tick() {
    const { player } = this;
    if (!player || this.seeking) return;
    const over = this.heard !== this.page || player.currentTime >= this.parts[this.page].stop - HUSH;
    const wanted = this.loud && !reciting();
    this.volume = wanted && !over ? Math.min(1, this.volume + FADE) : Math.max(0, this.volume - FADE);
    player.volume = this.volume;
    if (this.volume === 0) {
      if (player.playing) player.pause();
      if (wanted && over && !this.failed) this.seek(player);
      return;
    }
    if (player.playing) return;
    setAmbientAudioMode();
    player.play();
  }

  private seek(player: AudioPlayer) {
    const { page } = this;
    this.seeking = true;
    const current = () => player === this.player;
    Promise.resolve(player.seekTo(this.parts[page].start))
      .then(() => { if (current()) this.heard = page; }, error => { if (current()) { this.failed = page === this.page; reportError('scene sound: seek', error); } })
      .finally(() => { if (current()) this.seeking = false; });
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}
