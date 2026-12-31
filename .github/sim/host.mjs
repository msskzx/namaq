import http from 'node:http';
import fs from 'node:fs';
const wait = ms => new Promise(done => setTimeout(done, ms));
export async function host({ steps, shot, out, settle = 1500, again = async () => {} }) {
  let give = null, told = null, silent = 0;
  const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    let body = ''; req.on('data', part => { body += part; });
    req.on('end', () => { if (!body) return res.end('{}'); const { said } = JSON.parse(body); told?.(said); told = null; give = next => res.end(JSON.stringify(next)); });
  }).listen(9000);
  const ask = async (op, arg = '') => {
    for (let t = 0; !give && t < 250; t++) await wait(100);
    if (!give) { silent++; return 'the app is silent'; }
    const send = give; give = null;
    const answer = new Promise(done => { told = done; setTimeout(() => { if (told === done) { silent++; told = null; } done('no answer'); }, 20000); });
    send({ op, arg }); return answer;
  };
  const log = [];

  for (const [name, ...ops] of steps) {
    const was = silent, said = [], from = Date.now();
    for (const [op, arg, ms = settle] of ops) { if (silent > was) break; said.push(`${op} ${arg ?? ''}: ${JSON.stringify(await ask(op, arg))}`); await wait(ms); }
    const bad = said.filter(line => !line.endsWith('"ok"') && !line.startsWith('close') && !line.startsWith('labels'));
    const cut = silent > was ? 'silent' : await ask('cut');
    await shot(name);
    log.push({ name, bad, cut, labels: said.filter(line => line.startsWith('labels')) });
    console.log(name, `${Math.round((Date.now() - from) / 1000)}s`, bad.join(' | '));
    fs.writeFileSync(`${out}/log.json`, JSON.stringify(log, null, 1));
    if (silent > 3) { console.log('stopped: the app stays silent'); break; }
    if (silent > was) await again();
  }
  server.close(); server.closeAllConnections();
  return log;
}
