import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => ({ default: require('@/screens/settings').default }), { warm: false });
export { ErrorBoundary } from '@/components/CrashScreen';
