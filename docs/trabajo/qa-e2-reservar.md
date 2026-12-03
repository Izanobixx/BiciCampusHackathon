VEREDICTO: APROBADO

Revisión repetida tras los merges de origin/main (E1 estaciones y búsqueda) en e2-reservar. Se comprobó la integración en apps/api/src/app.ts y apps/api/src/routes/vehiculos.ts.

CRITERIOS
- Los 67 escenarios de openspec/changes/e2-reservar/specs/prestamos/spec.md tienen un it con el título idéntico en apps/api/test/aceptacion/e2-reservar.test.ts: ok (67 escenarios, 67 it, el test de sistema "cada Scenario ... tiene un it()" pasa).
- No queda ningún PENDIENTE, it.skip, it.only ni toBeTruthy en apps/api/test: ok.
- Los 67 tests de e2-reservar pasan. Los helpers rechazo, okReserva, okDesbloqueo, fuera, dentro y bateria comprueban status, code, estado de la respuesta, estado del vehículo en la base y expiraEn: ok.
- Funcionalidad de E1 conservada: e1-estaciones 19 de 19 y e1-busqueda 23 de 23 pasan con GET /estaciones, GET /estaciones/:id y GET /vehiculos registrados junto a los POST de E2: ok.
- nucleo.test.ts 5 de 5 y unit 10 de 10: ok.

SEGURIDAD
1. zod en cada endpoint: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` muestra estaciones.ts:38 (safeParse), vehiculos.ts:18 (filtrosVehiculos.parse) y vehiculos.ts:28 (idSchema.safeParse). GET /estaciones no tiene parámetros. Ok.
2. SQL parametrizado: la búsqueda `prepare(`[^`]*${` solo encuentra consultas.ts:21, 31 y 32. Interpolan constantes internas (`columnas`, `presentes` y un fragmento `sql` fijo), nunca entrada del usuario. Los valores van con `?`. Ok.
3. Titular y rol: E2-R1 a R5 no exigen NO_ES_TITULAR ni ROL_NO_AUTORIZADO. Se exige `req.usuario` (422 si falta) y la reserva propia para desbloquear un vehículo RESERVADO. Ok.
4. eval, new Function y child_process: vacío. Ok.
5. IA en el producto: vacío. Ok.
6. Secretos: git status limpio al empezar, sin .env. El grep de `api_key|secret|password` solo da coincidencias en apps/web/dist, que es un bundle generado por `npm run build` y no código fuente. En apps/api/src no hay coincidencias. Ok.
7. Errores 500: app.ts:36 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}` sin stack ni message interno (D-006). Ok.
8. X-Reloj: middleware.ts:20 usa `new Date()` si `NODE_ENV === "production"`. Ok.
9. Dependencias: `npm audit --omit=dev` devuelve 0 vulnerabilidades. El diff no añade dependencias. Ok.
10. Límites de entrada: express.json() usa el límite por defecto de 100 kb. Los endpoints de E2 no tienen cuerpo. Ok.

HALLAZGOS
1. .claude/commands/construir.md, scripts/analisis.mjs, scripts/esqueletos.mjs, scripts/impacto-cr.mjs, scripts/lib.mjs y test/sistema/lib.test.mjs [BAJA]: el diff mezcla cambios del sistema de agentes con el change de producto. Vienen de los merges.
2. apps/api/src/routes/vehiculos.ts:18 [BAJA]: filtrosVehiculos.parse lanza ZodError. El manejador de app.ts no lo trata y devuelve 500 ERROR_INTERNO en lugar de 422 PARAMETRO_INVALIDO. El propio comentario de vehiculos.ts:11 dice que lo resuelve e1-contrato. Es de E1 y está fuera de E2.
3. docs/trabajo/impl-e2-reservar.md [BAJA]: no cita los ficheros de E1 integrados (consultas.ts, estaciones.ts, domain/vehiculos.ts, routes/estaciones.ts) y lista vitest 72 y npm test 177. Hoy son 124 y 180. El informe está desfasado respecto al código tras el merge.
4. apps/api/src/routes/vehiculos.ts:61 [BAJA]: `v.estacion_id ?? ""` como respaldo para estacionOrigenId. Es inalcanzable con vehículos DISPONIBLE o RESERVADO, que siempre tienen estación. Es defensivo y no lo pide ninguna task.
5. apps/api/src/domain/prestamos.ts [BAJA, informativo]: los números de negocio vienen de negocio.ts. La búsqueda de literales no encuentra ningún valor de negocio escrito en la lógica. Sin incumplimiento.

Contrato y orden: los codes son los del catálogo. Se aplica 422 y luego 404, y después R1 horario, R2 disponibilidad, R3 bloqueo, R4 préstamo o reserva activos y R5 batería, como pide design.md. Todo va en una transacción. Las fechas se guardan en ISO UTC. Las decisiones D-001, D-013 y D-073 se respetan.

EVIDENCIA
- node scripts/estado.mjs e2-reservar -> change e2-reservar: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- npx vitest run apps/api/test -> Test Files  8 passed (8); Tests  124 passed (124)
- npm run build -> (api y web) ✓ built in 2.78s, sin errores de tsc
- npm test -> ℹ tests 180; ℹ pass 180; ℹ fail 0 (api 124, web 3)
- npm audit --omit=dev -> found 0 vulnerabilities
- grep de eval, new Function y child_process: vacío
- grep de anthropic, openai y @ai-sdk: vacío
- grep de prepare con interpolación: solo consultas.ts:21, 31 y 32 (constantes internas)
- grep -c '#### Scenario' spec.md -> 67; grep -cE '^\s*it\(' e2-reservar.test.ts -> 67

SIN VERIFICAR
- El efecto real de NODE_ENV=production sobre X-Reloj: solo se leyó el código del middleware. Ningún test lo ejercita.
- Titular y rol (NO_ES_TITULAR, ROL_NO_AUTORIZADO): no aplican a este change, así que no hay tests que correr.
- Comparación con el catálogo de contrato.json: los codes se revisaron contra el diseño y el catálogo de errors.ts, no con una herramienta.
- `git -C` está bloqueado por la guardia, así que se usó git diff sin -C.
- Los tests unitarios de E1 (estaciones.test.ts, vehiculos.test.ts) se revisaron solo por su resultado en verde, no línea a línea.
