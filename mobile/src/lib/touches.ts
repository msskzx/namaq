const listeners = new Set<() => void>();

let lastActivity = -Infinity;
export const noteActivity = () => { lastActivity = performance.now(); };
export const quietFor = () => performance.now() - lastActivity;

export const noteTouch = () => {
  noteActivity();
  listeners.forEach(listener => listener());
};

export const onTouch = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
