import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/play'));
export { ErrorBoundary } from '@/components/CrashScreen';
