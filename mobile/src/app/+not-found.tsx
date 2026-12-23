import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/notFound'), { warm: false });
export { ErrorBoundary } from '@/components/CrashScreen';
