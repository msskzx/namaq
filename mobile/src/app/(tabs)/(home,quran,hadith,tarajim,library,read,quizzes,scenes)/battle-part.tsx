import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/battlePart'));
export { ErrorBoundary } from '@/components/CrashScreen';
