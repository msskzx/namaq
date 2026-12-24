import { useEffect } from 'react';
import { useFrameCallback, type FrameInfo } from 'react-native-reanimated';

export function useFrames(onFrame: (frame: FrameInfo) => void, running: boolean) {
  const frames = useFrameCallback(onFrame, false);
  useEffect(() => { frames.setActive(running); }, [frames, running]);
}
