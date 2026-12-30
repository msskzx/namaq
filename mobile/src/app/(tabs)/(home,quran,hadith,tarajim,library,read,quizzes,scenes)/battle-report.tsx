import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/battleReport'));
export { ErrorBoundary } from '@/components/CrashScreen';
