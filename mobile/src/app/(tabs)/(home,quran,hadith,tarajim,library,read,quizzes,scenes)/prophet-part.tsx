import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/prophets/part'));
export { ErrorBoundary } from '@/components/CrashScreen';
