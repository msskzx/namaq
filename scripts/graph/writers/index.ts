import { jsonWriter } from './json';
import { sqliteWriter } from './sqlite';
import { neo4jWriter } from './neo4j';

export const writers = [jsonWriter,sqliteWriter,neo4jWriter];
