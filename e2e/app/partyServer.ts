import type { BrowserContext, WebSocketRoute } from '@playwright/test';
import corpus from '../../shared/quran/quranText/corpus';
import { act, createParty, viewFor, type Action, type PartyQuestion, type PartyState } from '../../shared/party/rules';
import type { BranchAyah } from '../../shared/quran/branches';
import { branchQuestionPool, branchQuiz } from '../../shared/quiz/branchQuestions';
import { ayahEnds } from '../../shared/quiz/pageKinds';
import { writeAsk } from '../../shared/quiz/writeAsk';
import { tieQuestions } from '../../shared/quiz/tarajim';
import { atlasQuestions } from '../../shared/quiz/atlas';

/** The party worker's address in the test build (EXPO_PUBLIC_PARTY_URL in e2e/playwright.config.ts). */
const HOST = 'http://127.0.0.1:8787';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };

let seed = 11;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/**
 * The party worker (party/src/index.ts) in the test process: the same rules from shared/party/rules.ts, with the
 * questions built from the bundled trees instead of the website's /api/quiz. One party, code 123456.
 */
export class PartyServer {
  readonly code = '123456';
  state: PartyState | null = null;
  /** Whether the host's «ابدأ» carried questions the phone built. */
  hostSentQuestions = false;
  /** While true the server can't be reached: `lose` closes every socket and refuses new ones. */
  private lost = false;
  /** How long each message takes to reach a player, for answers that cross on the way. */
  delay = 0;
  /** Every answer sent, by player. */
  readonly submits: string[] = [];
  private sockets: { id: string; ws: WebSocketRoute }[] = [];

  /**
   * `trees` asks tree questions; `recite` asks the ayat of al-Ikhlas written with the pen, as /api/quiz sends them; `ties`
   * asks «ما صفية بنت عبد المطلب من الزبير بن العوام؟», which can be looked up.
   */
  constructor(private readonly kind: 'trees' | 'recite' | 'ties' | 'atlas' = 'trees') {}

  async attach(context: BrowserContext) {
    await context.route(`${HOST}/parties`, async route => {
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
      const { playerId, name } = route.request().postDataJSON();
      this.state = createParty(this.code, playerId, name ?? '', Date.now());
      await route.fulfill({ status: 200, headers: CORS, contentType: 'application/json', body: JSON.stringify({ code: this.code }) });
    });
    await context.routeWebSocket(new RegExp(`^ws://127\\.0\\.0\\.1:8787/parties/\\d+`), ws => {
      if (this.lost) return ws.close({ code: 1012, reason: 'Lost' });
      const id = new URL(ws.url()).searchParams.get('player') ?? '';
      if (!this.state || !id) {
        ws.send(JSON.stringify({ type: 'error', error: 'missing' }));
        return ws.close({ code: 4004, reason: 'No such party' });
      }
      const entry = { id, ws };
      this.sockets.push(entry);
      ws.onMessage(message => {
        const action = this.withoutHostQuestions({ ...JSON.parse(String(message)), playerId: id } as Action);
        if (action.type === 'submit') this.submits.push(id);
        setTimeout(() => this.dispatch(action, ws), this.delay);
      });
      ws.onClose(() => {
        this.sockets = this.sockets.filter(other => other !== entry);
        if (!this.sockets.some(other => other.id === id)) this.dispatch({ type: 'disconnect', playerId: id } as Action);
      });
    });
  }

  /**
   * The host's phone sends the questions it built with «ابدأ» (#1246). `trees` keeps them, so that path is tested; the
   * other kinds drop them, so the party loads this server's fixed questions instead.
   */
  private withoutHostQuestions(action: Action): Action {
    if (action.type === 'start') this.hostSentQuestions = Boolean(action.questions?.length);
    if (action.type !== 'start' || this.kind === 'trees') return action;
    const { questions: _questions, surahNames: _surahNames, ...rest } = action;
    return rest;
  }

  /** Drops every player until `find`, as a network that goes away does. */
  lose() {
    this.lost = true;
    for (const { ws } of [...this.sockets]) void ws.close({ code: 1012, reason: 'Lost' });
  }

  find() {
    this.lost = false;
  }

  /** The question being asked, as the server holds it (with its tree and the leaves asked). */
  get question() {
    return this.state?.questions[this.state.current] ?? null;
  }

  private dispatch(action: Action, from?: WebSocketRoute) {
    const state = this.state;
    if (!state) return;
    const now = Date.now();
    const result = act(state, action, now);
    if (result.error && from) setTimeout(() => from.send(JSON.stringify({ type: 'error', error: result.error })), this.delay);
    if (result.state === state) return;
    this.state = result.state;
    for (const { id, ws } of this.sockets) {
      if (result.state.players.some(player => player.id === id)) setTimeout(() => this.sockets.some(other => other.ws === ws) && ws.send(JSON.stringify({ type: 'state', view: viewFor(result.state, id, now) })), this.delay);
    }
    if (state.phase !== 'loading' && result.state.phase === 'loading') {
      const { settings } = result.state;
      const questions = this.kind === 'atlas' ? atlasQuestions(random).slice(0, 1)
        : this.kind === 'ties'
        ? tieQuestions().filter(question => question.key === 'TARAJIM_TIE:safiyyah-bint-abd-al-muttalib:az-zubayr-ibn-al-awwam')
        : this.kind === 'recite'
        ? ayahEnds.questions({ range: null, filters: { surahs: '112' } }, 'easy', random).slice(0, 2)
          .map(question => ({ ...question, write: writeAsk(question.ayahKey!, question.page!, settings.pen) ?? undefined }))
        : branchQuiz(branchQuestionPool((corpus as { ayat: BranchAyah[] }).ayat, null), settings.length, settings.leaves, random);
      setTimeout(() => this.dispatch({ type: 'loaded', questions: questions as unknown as PartyQuestion[], surahNames: {} }), 50);
    }
  }
}
