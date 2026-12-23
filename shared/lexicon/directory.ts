export interface MukhtarReading {
  ordinal: number;
  heading: string;
  from: number;
  to: number;
  page: number;
  raw: string;
}

export interface MukhtarDirectory {
  entry(index: number): MukhtarReading;
  root(root: string): number | undefined;
  heading(heading: string): number | undefined;
  size(): number;
  points(index: number): number[];
  roots(index: number): string[];
  search(query: string): number[];
}

let installed: MukhtarDirectory | undefined;

export function installMukhtar(directory: MukhtarDirectory) {
  installed = directory;
}

export function mukhtarDirectory(): MukhtarDirectory {
  if (!installed) throw Error('Mukhtar has not opened');
  return installed;
}
