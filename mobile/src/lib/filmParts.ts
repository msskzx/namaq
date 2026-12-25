import type { HeadLook } from '@shared/video/filmHead';
import { reportError } from '@shared/errors';
import type { HeadArt } from '@/ui/headArt';
import { fontFace, headPicture } from './shareVideo';
import { ON_PICTURE } from './theme';

export type FilmParts = { font: string; picture: string };

export async function filmParts(art?: HeadArt): Promise<FilmParts> {
  const part = (load: Promise<string>, name: string) => load.catch((error: unknown) => { reportError(`video: load ${name}`, error); return ''; });
  const [font, picture] = await Promise.all([part(fontFace(), 'font'), art ? part(headPicture(art), 'picture') : '']);
  return { font, picture };
}

export const HEAD_LOOK: HeadLook = { headGround: ON_PICTURE.ground, onHead: ON_PICTURE.ink };
