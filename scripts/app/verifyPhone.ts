import { verifyAyahSearch } from './ayahSearch';
import { deepStrictEqual as equal } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { installContent } from '../../mobile/src/lib/installContent';
import { allPeople } from '../../shared/peopleDirectory';
import { sqliteWriter } from '../graph/writers/sqlite';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { comparePhoneBooks } from '../graph/evaluation/phoneBooks';
import { comparePhoneHistory } from '../graph/evaluation/phoneHistory';
import { verifyPeople } from '../graph/evaluation/phonePeople';
import { checkAppData, checksum, graphState, type PhoneChecks } from './checks';

async function verifyPhone(dir: string) {
  const expected: PhoneChecks = JSON.parse(readFileSync(0, 'utf8'));
  equal(checksum(sqliteWriter.read(dir, expected.graph)), expected.graph, 'Selected graph');
  const db = new DatabaseSync(join(dir, 'content.sqlite'), { readOnly: true });
  try {
    equal(graphState(db, expected.tables), expected.state, 'Graph schema and rows');
    const source = nodeGraphDb(db);
    await installContent(source);
    checkAppData(db, expected);
    verifyAyahSearch(db);
    const people = allPeople();
    equal(checksum(people), expected.people, 'Biographies and citations');
    verifyPeople(db, people);
    await comparePhoneHistory(db);
    await comparePhoneBooks(db);
  } finally {
    db.close();
  }
}

void verifyPhone(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
