import { spawnSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const git = (d, cmd) =>
  execSync(`git ${cmd}`, { cwd: d, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });

export function escribir(d, ruta, txt) {
  const f = join(d, ruta);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, txt);
}

export function repoTemporal() {
  const d = mkdtempSync(join(tmpdir(), 'sistema-'));
  for (const p of ['scripts', '.claude/guardias', 'apps/api/src/domain']) {
    const o = join(REPO, p);
    mkdirSync(join(d, p), { recursive: true });
    if (existsSync(o)) cpSync(o, join(d, p), { recursive: true });
  }
  writeFileSync(join(d, 'apps/api/src/domain/.gitkeep'), '');
  git(d, 'init -q -b main');
  git(d, 'config user.name "Tester"');
  git(d, 'config user.email "t@example.com"');
  git(d, 'add -A');
  git(d, 'commit -q -m inicial');
  return d;
}

export function node(d, args, entrada = '', extraEnv = {}) {
  const env = { ...process.env, CLAUDE_PROJECT_DIR: d, ...extraEnv };
  delete env.CLAUDECODE;
  const r = spawnSync(process.execPath, args, { cwd: d, env, input: entrada, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
