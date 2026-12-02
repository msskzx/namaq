import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/scenes'));
export { ErrorBoundary } from '@/components/CrashScreen';
