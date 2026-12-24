import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/place'));
export { ErrorBoundary } from '@/components/CrashScreen';
