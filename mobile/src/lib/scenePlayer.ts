import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { createVideoPlayer, type VideoPlayer } from 'expo-video';
import { reportError } from '@shared/errors';
import { reciting, setAmbientAudioMode } from './listen';

const TICK = 100;
const NEAR = 0.4;
const FADE = 0.12;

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
  private readonly timer: ReturnType<typeof setInterval>;
  private page = 0;
  private arrived = false;
  private loud = false;
  private volume = 0;

  constructor(source: Pick<SceneAssets, 'clip' | 'sound'>, private readonly stops: readonly ClipStop[]) {
    this.video = createVideoPlayer(source.clip);
    this.video.muted = true;
    this.video.audioMixingMode = 'mixWithOthers';
    this.sound = loadSound(source.sound);
    this.timer = setInterval(() => this.tick(), TICK);
  }

  show(page: number) {
    const { start, stop } = this.stops[page];
    const now = this.video.currentTime;
    const resumes = now >= start && now < stop;
    const follows = page > 0 && Math.abs(now - this.stops[page - 1].stop) < NEAR;
    this.page = page;
    this.arrived = resumes || follows;
    if (!this.arrived) this.video.currentTime = start;
    this.video.play();
    if (!this.sound) return;
    setAmbientAudioMode();
    Promise.resolve(this.sound.seekTo(this.arrived ? now : start)).catch(error => reportError('scene sound: seek', error));
    this.sound.play();
  }

  pause() {
    this.video.pause();
    this.sound?.pause();
  }

  hear(loud: boolean) {
    this.loud = loud;
  }

  release() {
    clearInterval(this.timer);
    this.video.release();
    this.sound?.remove();
  }

  private tick() {
    const { start, stop } = this.stops[this.page];
    const now = this.video.currentTime;
    this.arrived ||= now >= start - NEAR && now < stop;
    if (this.arrived && now >= stop && this.video.playing) this.video.pause();
    if (!this.sound?.playing) return;
    const target = this.loud && this.video.playing && !reciting() ? 1 : 0;
    this.volume = target > this.volume ? Math.min(target, this.volume + FADE) : Math.max(target, this.volume - FADE);
    this.sound.volume = this.volume;
    if (this.volume === 0 && !this.video.playing) this.sound.pause();
  }
}
