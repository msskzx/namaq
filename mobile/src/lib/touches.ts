const listeners = new Set<() => void>();

export const noteTouch = () => listeners.forEach(listener => listener());

export const onTouch = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
