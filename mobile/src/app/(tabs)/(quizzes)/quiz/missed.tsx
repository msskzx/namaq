import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/quiz/missed'));
export { ErrorBoundary } from '@/components/CrashScreen';
