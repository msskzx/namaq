import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/hadithTerms'));
export { ErrorBoundary } from '@/components/CrashScreen';
