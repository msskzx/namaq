import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { createVideoPlayer, type VideoPlayer } from 'expo-video';
import { reportError } from '@shared/errors';
import { reciting, setAmbientAudioMode } from './listen';

const TICK = 100;
const NEAR = 0.4;
const FADE = 0.12;
const HUSH = 1;
const SETTLE = 3;

export type ClipStop = { start: number; stop: number };
export type SceneAssets = { clip: number; sound: number; cover: number; stills: number[] };

function loadSound(source: number): AudioPlayer | null {
  try {
    const player = createAudioPlayer(source);
    player.volume = 0;
    return player;
  } catch (error) {
    reportError('scene sound: load', error);
    return null;
  }
}

export class ScenePlayer {
  readonly video: VideoPlayer;
  private readonly sound: AudioPlayer | null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private page = 0;
  private arrived = false;
  private loud = false;
  private volume = 0;
  private settled = 0;

  constructor(source: Pick<SceneAssets, 'clip' | 'sound'>, private readonly stops: readonly ClipStop[]) {
    this.video = createVideoPlayer(source.clip);
    this.video.muted = true;
    this.video.audioMixingMode = 'mixWithOthers';
    this.video.addListener('playingChange', () => {
      this.settled = 0;
      this.hush();
    });
    this.sound = loadSound(source.sound);
  }

  show(page: number) {
    const { start, stop } = this.stops[page];
    const now = this.video.currentTime;
    const holds = page === this.page && this.arrived && now >= stop;
    if (holds) return;
    const resumes = now >= start && now < stop;
    const follows = page > 0 && Math.abs(now - this.stops[page - 1].stop) < NEAR;
    this.page = page;
    this.timer ??= setInterval(() => this.tick(), TICK);
    this.arrived = resumes || follows;
    if (!this.arrived) {
      this.hush();
      this.video.currentTime = start;
    }
    this.video.play();
  }

  pause() {
    this.hush();
    this.video.pause();
    this.stopTimer();
  }

  hear(loud: boolean) {
    this.loud = loud;
  }

  release() {
    this.stopTimer();
    this.video.release();
    this.sound?.remove();
  }

  private tick() {
    const { start, stop } = this.stops[this.page];
    const now = this.video.currentTime;
    this.arrived ||= now >= start - NEAR && now < stop;
    if (this.arrived && now >= stop && this.video.playing) this.video.pause();
    if (!this.sound) return;
    this.settled++;
    const audible = this.loud && this.arrived && this.video.playing && now < stop - HUSH && this.settled >= SETTLE && !reciting();
    const target = audible ? 1 : 0;
    this.volume = target > this.volume ? Math.min(target, this.volume + FADE) : Math.max(target, this.volume - FADE);
    this.sound.volume = this.volume;
    if (this.volume > 0 && !this.sound.playing) {
      setAmbientAudioMode();
      Promise.resolve(this.sound.seekTo(now)).catch(error => reportError('scene sound: seek', error));
      this.sound.play();
    }
    if (this.volume === 0 && this.sound.playing) this.sound.pause();
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private hush() {
    this.volume = 0;
    if (!this.sound) return;
    this.sound.volume = 0;
    this.sound.pause();
  }
}
