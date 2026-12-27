import { lazy, Suspense, type ComponentProps, type ComponentType } from 'react';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { reportError } from '@shared/errors';
import type StillSkia from './StillSkia';

type Props = ComponentProps<typeof StillSkia>;

const Nothing = () => null;

const Drawing = lazy(() => LoadSkiaWeb({ locateFile: file => `/${file}` }).then(
  (): { default: ComponentType<Props> } => require('./StillSkia'),
  (error: unknown): { default: ComponentType<Props> } => { reportError('scene picture: load skia', error); return { default: Nothing }; },
));

export default function StillArt(props: Props) {
  return <Suspense fallback={null}><Drawing {...props} /></Suspense>;
}
