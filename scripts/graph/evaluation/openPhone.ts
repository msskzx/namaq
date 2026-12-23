import { DatabaseSync } from 'node:sqlite';
import { afterAll } from 'vitest';
import { installContent } from '../../../mobile/src/lib/installContent';
import { nodeGraphDb } from './nodeGraphDb';

const db = new DatabaseSync('.cache/graph/phone/namaq.db', { readOnly: true });
afterAll(() => db.close());
await installContent(nodeGraphDb(db));
