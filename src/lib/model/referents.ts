// docs/adr/0022-a-shown-value-rests-on-an-attributed-statement.md
import { HARAKAT, matchForm } from './span';
import type { Mention, UnitFile } from './types';

const STANDING: Record<string, string> = {
  'رسول الله': 'prophet-muhammad',
  النبي: 'prophet-muhammad',
};

export function standingAgent(mention: string) {
  return STANDING[matchForm(mention).replace(HARAKAT, '')];
}

type Support = Pick<UnitFile, 'mentions' | 'identifications'> & { standing?: Record<string, string> };

export function endpointMentions(source: Support, id: string, match: 'role' | 'identity' = 'role') {
  const endpoint = source.mentions.find(m => m.id === id);
  if (!endpoint) return [];
  function identity(mention: Mention) {
    const matches = source.identifications.filter(i => i.mention === mention.id);
    if (!matches.length) {
      const agent = source.standing ? source.standing[mention.id] : standingAgent(mention.exact);
      if (typeof agent === 'string' && agent) return 'agent:' + agent;
      return;
    }
    const active = matches.filter(i => i.status !== 'REJECTED');
    if (active.length !== 1) return;
    const [match] = active;
    if (match.status !== 'PROPOSED' || !match.basis.length) return;
    const keys = (['agent', 'event', 'place', 'ayat'] as const).filter(kind => match[kind]);
    if (keys.length === 1) return keys[0] + ':' + match[keys[0]];
  }
  const key = identity(endpoint);
  if (!key) return [endpoint];
  return source.mentions.filter(m => (match === 'identity' || m.role === endpoint.role) && identity(m) === key);
}
