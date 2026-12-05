import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/quiz/science'));
export { ErrorBoundary } from '@/components/CrashScreen';
