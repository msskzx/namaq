import fs from 'node:fs';
import http from 'node:http';
import { execFileSync, spawnSync } from 'node:child_process';
import parts from './steps.mjs';
const [,, app, kind, part] = process.argv, apps = { fix: app, main: 'apps/main/Namaq.app' }, first = part === '1', APP = 'com.namariq.namaq', out = 'shots';
fs.mkdirSync(out, { recursive: true });
const CUT = ['namaq.msskzx.workers.dev', 'verses.quran.com', 'verses.quran.foundation', 'audio.qurancdn.com', 'everyayah.com', 'mirrors.quranicaudio.com', 'u.expo.dev', 'namaq.vercel.app'];
const wait = ms => new Promise(done => setTimeout(done, ms));
const sh = line => { const done = spawnSync('bash', ['-c', line], { encoding: 'utf8', timeout: 120000 }); return `${done.stdout ?? ''}${done.stderr ?? ''}`.trim(); };
const id = /([0-9A-F-]{36})/.exec(sh('xcrun simctl list devices available').split('\n').find(line => line.includes('Pro Max')))[1];
const sim = rest => sh(`xcrun simctl ${rest.replace('ID', id)}`);
const steps = parts[kind][part - 1] ?? [];
for (let t = 0; t < 4 && sim('ui ID appearance') !== 'dark'; t++) sim('ui ID appearance dark');
console.log('appearance', sim('ui ID appearance'));
if (first) { sim('status_bar ID override --time 09:41'); sim('location ID set 52.52,13.405');
for (const app of Object.values(apps)) if (fs.existsSync(app)) execFileSync('codesign', ['--force', '--deep', '--sign', '-', app]);
}
const install = which => sim(`install ID ${apps[which]}`);
if (first) console.log(install('fix'));
if (first) for (const what of ['microphone', 'location', 'photos', 'photos-add']) console.log(what, sim(`privacy ID grant ${what} ${APP}`));
let give = null, told = null;
http.createServer((req, res) => {
  let body = ''; req.on('data', part => { body += part; });
  req.on('end', () => { if (!body) return res.end('{}'); told?.(JSON.parse(body).said); told = null; give = next => res.end(JSON.stringify(next)); });
}).listen(9000);
const ask = async (op, arg = '') => {
  for (let t = 0; !give && t < 300; t++) await wait(100);
  if (!give) return 'the app is silent';
  const send = give; give = null;
  const answer = new Promise(done => { told = done; setTimeout(() => { if (told === done) told = null; done('no answer'); }, 30000); });
  send({ op, arg }); return answer;
};
const start = async () => { const said = sim(`launch ID ${APP} -AppleLanguages "(ar)"`); for (let t = 0; t < 6; t++) { if (Array.isArray(await ask('errors'))) return `${said} answers`; } return `${said} silent`; };
const data = () => sim(`get_app_container ID ${APP} data`);
const host = {
  start, end: async () => { give = null; return sim(`terminate ID ${APP}`); },
  fresh: async which => { give = null; sim(`terminate ID ${APP}`); sim(`uninstall ID ${APP}`); const said = install(which); return `${said} ${await start()}`; },
  size: async size => sim(`ui ID content_size ${size}`),
  away: async () => sim('launch ID com.apple.Preferences'),
  back: async () => sim(`launch ID ${APP}`),
  wait: async ms => { await wait(ms); return 'ok'; },
  offline: async () => { sh(`printf '\\n127.0.0.1 ${CUT.join(' ')}\\n::1 ${CUT.join(' ')}\\n' | sudo tee -a /etc/hosts; sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`); return sh(`for h in ${CUT.join(' ')}; do curl -sS -m 5 -o /dev/null -w "$h %{http_code} " https://$h/ 2>&1; done`); },
  files: async () => sh(`cd "${data()}" && find Documents Library/Caches tmp -type f \\( -path '*listen*' -o -path '*books*' -o -name 'namaq-tree*' -o -name '*.part' \\) -exec ls -l {} + | awk '{print $5, $NF}' | head -30`),
  photos: async () => sh(`find ~/Library/Developer/CoreSimulator/Devices/${id}/data/Media/DCIM -type f | wc -l`),
  film: async () => sh(`f=$(find "${data()}" -name 'namaq-tree*' | head -1); cp "$f" ${out}/ && mdls -name kMDItemDurationSeconds -name kMDItemPixelHeight -name kMDItemCodecs "$f"; avmediainfo "$f" | head -40`),
};
const log = [];
for (const [name, ...ops] of steps) {
  const from = Date.now(), said = [];
  for (const [op, arg, ms = 1500] of ops) {
    let answer;
    if (op === 'until') { for (const end = Date.now() + ms; ;) { answer = await ask(...arg); if (answer === 'ok' || answer === arg[2] || Date.now() > end) break; await wait(2000); } said.push(`until ${arg}: ${JSON.stringify(answer)}`); continue; }
    if (op === 'shot') { await wait(arg ?? 0); answer = 'ok'; } else answer = host[op] ? await host[op](arg) : await ask(op, arg);
    said.push(`${op} ${arg ?? ''}: ${JSON.stringify(answer)}`);
    if (!host[op]) await wait(ms);
  }
  const file = `${out}/${name}.png`;
  sim(`io ID screenshot ${file}`);
  if (said.some(line => /^(start|fresh) .*silent/.test(line))) { console.log('the app stays silent: stopped'); fs.writeFileSync(`${out}/log-${part}.json`, JSON.stringify([...log, { name, seconds: 0, said }], null, 1)); break; }
  said.push(`memory ${sh("ps -axo rss,comm | sort -nr | head -8 | sed 's#/.*/##' | tr '\\n' ','; sysctl -n vm.swapusage vm.loadavg | tr '\\n' ' '")}`);
  log.push({ name, seconds: Math.round((Date.now() - from) / 1000), said });
  console.log(`== ${name} ${log.at(-1).seconds}s\n   ${said.join('\n   ')}`);
  fs.writeFileSync(`${out}/log-${part}.json`, JSON.stringify(log, null, 1));
}
sh(`xcrun simctl spawn ${id} log show --last 4m --predicate 'process == "Namaq" AND messageType >= error' --style compact | tail -400 > ${out}/log-${part}.txt`);
sh(`cp ~/Library/Logs/DiagnosticReports/Namaq* ${out}/`);
process.exit(0);
