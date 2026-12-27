import { useSyncExternalStore } from 'react';
import type { DrawnScene } from '@shared/scenes/drawn';
import { MODAL_GAP } from './shareImage';

type Wanted = { scene: DrawnScene } & ({ how: 'page'; page: number } | { how: 'all' } | { how: 'copy' });
export type SceneJob = Wanted & { id: number; saved: number; end?: string };

let made = 0;
let jobs: readonly SceneJob[] = [];
const listeners = new Set<() => void>();
const set = (next: readonly SceneJob[]) => { jobs = next; listeners.forEach(listener => listener()); };

const pageOf = (job: Wanted) => job.how === 'page' ? job.page : null;
const same = (one: Wanted, other: Wanted) => one.scene.id === other.scene.id && one.how === other.how && pageOf(one) === pageOf(other);
const running = (wanted: Wanted) => jobs.some(job => job.end === undefined && same(job, wanted));

export const shareScene = (wanted: Wanted) => setTimeout(() => { if (!running(wanted)) set([...jobs, { ...wanted, id: ++made, saved: 0 }]); }, MODAL_GAP);
export function scenePageSaved({ id }: SceneJob) {
  const moved = jobs.map(job => job.id === id ? { ...job, saved: job.saved + 1 } : job);
  set([...moved.filter(job => job.how === 'page'), ...moved.filter(job => job.how !== 'page')]);
}
export const sceneEnded = ({ id }: SceneJob, end: string) => set(jobs.map(job => job.id === id ? { ...job, end } : job));
export const sceneShared = ({ id }: SceneJob) => set(jobs.filter(job => job.id !== id));
export const readSceneJobs = () => jobs;
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const useSceneJobs = () => useSyncExternalStore(subscribe, readSceneJobs, readSceneJobs);
