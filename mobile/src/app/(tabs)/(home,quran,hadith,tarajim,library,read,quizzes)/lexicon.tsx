import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/lexicon'));
export { ErrorBoundary } from '@/components/CrashScreen';
