import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROPHETS, prophetName } from './quran/prophets';
import { allPeople } from './peopleDirectory';
import { allStories, allLife, BATTLES, PLACES } from './history';
import { tieQuestions } from './quiz/tarajim';

const ROOT = join(__dirname, '..');
const SHOWN = 'رسول الله ﷺ';
const BARE = /(?:^|[\s«(ب])محمد ﷺ/u;
const identity = JSON.parse(readFileSync(join(ROOT, 'data/entities/people/prophet-muhammad.json'), 'utf8'));
const appData = execSync('git ls-files "shared/*.json" "shared/**/*.json"', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

const LABELS = new Set(['name', 'title', 'label', 'labelArabic', 'promptArabic', 'description']);

function labels(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach(each => labels(each, found));
  else if (value && typeof value === 'object') {
    for (const [key, each] of Object.entries(value as Record<string, unknown>)) {
      if (LABELS.has(key) && typeof each === 'string') found.push(each);
      else labels(each, found);
    }
  }
  return found;
}

const BOOK_TITLE = /«[^»]*»/gu;

describe('the app names the Prophet «رسول الله ﷺ», never by his bare name (owner, 2026-12-12)', () => {
  it('takes the name from his one identity record', () => {
    expect(identity.name).toBe(SHOWN);
  });

  it('never names him by his bare name in a name, title or label of the built app data; a quoted «…» book title stays as printed', () => {
    const wrong = appData.flatMap(path => labels(JSON.parse(readFileSync(join(ROOT, path), 'utf8'))).filter(text => BARE.test(text.replace(BOOK_TITLE, ''))).map(text => `${path}: ${text}`));
    const directory = labels([allPeople(), allStories(), allLife(), BATTLES, PLACES]);
    expect(directory.length).toBeGreaterThan(0);
    expect(directory.filter(text => BARE.test(text.replace(BOOK_TITLE, '')))).toEqual([]);
    expect(wrong).toEqual([]);
  });

  it('names him so among the prophets, and in the questions that ask about him', () => {
    expect(prophetName(PROPHETS.find(prophet => prophet.slug === 'muhammad')!)).toBe(SHOWN);
    const asked = tieQuestions().flatMap(question => [question.promptArabic, ...question.choices.map(choice => choice.labelArabic)]);
    expect(asked.filter(text => BARE.test(text))).toEqual([]);
    expect(asked.some(text => text.includes(SHOWN))).toBe(true);
  });
});
