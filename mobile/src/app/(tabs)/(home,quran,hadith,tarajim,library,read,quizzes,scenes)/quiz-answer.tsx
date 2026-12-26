import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/quizAnswer'));
export { ErrorBoundary } from '@/components/CrashScreen';
