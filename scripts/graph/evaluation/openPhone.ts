import { afterAll } from 'vitest';
import { openContent, phoneDb } from '../openContent';

afterAll(() => phoneDb.close());
await openContent();
