import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/startup'), { warm: false });
export { ErrorBoundary } from '@/components/CrashScreen';
