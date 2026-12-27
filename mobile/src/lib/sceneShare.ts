import { useSyncExternalStore } from 'react';
import type { DrawnScene } from '@shared/scenes/drawn';
import { MODAL_GAP } from './shareImage';

type Wanted = { scene: DrawnScene } & ({ how: 'page'; page: number } | { how: 'all' } | { how: 'copy' });
export type SceneJob = Wanted & { id: number };

let made = 0;
let jobs: readonly SceneJob[] = [];
const listeners = new Set<() => void>();
const set = (next: readonly SceneJob[]) => { jobs = next; listeners.forEach(listener => listener()); };

export const shareScene = (wanted: Wanted) => setTimeout(() => set([...jobs, { ...wanted, id: ++made }]), MODAL_GAP);
export const sceneShared = (job: SceneJob) => set(jobs.filter(each => each.id !== job.id));
export const readSceneJobs = () => jobs;
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const useSceneJobs = () => useSyncExternalStore(subscribe, readSceneJobs, readSceneJobs);
