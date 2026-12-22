export const phoneDbName = (hash: string) => `namaq-${hash}.db`;

export const partName = (name: string) => `${name}.part`;

const COPY = /^namaq-[0-9a-f]+\.db(-wal|-shm|-journal|\.part)?$/;

export const staleDatabases = (names: readonly string[], current: string) =>
  names.filter(name => COPY.test(name) && (name === partName(current) || !name.startsWith(current)));
