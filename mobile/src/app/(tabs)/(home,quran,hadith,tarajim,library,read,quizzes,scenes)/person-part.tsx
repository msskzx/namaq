import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/personPart'));
export { ErrorBoundary } from '@/components/CrashScreen';
