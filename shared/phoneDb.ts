export const phoneDbName = (hash: string) => `namaq-${hash}.db`;

const COPY = /^namaq-[0-9a-f]+\.db(-wal|-shm|-journal)?$/;

export const staleDatabases = (names: readonly string[], current: string) =>
  names.filter(name => COPY.test(name) && !name.startsWith(current));
