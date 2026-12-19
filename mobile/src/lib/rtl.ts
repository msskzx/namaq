import type { TextStyle } from 'react-native';

type Align = NonNullable<TextStyle['textAlign']>;
type Dir = 'ltr' | 'rtl';
type In = { direction?: Dir | 'inherit'; writingDirection?: 'auto' | Dir; textAlign?: Align };
type Out = { direction: Dir; writingDirection?: Dir; textAlign?: Align };

export function textDirection(flat: In, native: boolean): Out {
  const direction: Dir = flat.direction && flat.direction !== 'inherit' ? flat.direction : flat.writingDirection === 'ltr' ? 'ltr' : 'rtl';
  const out: Out = { direction };
  if (!flat.writingDirection || flat.writingDirection === 'auto') out.writingDirection = direction;
  if (native && direction === 'rtl' && flat.textAlign === 'right') out.textAlign = 'auto';
  if (native && direction === 'rtl' && flat.textAlign === 'left') out.textAlign = 'right';
  return out;
}

export function innerAlign(flat: In, native: boolean): Pick<Out, 'textAlign'> | undefined {
  const textAlign = flat.textAlign && textDirection(flat, native).textAlign;
  return textAlign ? { textAlign } : undefined;
}
