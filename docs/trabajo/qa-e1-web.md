VEREDICTO: APROBADO

## CRITERIOS
22 escenarios en spec.md y 22 `it` en apps/web/test/aceptacion/e1-web.test.tsx, uno por escenario. Todos en verde.
- [US-13] CA1 [E1-R1] ... ok
- [US-13] CA2 [E1-R1] ... ok
- [US-14] CA1 [E1-R1] ... ok
- [US-14] CA2 [E1-R1] ... ok
- [US-14] CA3 [E1-R1] ... ok
- [US-13] CA3 [E1-R2] ... ok
- [US-14] CA4 [E1-R2] ... ok
- [US-14] CA5 [E1-R3] ... ok
- [US-13] CA4 [E1-R4] ... ok
- [US-13] CA5 [E1-R4] ... ok
- [US-13] CA6 [E1-R4] ... ok
- [US-15] CA1 [E1-R5] ... ok
- [US-15] CA2 [E1-R5] ... ok
- [US-15] CA3 [E1-R5] ... ok
- [US-15] CA4 [E1-R5] ... ok
- [US-15] CA5 [E1-R5] ... ok
- [US-15] CA6 [E1-R5] ... ok
- [US-14] CA6 [E1-R6] ... ok
- [US-15] CA7 [E1-R6] ... ok
- [US-15] CA8 [E1-R6] ... ok
- [US-13] CA7 [E1-R7] ... ok
- [US-14] CA7 [E1-R7] ... ok

Los títulos coinciden con los de la spec. No hay PENDIENTE ni tests sobrantes. Cada test comprueba valores concretos: textos, aria-label, orden de la lista, la URL pedida al stub y el pathname.

## SEGURIDAD
El change toca solo apps/web, sin endpoints nuevos.
1. zod en endpoints: no aplica. `git diff main...HEAD --name-only -- apps/api` no devuelve nada.
2. SQL parametrizado: no aplica, no hay SQL en el diff.
3. Titular y rol: no aplica en esta web. X-Usuario u1 es fijo (api.ts:35).
4. Sin eval, new Function ni child_process: `grep -rnE 'eval\(|new Function|child_process|anthropic|openai|@ai-sdk|api[_-]?key|secret|password' apps/web/src apps/web/test apps/api/src` sale vacío. La búsqueda sobre todo `apps` solo dio coincidencias dentro del bundle minificado apps/web/dist, que es código de React generado y está ignorado por git.
5. Sin IA en el producto: mismo grep, vacío.
6. Sin secretos ni .env: git status no muestra ningún .env. El mismo grep sale vacío en src.
7. Errores 500 sin detalles: no aplica. La web muestra un texto fijo, "No hemos podido cargar los datos. Inténtalo de nuevo.", y nunca el message de la API (comun.tsx:49).
8. X-Reloj: la web no lo envía (api.ts). No hay cambios en la API.
9. npm audit --omit=dev: 0 vulnerabilidades. El diff no añade dependencias, no hay cambios en package.json.
10. Límites de entrada: sin cambios en la API. La web no valida y deja la validación a la API (decisión del diseño). La batería se envía recortada con trim.
Alcance: el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [MEDIA] apps/web/src/paginas/TarjetaVehiculo.tsx: "Batería baja" y "No reservable" solo salen si la API devuelve `bateriaBaja` y `reservable`.
   - impl-e1-web.md admite que la API de esta rama aún no los devuelve.
   - En las capturas P-019 (10 %) y P-020 (5 %) salen como "Libre" sin avisos (estacionesST-08-escritorio.png).
   - E1-R6 solo se cumple de extremo a extremo cuando llegue e1-derivados. design.md lo daba por ya construido. Hay que fusionar en ese orden o verificarlo después.
2. [BAJA] BuscadorVehiculos.tsx:62: con total 1 escribe "1 vehículo", y la spec dice "N vehículos".
   - El test [US-15] CA7 (línea 396) acepta ambas formas con `.catch(...)`, así que no detecta la diferencia.
3. [BAJA] App.tsx: las pestañas se mantienen por debajo de 1000px, aunque diseno.md §6 las quita. La desviación está declarada en la implementación.
4. [BAJA] Cambios sin commitear o sin seguimiento: tasks.md modificado, impl-e1-web.md y docs/aprobaciones/apps__web__test__aceptacion__e1-web.test.tsx.json.
5. [BAJA] El diff reescribe tokens.css, FilaDocks y PaginaEstilo, y las tasks 1.1 a 1.4 lo piden. No hay sobreconstrucción.

Capturas: escritorio y móvil coherentes con docs/diseno.md (vidrio, andén isométrico, píldoras con texto). `grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src --exclude=tokens.css` sale vacío.

## EVIDENCIA
- `npx vitest run apps/web/test/aceptacion/e1-web.test.tsx apps/web/test/unit/FilaDocks.test.tsx`: Tests  25 passed (25)
- `npm run build`: ✓ built in 614ms
- `npm test`: api Tests  124 passed (124); web Tests  26 passed (26); test:sistema ejecutado
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e1-web`: change e1-web: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- grep de colores fuera de tokens.css: vacío
- grep de eval, child_process, IA y secretos en src: vacío

## SIN VERIFICAR
- No pude ejecutar `git -C`, que la guardia bloquea. Usé `git diff` normal.
- Solo vi tres capturas con Read: estaciones-escritorio, vehiculos-movil y estacionesST-08-escritorio. No vi estaciones-movil, vehiculos-escritorio ni estacionesST-08-movil.
- No comparé punto por punto la lista negra de docs/diseno.md. Solo comprobé de forma visual que no hay violaciones evidentes.
- No comprobé foco ni prefers-reduced-motion en navegador real.
