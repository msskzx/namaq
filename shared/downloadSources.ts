
import { BOOK_VERSION } from './bookVersion';

export const WEBSITE = 'https://namaq.vercel.app';
export const GITHUB_FILES = `https://namaq.msskzx.workers.dev/books/v${BOOK_VERSION}/`;

export type BookSource = 'website' | 'github';
export const BOOK_SOURCE: BookSource = 'github';

// see docs/audits/2026-11-17-audio-playback.md
export type AudioSource = 'website' | 'direct';
export const AUDIO_SOURCE: AudioSource = 'website';
