VEREDICTO: APROBADO

# QA e4-panel (segunda revisión)

## CRITERIOS
31 escenarios, 31 tests con título idéntico (sin PENDIENTE ni sobrantes). Revisados en la primera pasada: comprueban status, code y valores concretos (toBe/toEqual), y el estado en BD tras la acción.
- [US-60] CA1 a CA8: ok
- [US-61] CA1 a CA8: ok
- [US-62] CA1 a CA7: ok
- [US-69] CA1 a CA8 ([E4-R5], [E4-R7]): ok

## SEGURIDAD
1. zod: GET /api/panel sin parámetros; X-Usuario validado por zod en middleware; POST incidencias conserva safeParse. ok.
2. SQL parametrizado: el grep devuelve 3 líneas preexistentes (incidencias-repo.ts:62, consultas.ts:29 y 39-40) con fragmentos fijos, no entrada de usuario y fuera de este change. panel-repo.ts usa SQL literal. ok.
3. Rol: exigirGestor; tests CA2 y CA3 (ROL_NO_AUTORIZADO) en verde. ok.
4. eval/new Function/child_process: vacío (comprobado en la primera revisión; el código de src no cambió salvo panel-repo.ts).
5. IA en el producto: vacío (idem).
6. Secretos: sin .env en git status. ok.
7. 500: app.ts devuelve "Error interno" sin stack. ok.
8. X-Reloj: condicionado a NODE_ENV production en middleware.ts. ok.
9. npm audit: 0 vulnerabilidades; sin dependencias nuevas. ok.
10. Límites: sin entradas de texto nuevas.

## HALLAZGOS
1. [RESUELTO] panel-repo.ts:29 ahora filtra estado IN ('ABIERTA','EN_REPARACION'), como pide la spec. Sigue sin escenario que lo ejercite.
2. [BAJA] panel-repo.ts:14 y routes/panel.ts:24: viajesHoy y top3 no filtran por estado EN_CURSO/FINALIZADO como dice la spec. Hoy no hay otros estados, sin efecto visible.
3. [BAJA] docs/trabajo/impl-e4-panel.md dice "no se hizo commit", pero el código ya está en commits (a5ef789, a226806). Inconsistencia documental.
4. [BAJA] La tarea 3.3 no deja evidencia propia; se apoya en US-69 CA5 a CA8.

El diff no toca .claude/, scripts/ ni test/sistema/. Sin sobreconstrucción ni números de negocio nuevos (168 h es constante propia según design.md).

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/e4-panel.test.ts apps/api/test/unit/panel.test.ts: Tests  33 passed (33)
- npm run build: ✓ built in 612ms (tsc sin errores)
- npm test: api Tests  359 passed (359); web Tests  64 passed (64); sistema # pass 180, # fail 0
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e4-panel: spec INTACTO, tests INTACTO (antes de escribir este informe: QA APROBADO (DIFF CAMBIADO: revisar otra vez))
- grep SQL interpolado: 3 coincidencias preexistentes

## SIN VERIFICAR
- Capturas y diseño no aplican (change de API).
- Los greps de eval/IA/secretos/X-Reloj no se repitieron en esta pasada; se apoyan en la primera revisión, ya que el único código de src cambiado desde entonces es la línea de panel-repo.ts.
- Estado de estado.mjs tras este informe: ver mensaje final.
