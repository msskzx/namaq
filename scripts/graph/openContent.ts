const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
import { installContent } from '../../mobile/src/lib/installContent';
import { nodeGraphDb } from './evaluation/nodeGraphDb';

export const phoneDb = new DatabaseSync('.cache/graph/phone/namaq.db', { readOnly: true });
let ready: Promise<void> | undefined;

export function openContent() {
  return ready ??= installContent(nodeGraphDb(phoneDb));
}
