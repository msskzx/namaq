import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/personMap'));
export { ErrorBoundary } from '@/components/CrashScreen';
