import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/lexiconEntry'));
export { ErrorBoundary } from '@/components/CrashScreen';
