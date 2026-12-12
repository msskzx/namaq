import { execFileSync } from 'node:child_process';
import { BUILDERS } from './builders';

// see docs/data-pipelines.md

for (const name of Object.keys(BUILDERS)) execFileSync('npm', ['run', name], { stdio: 'inherit' });
