import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/dhikrDetails'));
export { ErrorBoundary } from '@/components/CrashScreen';
