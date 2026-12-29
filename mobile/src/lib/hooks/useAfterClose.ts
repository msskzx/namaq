import { useState } from 'react';
import { Platform } from 'react-native';

type Act = () => void;

function waitingAct() {
  let waiting: Act | null = null;
  return {
    hold: (act: Act) => { waiting = act; },
    dismissed: () => { const act = waiting; waiting = null; act?.(); },
  };
}

export function useAfterClose(close: Act) {
  const [{ hold, dismissed }] = useState(waitingAct);
  const afterClose = (act: Act) => () => {
    if (Platform.OS === 'ios') hold(act);
    close();
    if (Platform.OS !== 'ios') act();
  };
  return { afterClose, dismissed };
}
