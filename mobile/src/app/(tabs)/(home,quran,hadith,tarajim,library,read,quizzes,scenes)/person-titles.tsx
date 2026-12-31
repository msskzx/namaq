import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/personTitles'));
export { ErrorBoundary } from '@/components/CrashScreen';
