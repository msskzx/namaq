import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/prophets/text'));
export { ErrorBoundary } from '@/components/CrashScreen';
