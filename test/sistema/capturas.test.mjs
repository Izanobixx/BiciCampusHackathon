// Prueba el slug, los argumentos de captura y el error de uso de capturas.mjs. No arranca servidores.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { argsCaptura, slug } from '../../scripts/capturas.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'scripts', 'capturas.mjs');

test('slug: "/" pasa a inicio', () => {
  assert.equal(slug('/'), 'inicio');
});

test('slug: quita las barras', () => {
  assert.equal(slug('/reservas'), 'reservas');
  assert.equal(slug('/a/b/'), 'ab');
});

test('sin rutas imprime el uso y sale con 1', () => {
  const r = spawnSync(process.execPath, [SCRIPT, 'mi-change'], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Uso: node scripts\/capturas\.mjs <change> <ruta>\.\.\./);
});

test('sin argumentos tambien es error de uso', () => {
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
  assert.equal(r.status, 1);
});

test('la captura es de página entera y espera a la animación', () => {
  const a = argsCaptura('http://x/estilo', '/tmp/e.png', '390,844');
  assert.ok(a.includes('--full-page'));
  assert.ok(a.includes('--wait-for-timeout=1500'));
  assert.deepEqual(a.slice(-2), ['http://x/estilo', '/tmp/e.png']);
});
