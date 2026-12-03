VEREDICTO: APROBADO

Revisión repetida tras la fusión de main (8c436b6, conflicto resuelto en apps/api/src/routes/vehiculos.ts). El diff de código contra main sigue siendo el mismo conjunto de cambios de producto: domain/vehiculos.ts, routes/vehiculos.ts, routes/estaciones.ts y los dos ficheros de test.

## CRITERIOS
Los 19 escenarios tienen un it con el título idéntico, sin PENDIENTE y sin tests sobrantes (los 3 tests de apps/api/test/unit/derivados.test.ts los pide la task 1.3, no son escenarios). Cada test comprueba res.status=200 y los valores del escenario con toBe sobre el campo exacto (semaforo, docksLibres, bicisDisponibles, patinetesDisponibles, reservable, bateriaBaja). Los vehículos se buscan por id y se comprueba v?.id o el valor del campo, de modo que un vehículo ausente hace fallar el test. Todos ok, ejecutados en verde (19/19).
- [US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla: ok
- [US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO: ok
- [US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES: ok
- [US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE: ok
- [US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes: ok
- [US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre: ok
- [US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES: ok
- [US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja: ok
- [US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite: ok
- [US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable: ok
- [US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08: ok
- [US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0: ok
- [US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja: ok
- [US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable: ok
- [US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable: ok
- [US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja: ok
- [US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja: ok
- [US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA: ok
- [US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19: ok

## SEGURIDAD
1. zod en endpoints: no hay rutas nuevas. Las ampliadas ya validan: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` da estaciones.ts:39 (params.safeParse), vehiculos.ts:18 (filtrosVehiculos.parse) y vehiculos.ts:28 (idSchema.safeParse). ok.
2. SQL parametrizado: `grep -rnE 'prepare\(`[^`]*[$]\{' apps/api/src` devuelve solo consultas.ts:21, :31 y :32. Interpolan `columnas`, `presentes` y `sql`, fragmentos constantes internos; los valores de usuario van con `?`. Este change no toca consultas.ts. ok (nota en SIN VERIFICAR).
3. Titular y rol: el change no tiene escenarios NO_ES_TITULAR ni ROL_NO_AUTORIZADO (solo lectura). No aplica.
4. eval, new Function, child_process: `grep -rnE 'eval\(|new Function|child_process' apps ...` vacío. ok.
5. IA en el producto: `grep -rniE 'anthropic|openai|@ai-sdk' apps ...` vacío. ok.
6. Secretos: `git status --short` vacío, sin .env. `grep -rniE 'api[_-]?key|secret|password|sk-ant' apps --exclude-dir=node_modules --exclude-dir=dist` vacío. Sin excluir dist, el bundle compilado apps/web/dist (artefacto de build, no versionado) produce coincidencias con código minificado de React, no con secretos. Grep sobre el diff contra main (`git diff main...HEAD -i -G 'api[_-]?key|secret|password|sk-ant' --stat`): solo coincide docs/trabajo/qa-e1-derivados.md (el informe QA anterior, que cita estas palabras en texto); ningún fichero de código. ok.
7. Errores 500: app.ts:36 devuelve `{ code: "ERROR_INTERNO", message: "Error interno" }` sin stack ni message interno (D-006). ok.
8. X-Reloj: middleware.ts:20 ignora la cabecera si `process.env.NODE_ENV === "production"`. ok.
9. Dependencias: `npm audit --omit=dev` da 0 vulnerabilidades; el diff no toca package.json. ok.
10. Límites de entrada: app.ts:14 usa `express.json()` sin límite explícito (el de por defecto es 100 kb). Es anterior a este change; ver hallazgo 1.

## HALLAZGOS
1. apps/api/src/app.ts:14 [BAJA] express.json() sin límite de tamaño explícito. No lo introduce este change; se anota para el siguiente.
2. Parámetros: ningún número de negocio en la lógica. domain/vehiculos.ts:30 usa `negocio.bateriaMinimaPct`; grep de 15, 16, 19 y 20 en ese fichero, vacío. Sin hallazgo.
3. Alcance: el diff de código toca solo lo que piden las tasks 1.1 a 2.3. No hay cambios en .claude/, scripts/ ni test/sistema/. Los ficheros de docs/aprobaciones, sellos y medicion.csv son artefactos de la guardia, no código del sistema de agentes. Sin hallazgo.
4. Contrato: este change no crea errores ni codes nuevos y el orden de validación no cambia (D-013). `bateriaBaja` solo para PATINETE con bateria no nula (D-010, D-013). `semaforo` ya cumplía (tarea 2.3). Sin hallazgo.

Hallazgos: ALTA 0, MEDIA 0, BAJA 1.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e1-derivados.test.ts apps/api/test/unit/derivados.test.ts`: Tests  22 passed (22)
- `npm run build`: ✓ built in 559ms (tsc --noEmit sin errores en api y web)
- `npm test`: api Tests  146 passed (146); web Tests  3 passed (3); test:sistema lanzado. Salida completa muy larga, no recorrida línea a línea (ver SIN VERIFICAR).
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e1-derivados`: change e1-derivados: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- grep de secretos sobre apps (sin dist): sin salida. Grep sobre el diff: solo docs/trabajo/qa-e1-derivados.md.

## SIN VERIFICAR
- npm test: confirmé la parte vitest (api y web). El resumen de `node --test` (test:sistema) está en una salida truncada que no leí entera. No hay `# fail` visto en lo recorrido, pero no lo verifiqué hasta el final.
- Las interpolaciones de consultas.ts (`columnas`, `presentes`, `sql`) las clasifiqué como constantes internas por su uso; no leí la definición de cada una porque este change no las toca.
- El aviso "DIFF CAMBIADO" de estado.mjs corresponde al sello anterior; se resuelve con el nuevo sello sobre este informe.
