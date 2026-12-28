import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const stage = await mkdtemp(join(tmpdir(), 't-engineer-pages-'));
const output = join(stage, 'site');

try {
  await cp(resolve(root, 'dist'), output, { recursive: true });
  await cp(resolve(root, 'worker/index.js'), join(output, '_worker.js'));
  await writeFile(join(output, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }));

  const wrangler = resolve(root, 'node_modules/.bin', process.platform === 'win32' ? 'wrangler.cmd' : 'wrangler');
  const code = await new Promise((resolveCode, reject) => {
    const child = spawn(wrangler, ['pages', 'deploy', output, '--project-name', 't-engineer-portfolio', '--branch', 'main'], {
      cwd: stage,
      stdio: 'inherit',
      env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' },
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('exit', (status) => resolveCode(status ?? 1));
  });
  if (code !== 0) process.exitCode = code;
} finally {
  await rm(stage, { recursive: true, force: true });
}
