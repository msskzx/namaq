
import { BOOK_VERSION } from './bookVersion';

export const WEBSITE = 'https://namaq.vercel.app';
export const PUBLISHED_BOOKS = `https://namaq.msskzx.workers.dev/books/v${BOOK_VERSION}/`;

export type BookSource = 'website' | 'worker';
export const BOOK_SOURCE: BookSource = 'worker';

// see docs/audits/2026-11-17-audio-playback.md
export type AudioSource = 'website' | 'direct';
export const AUDIO_SOURCE: AudioSource = 'website';
