import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/orderViews'));
export { ErrorBoundary } from '@/components/CrashScreen';
