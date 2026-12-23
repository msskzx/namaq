import { deepStrictEqual as equal } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { installContent } from '../../mobile/src/lib/installContent';
import { readDirectory } from '../../mobile/src/lib/graph/people';
import { quranStudyReader } from '../../mobile/src/lib/graph/quranStudy';
import { sqliteWriter } from '../graph/writers/sqlite';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { comparePhoneBooks } from '../graph/evaluation/phoneBooks';
import { comparePhoneHistory } from '../graph/evaluation/phoneHistory';
import { verifyPeople } from '../graph/evaluation/phonePeople';
import { checkStudy, checksum, graphState, type PhoneChecks } from './checks';

async function verifyPhone(dir: string) {
  const expected: PhoneChecks = JSON.parse(readFileSync(0, 'utf8'));
  equal(checksum(sqliteWriter.read(dir, expected.graph)), expected.graph, 'Selected graph');
  const db = new DatabaseSync(join(dir, 'content.sqlite'), { readOnly: true });
  try {
    equal(graphState(db, expected.tables), expected.state, 'Graph schema and rows');
    const source = nodeGraphDb(db);
    await installContent(source);
    checkStudy(db, expected.annotations, expected.pools);
    equal(checksum(await quranStudyReader(source).gharib()), expected.gharib, 'Gharib');
    equal(checksum(await readDirectory(source)), expected.people, 'Biographies and citations');
    await verifyPeople(db);
    await comparePhoneHistory(db);
    await comparePhoneBooks(db);
  } finally {
    db.close();
  }
}

void verifyPhone(process.argv[2]);
