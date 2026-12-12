import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROPHETS, prophetName } from './quran/prophets';
import { tieQuestions } from './quiz/tarajim';

const ROOT = join(__dirname, '..');
const SHOWN = 'رسول الله ﷺ';
const BARE = /(?:^|[\s«(ب])محمد ﷺ/u;
const identity = JSON.parse(readFileSync(join(ROOT, 'data/entities/people/prophet-muhammad.json'), 'utf8'));
const appData = execSync('git ls-files "shared/*.json" "shared/**/*.json"', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

function namesOfHim(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach(each => namesOfHim(each, found));
  else if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if ((record.slug === 'prophet-muhammad' || record.person === 'prophet-muhammad') && typeof record.name === 'string') found.push(record.name);
    Object.values(record).forEach(each => namesOfHim(each, found));
  }
  return found;
}

describe('the app names the Prophet «رسول الله ﷺ», never by his bare name (owner, 2026-12-12)', () => {
  it('takes the name from his one identity record', () => {
    expect(identity.name).toBe(SHOWN);
  });

  it('never names him by his bare name in the built app data, where the book\'s own «النبي ﷺ» stays', () => {
    const wrong = appData.flatMap(path => namesOfHim(JSON.parse(readFileSync(join(ROOT, path), 'utf8'))).filter(name => BARE.test(name) || name === 'محمد').map(name => `${path}: ${name}`));
    expect(wrong).toEqual([]);
  });

  it('names him so among the prophets, and in the questions that ask about him', () => {
    expect(prophetName(PROPHETS.find(prophet => prophet.slug === 'muhammad')!)).toBe(SHOWN);
    const asked = tieQuestions().flatMap(question => [question.promptArabic, ...question.choices.map(choice => choice.labelArabic)]);
    expect(asked.filter(text => BARE.test(text))).toEqual([]);
    expect(asked.some(text => text.includes(SHOWN))).toBe(true);
  });
});
