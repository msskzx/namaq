import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/quiz/found'));
export { ErrorBoundary } from '@/components/CrashScreen';
