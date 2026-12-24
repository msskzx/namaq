import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const inputs = execFileSync('git', [
  'ls-tree', 'HEAD', '--', 'data', 'scripts', 'shared', 'src', 'mobile/src/lib',
  'package.json', 'package-lock.json', 'tsconfig.json', '.npmrc',
  'mobile/package.json', 'mobile/package-lock.json', 'mobile/tsconfig.json', 'mobile/.npmrc',
]);
const hash = createHash('sha256').update(inputs).digest('hex');
console.log(['key=phone-v1', process.platform, process.arch, process.version, hash].join('-'));
