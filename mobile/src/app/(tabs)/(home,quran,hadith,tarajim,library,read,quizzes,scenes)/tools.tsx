import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/tools'));
export { ErrorBoundary } from '@/components/CrashScreen';
