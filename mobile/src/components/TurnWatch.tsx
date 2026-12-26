import { SensorType, useAnimatedReaction, useAnimatedSensor } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const EVERY = 250;

export default function TurnWatch({ onTurn }: { onTurn: (turn: number) => void }) {
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY, { interval: EVERY, adjustToInterfaceOrientation: false });
  useAnimatedReaction(() => sensor.get().interfaceOrientation, (now, before) => {
    if (now !== before) scheduleOnRN(onTurn, now);
  });
  return null;
}
