import { useEffect } from 'react';
import type { FrameCallback } from 'react-native-reanimated';

export function useFramesRunning(frames: FrameCallback, running: boolean) {
  useEffect(() => { frames.setActive(running); }, [frames, running]);
}
