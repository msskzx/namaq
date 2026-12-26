import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/watch'));
export { ErrorBoundary } from '@/components/CrashScreen';
