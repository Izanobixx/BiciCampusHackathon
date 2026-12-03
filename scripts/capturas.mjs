// Capturas de pantalla de un change: arranca API y web, hace las capturas con Playwright y lo apaga todo.
// Uso: node scripts/capturas.mjs <change> <ruta> [<ruta>...]
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RUTAS } from './rutas.mjs';

const WINDOWS = process.platform === 'win32';
const URL_API = 'http://localhost:3001/api/salud';
const URL_WEB = 'http://localhost:5173';
const ESPERA_MAX_MS = 60_000;

// slug = la ruta sin barras; "/" pasa a "inicio".
export function slug(ruta) {
  const s = String(ruta).replace(/\//g, '');
  return s === '' ? 'inicio' : s;
}

function arrancar(args) {
  return spawn('npm', args, {
    stdio: 'ignore',
    shell: WINDOWS,
    detached: !WINDOWS, // en Linux y macOS, su propio grupo de procesos
  });
}

function matar(hijo) {
  if (!hijo || hijo.pid === undefined || hijo.exitCode !== null) return;
  try {
    if (WINDOWS) spawnSync('taskkill', ['/pid', String(hijo.pid), '/T', '/F'], { stdio: 'ignore' });
    else process.kill(-hijo.pid, 'SIGKILL');
  } catch {
    // ya había terminado
  }
}

async function responde(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return r.status < 500;
  } catch {
    return false;
  }
}

async function esperar(url) {
  const fin = Date.now() + ESPERA_MAX_MS;
  while (Date.now() < fin) {
    if (await responde(url)) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

// Página entera y tras 1,5 s, para que termine la animación de entrada.
export function argsCaptura(url, destino, viewport) {
  return ['playwright', 'screenshot', `--viewport-size=${viewport}`, '--full-page', '--wait-for-timeout=1500', url, destino];
}

function capturar(url, destino, viewport) {
  const r = spawnSync('npx', argsCaptura(url, destino, viewport), { stdio: 'inherit', shell: WINDOWS });
  if (r.status !== 0) throw new Error(`Falla la captura de ${url} (${viewport})`);
}

async function principal(argv) {
  const [change, ...rutas] = argv;
  if (!change || rutas.length === 0) {
    console.log('Uso: node scripts/capturas.mjs <change> <ruta>...');
    return 1;
  }
  const dir = join(RUTAS.trabajo, 'capturas', change);
  const hijos = [];
  try {
    const seed = spawnSync('npm', ['run', 'seed'], { stdio: 'inherit', shell: WINDOWS });
    if (seed.status !== 0) {
      console.log('Falla npm run seed.');
      return 1;
    }
    hijos.push(arrancar(['run', 'dev', '-w', 'apps/api']));
    hijos.push(arrancar(['run', 'dev', '-w', 'apps/web']));
    const [apiOk, webOk] = await Promise.all([esperar(URL_API), esperar(URL_WEB)]);
    if (!apiOk || !webOk) {
      if (!apiOk) console.log(`La API no responde en ${URL_API} tras 60 s.`);
      if (!webOk) console.log(`La web no responde en ${URL_WEB} tras 60 s.`);
      return 1;
    }
    mkdirSync(dir, { recursive: true });
    for (const ruta of rutas) {
      const url = URL_WEB + (ruta.startsWith('/') ? ruta : '/' + ruta);
      capturar(url, join(dir, `${slug(ruta)}-movil.png`), '390,844');
      capturar(url, join(dir, `${slug(ruta)}-escritorio.png`), '1280,800');
    }
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.png'))) console.log(join(dir, f));
    return 0;
  } catch (e) {
    console.log(`Error: ${e.message}`);
    return 1;
  } finally {
    hijos.forEach(matar);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(await principal(process.argv.slice(2)));
}
