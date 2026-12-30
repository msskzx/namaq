import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/oathPart'));
export { ErrorBoundary } from '@/components/CrashScreen';
