import { lazy, Suspense, type ComponentProps, type ComponentType } from 'react';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { reportError } from '@shared/errors';
import type GalaxySkia from './GalaxySkia';

type Props = ComponentProps<typeof GalaxySkia>;

const Nothing = () => null;

const Drawing = lazy(() => LoadSkiaWeb({ locateFile: file => `/${file}` }).then(
  (): { default: ComponentType<Props> } => require('./GalaxySkia'),
  (error: unknown): { default: ComponentType<Props> } => { reportError('galaxy: load skia', error); return { default: Nothing }; },
));

export default function GalaxyArt(props: Props) {
  return <Suspense fallback={null}><Drawing {...props} /></Suspense>;
}
