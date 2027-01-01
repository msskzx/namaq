import { spawnSync } from 'node:child_process';
const wait = ms => new Promise(done => setTimeout(done, ms));
const sh = (line, ms = 60000) => { const done = spawnSync('bash', ['-c', line], { encoding: 'utf8', timeout: ms }); return `${done.stdout ?? ''}${done.stderr ?? ''}`.trim(); };
const load = () => Number(sh('sysctl -n vm.loadavg').split(' ')[1]);
console.log(sh('sysctl -n hw.memsize hw.ncpu; sudo mdutil -a -i off'));
const id = /([0-9A-F-]{36})/.exec(sh('xcrun simctl list devices available').split('\n').find(line => line.includes('Pro Max')))[1];
console.log(sh('sw_vers -productVersion; xcrun simctl list devices available | grep "Pro Max\\|--"')); console.log(sh(`xcrun simctl boot ${id}`)); sh(`xcrun simctl bootstatus ${id}`, 300000);
for (let t = 0; t < 12; t++) { const now = load(); console.log(new Date().toISOString(), 'load', now); if (now < 10) break; await wait(20000); }
console.log(sh("ps -axo rss,comm | sort -nr | head -25 | sed 's#/.*/##'; memory_pressure | tail -3"));
