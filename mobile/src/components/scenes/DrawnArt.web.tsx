import { lazy, Suspense, type ComponentProps, type ComponentType } from 'react';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { reportError } from '@shared/errors';
import type DrawnSkia from './DrawnSkia';

type Props = ComponentProps<typeof DrawnSkia>;

const Nothing = () => null;

const Drawing = lazy(() => LoadSkiaWeb({ locateFile: file => `/${file}` }).then(
  (): { default: ComponentType<Props> } => require('./DrawnSkia'),
  (error: unknown): { default: ComponentType<Props> } => { reportError('drawn scene: load skia', error); return { default: Nothing }; },
));

export default function DrawnArt(props: Props) {
  return <Suspense fallback={null}><Drawing {...props} /></Suspense>;
}
