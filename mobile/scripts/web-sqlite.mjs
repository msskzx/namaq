import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WA_SQLITE = { url: 'https://github.com/expo/wa-sqlite', revision: '9e4ee61' };
const EMSDK = { url: 'https://github.com/emscripten-core/emsdk', emscripten: '6.0.5' };
const SQLITE = { url: 'https://github.com/sqlite/sqlite', version: 'version-3.53.3' };
const EXTENSION_FUNCTIONS = 'https://deb.debian.org/debian/pool/main/s/sqlitebrowser/sqlitebrowser_3.12.2.orig.tar.gz';

const mobile = fileURLToPath(new URL('..', import.meta.url));
const EXPO = join(mobile, 'node_modules/expo-sqlite/web/wa-sqlite/wa-sqlite.wasm');
const OURS = join(mobile, 'assets/wa-sqlite-fts5.wasm');

const work = mkdtempSync(join(tmpdir(), 'web-sqlite-'));
const [source, emsdk, sqlite, debian] = ['wa-sqlite', 'emsdk', 'sqlite', 'debian'].map(name => join(work, name));
const run = (command, args, cwd = work) => execFileSync(command, args, { cwd, stdio: 'inherit' });

function build(...options) {
  for (const name of ['tmp', 'dist']) rmSync(join(source, name), { recursive: true, force: true });
  run('bash', ['-c', 'source "$1/emsdk_env.sh" && shift && make -j4 dist/wa-sqlite.js "$@"', 'build', emsdk, ...options], source);
  return join(source, 'dist/wa-sqlite.wasm');
}

run('git', ['clone', '--quiet', WA_SQLITE.url, source]);
run('git', ['checkout', '--quiet', WA_SQLITE.revision], source);
run('git', ['clone', '--quiet', '--depth', '1', EMSDK.url, emsdk]);
for (const step of ['install', 'activate']) run('./emsdk', [step, EMSDK.emscripten], emsdk);

run('git', ['clone', '--quiet', '--depth', '1', '--branch', SQLITE.version, SQLITE.url, sqlite]);
run('git', ['archive', '--prefix=sqlite/', '-o', `${sqlite}.tar.gz`, 'HEAD'], sqlite);
mkdirSync(debian);
mkdirSync(join(source, 'cache'));
run('curl', ['-fsSL', '-o', 'source.tar.gz', EXTENSION_FUNCTIONS], debian);
run('tar', ['xzf', 'source.tar.gz', '--strip-components=1'], debian);
copyFileSync(join(debian, 'src/extensions/extension-functions.c'), join(source, 'cache/extension-functions.c'));
run('make', ['deps', `SQLITE_TARBALL_URL=${pathToFileURL(sqlite)}.tar.gz`], source);

if (!readFileSync(build()).equals(readFileSync(EXPO))) throw new Error(`expo-sqlite was built from another revision or compiler than this script names; see ${work}`);
writeFileSync(OURS, readFileSync(build('WASQLITE_EXTRA_DEFINES=-DSQLITE_ENABLE_FTS5=1')));
rmSync(work, { recursive: true });
console.log(`wrote ${OURS}`);
