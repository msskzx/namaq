export interface StartupMark { readonly name: string; readonly at: number }

const clock = globalThis as { performance?: { now(): number } };

export const startupNow = () => clock.performance?.now() ?? Date.now();

const marks: StartupMark[] = [];

export function markStartup(name: string, at = startupNow()) {
  marks.push({ name, at });
}

const once = new Set<string>();

export function markOnce(name: string) {
  if (once.has(name)) return;
  once.add(name);
  markStartup(name);
}

export async function timeStartup<T>(name: string, run: () => Promise<T>): Promise<T> {
  const start = startupNow();
  try {
    return await run();
  } finally {
    markStartup(`${name} (${Math.round(startupNow() - start)} ms)`, start);
  }
}

export const startupMarks = (): readonly StartupMark[] => [...marks].sort((a, b) => a.at - b.at);

export const startupReport = (lines: readonly StartupMark[], device: string) =>
  [device, ...lines.map(({ name, at }) => `${String(Math.round(at)).padStart(6)} ms  ${name}`)].join('\n');
