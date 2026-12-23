import { savedBookText } from '../../../shared/bookText';
import { deepStrictEqual as equal, ok } from 'node:assert';
import type { DatabaseSync } from 'node:sqlite';
import { graphEvents } from '../../../mobile/src/lib/graph/events';
import { graphStories } from '../../../mobile/src/lib/graph/stories';
import { allLife, allStories, BATTLES, PLACES } from '../../../shared/history';
import { siraQuestions } from '../../../shared/quiz/sira';
import type { ChoiceQuestion } from '../../../shared/quiz/choiceKinds';
import { nodeGraphDb } from '../nodeGraphDb';

export async function comparePhoneHistory(db: DatabaseSync) {
  const source = nodeGraphDb(db);
  const stories = graphStories(source);
  const events = graphEvents(source);
  const directory = await events.all();
  for (const event of directory.events) equal(await events.byId(event.id), event);
  for (const place of directory.places) equal(await events.place(JSON.parse(place.id)[1]), place);
  const selected = await stories.all();
  for (const story of selected) equal(await stories.byId(story.event), story);
  equal(allStories().map(s => JSON.stringify(['EVENT', s.slug])), selected.map(s => s.event));
  const roles = db.prepare(`SELECT DISTINCT json_extract(r.source, '$[1]') AS person
    FROM relation r WHERE r.kind IN ('INVOLVED_IN', 'SPEAKS_IN') AND r.target = ?`);
  for (const story of allStories()) {
    const expected = roles.all(JSON.stringify(['EVENT', story.slug])).map(row => String(row.person));
    equal(story.people.map(p => p.slug).sort(), expected.sort(), story.slug);
  }
  const moments = allStories().flatMap(s => s.reports.flatMap(r => r.moments));
  equal(moments.map(m => m.title), selected.flatMap(s => s.selections.flatMap(r => r.moments.map(m => m.title))));
  const life = Object.values(allLife()).flat();
  ok(life.length && moments.length && BATTLES.length);
  for (const row of life) {
    ok(row.refs.length && row.refs.every(ref => ref.cite && ref.text), row.slug);
    if (row.year) ok(row.year.refs.length && row.year.refs.every(ref => ref.cite && ref.text), row.slug);
  }
  for (const b of BATTLES) {
    const row = db.prepare('SELECT pin_edge FROM history_event WHERE event = ?').get(JSON.stringify(['EVENT', b.slug]));
    ok(row);
    equal(!!b.place?.tied, !!row.pin_edge);
    const roster = [...b.martyrs, ...b.present, ...b.sides?.flatMap(s => s.present) ?? []];
    ok(roster.every(p => p.name && p.slug !== p.name), b.slug);
  }
  const rows = db.prepare('SELECT record FROM history_quiz').all();
  const quiz = new Map(rows.map(r => {
    const question: ChoiceQuestion = JSON.parse(String(r.record), savedBookText);
    return [question.key, question];
  }));
  const previous = new Map<string, string[]>();
  for (const value of [0.1, 0.9]) {
    const draw = siraQuestions(() => value);
    equal(draw.length, quiz.size);
    for (const question of draw) {
      const selected = quiz.get(question.key)!;
      const answer = (q: ChoiceQuestion) => q.choices.find(c => c.value === q.correctAnswer);
      ok(answer(question) && question.sources?.length, question.key);
      equal(answer(question)!.labelArabic, answer(selected)!.labelArabic);
      const labels = question.choices.map(c => c.labelArabic).sort();
      equal(labels.length, 4);
      equal(new Set(labels).size, labels.length);
      if (selected.choices.length > labels.length && previous.has(question.key)) {
        ok(labels.some(label => !previous.get(question.key)!.includes(label)), question.key);
      }
      previous.set(question.key, labels);
      equal(question.sources, selected.sources);
      for (const choice of question.choices) {
        const original = selected.choices.find(c => c.labelArabic === choice.labelArabic)!;
        ok(original, question.key);
        equal(question.choiceWords?.[choice.value], selected.choiceWords?.[original.value]);
      }
    }
  }
  return { battles: BATTLES.length, places: Object.keys(PLACES).length, stories: selected.length,
    moments: moments.length, life: life.length, questions: quiz.size };
}
