import { lazyScreen } from '@/lib/lazyScreen';

export default lazyScreen(() => require('@/screens/storyChapter'));
export { ErrorBoundary } from '@/components/CrashScreen';
