import { fates } from './types';

export const battleViews = `CREATE VIEW opponent AS SELECT DISTINCT t.event, t.agent, t.unit, t.assertion FROM model_event_tie t
  JOIN assertion a ON a.unit = t.unit AND a.id = t.assertion WHERE t.predicate = 'PARTICIPATED_IN' AND a.beside IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM mention_agent w WHERE w.unit = a.unit AND w.mention = a.beside);
CREATE VIEW model_attendance AS SELECT event, agent, unit, assertion FROM model_event_tie WHERE predicate = 'PARTICIPATED_IN' AND status <> 'DISPUTED'
  AND (unit, assertion) NOT IN (SELECT unit, assertion FROM opponent);
CREATE VIEW battle_fate AS SELECT t.event, t.agent, t.predicate AS fate, t.status, t.unit, t.assertion FROM model_event_tie t
  WHERE t.predicate IN (${fates.map((fate) => `'${fate}'`).join(', ')}) AND (t.event, t.agent) NOT IN (SELECT event, agent FROM opponent);
CREATE VIEW roster_absence AS SELECT event, agent FROM event_person_claim WHERE role = 'ABSENT_FROM'
  UNION SELECT event, agent FROM model_event_tie WHERE predicate = 'ABSENT_FROM';
CREATE VIEW roster_source AS
  SELECT event, agent, 'claim' AS kind, claim AS ref FROM event_person_claim WHERE role = 'PARTICIPATED_IN'
  UNION ALL SELECT event, agent, 'assertion', unit || '#' || assertion FROM model_attendance
  UNION ALL SELECT event, agent, CASE status WHEN 'DISPUTED' THEN 'disputed' ELSE 'assertion' END, unit || '#' || assertion FROM battle_fate WHERE fate = 'KILLED_IN'
  UNION ALL SELECT event, agent, 'list', source || ': ' || entry FROM named_in
  UNION ALL SELECT event, agent, 'disputed', unit || '#' || assertion FROM model_event_tie WHERE predicate = 'PARTICIPATED_IN' AND status = 'DISPUTED'
    AND (unit, assertion) NOT IN (SELECT unit, assertion FROM opponent);
CREATE VIEW attendance_side AS SELECT DISTINCT t.event, t.agent, w.agent AS side FROM model_event_tie t
  JOIN assertion a ON a.unit = t.unit AND a.id = t.assertion JOIN mention_agent w ON w.unit = a.unit AND w.mention = a.beside
  WHERE t.predicate = 'PARTICIPATED_IN';
CREATE VIEW one_side AS SELECT event, agent, MAX(side) AS side FROM attendance_side GROUP BY event, agent HAVING COUNT(*) = 1;
CREATE VIEW battle_roster AS WITH beside AS MATERIALIZED (SELECT * FROM attendance_side), sole AS MATERIALIZED (SELECT * FROM one_side),
    absent AS MATERIALIZED (SELECT * FROM roster_absence)
  SELECT event, agent,
    CASE WHEN SUM(kind = 'disputed') > 0 OR (event, agent) IN (SELECT event, agent FROM absent)
      OR (SELECT COUNT(*) FROM beside s WHERE s.event = r.event AND s.agent = r.agent) > 1 THEN 1 ELSE 0 END AS disputed,
    COALESCE((SELECT side FROM sole s WHERE s.event = r.event AND s.agent = r.agent),
      (SELECT DISTINCT side FROM sole s WHERE s.event = r.event AND s.side = r.agent)) AS side,
    (event, agent) IN (SELECT event, agent FROM battle_fate WHERE fate = 'KILLED_IN') AS killed
  FROM roster_source r GROUP BY event, agent
  HAVING (event, agent) NOT IN (SELECT event, agent FROM absent) OR SUM(kind IN ('claim', 'assertion', 'disputed')) > 0;`;
