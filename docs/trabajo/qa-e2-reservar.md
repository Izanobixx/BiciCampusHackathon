VEREDICTO: APROBADO

# QA e2-reservar

Segunda revisión independiente. El informe anterior rechazaba por `npm run build` en rojo (falta de `@fontsource` en el entorno). En esta ejecución el build sale en verde, y el resto de comprobaciones se han rehecho.

## CRITERIOS
Spec: 67 Scenario (grep -c). Tests: 67 it de nivel superior en apps/api/test/aceptacion/e2-reservar.test.ts, 67 passed, sin PENDIENTE (test de sistema "no queda ningún PENDIENTE" y "cada Scenario ... tiene un it()" en verde). Leído cada test: todos comprueban status, body.code y el estado del vehículo en base (helpers rechazo, okReserva, okDesbloqueo, fuera, dentro, bateria), y en los casos con instante exacto comprueban expiraEn o expira. Ninguno sin expect.
- US-20 CA1..CA7 [E2-R1]: test homónimo, ok.
- US-21 CA1..CA7 [E2-R1]: ok (bordes 07:00:00, 06:59:59, 22:00:00, 22:00:01; CA5 comprueba expiraEn 22:10).
- US-22 CA1..CA5 [E2-R1]: ok (R1 antes que batería, reserva propia, avería y bloqueo).
- US-23 CA1..CA8 [E2-R2]: ok.
- US-24 CA1..CA6 [E2-R2]: ok (CA2 comprueba reserva CONSUMIDA en base).
- US-25 CA1..CA4 [E2-R2]: ok.
- US-26 CA1..CA5 [E2-R5]: ok.
- US-27 CA1..CA5 [E2-R5]: ok (CA2 expiraEn 09:20).
- US-28 CA1..CA8 [E2-R3]: ok (bordes 11:59, 11:59:59, 12:00:00).
- US-29 CA1..CA6 [E2-R4]: ok.
- US-30 CA1..CA6 [E2-R4 y E2-R3]: ok.
Contrato: codes literales del catálogo (FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, PARAMETRO_INVALIDO, NO_ENCONTRADO), 409 en reglas y 201 en éxito. Orden en validarAcceso (prestamos.ts:41-61): R1, R2, R3, R4, R5, y 422 antes que 404 (vehiculos.ts:17 y 25), conforme a design.md y D-013. Reserva vigente `now < expira` (D-073). Parámetros de negocio.ts usados desde `negocio` (horaApertura, horaCierre, reservaMin, bateriaMinimaPct); el grep de literales de negocio en dominio, ruta y repo solo halla opciones de Intl.

## SEGURIDAD
1. zod: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` -> `vehiculos.ts:16: idSchema.safeParse(req.params.id)`; usuario y reloj se validan en middleware.ts (zod). Los endpoints no tienen cuerpo. ok.
2. SQL parametrizado: `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src` -> vacío. Todas las sentencias de prestamos-repo.ts usan `?`. ok.
3. Titular y rol: la épica no pide NO_ES_TITULAR ni ROL_NO_AUTORIZADO en este change; u4 (OPERARIO) y u5 (GESTOR) pueden reservar y desbloquear (US-24 CA3..CA6 en verde). reservasActivas filtra por usuario_id, así que solo se considera la reserva propia. ok.
4. eval/Function/child_process: grep vacío. ok.
5. IA en el producto: grep vacío. ok.
6. Secretos: git status --short sin ningún .env; `grep -rniE 'api[_-]?key|secret|password' apps --exclude-dir=node_modules --exclude-dir=dist` -> vacío. ok.
7. Errores 500 (D-006): app.ts:28 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}`, sin stack ni message interno. ok.
8. X-Reloj: middleware.ts:20 lo ignora si `process.env.NODE_ENV === "production"`. ok.
9. Dependencias: `npm audit --omit=dev` -> found 0 vulnerabilities. El diff no añade dependencias. ok.
10. Límites de entrada: app.ts:13 `express.json()` sin límite explícito (hallazgo 1, BAJA).
Sistema de agentes: `git diff main...HEAD --stat` no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [BAJA] apps/api/src/app.ts:13: express.json() sin límite de tamaño explícito; aplica el predeterminado de 100 kb y los endpoints no leen cuerpo.
2. [BAJA] apps/api/src/db/prestamos-repo.ts:50: el codigo del préstamo se calcula con MAX(id)+1 y no con el id devuelto por el INSERT; coincide dentro de la transacción síncrona de SQLite, pero ningún test lo comprueba con huecos en los ids.
3. [BAJA] apps/api/src/routes/vehiculos.ts:55: `origenId = v.estacion_id ?? ""`; un vehículo DISPONIBLE sin estación daría estacionOrigenId vacío en lugar de error. Ningún escenario lo cubre.
4. [BAJA] apps/api/test/aceptacion/e2-reservar.test.ts: US-26 CA1/CA3 y CA2/CA4, y US-27 CA1/CA3 y CA2/CA4 ejercitan el mismo caso (duplicación de la spec, no un fallo).
5. [BAJA] El fichero de tests y su aprobación están sin commitear (git status), por lo que `git diff main...HEAD` no los incluye. Informativo para el sello.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e2-reservar.test.ts` -> Tests  67 passed (67)
- `npm run build` -> built in 2.85s (tsc de api y web en verde; vite build de web correcto)
- `npm test` -> api: Tests  77 passed (77); web: Tests  3 passed (3); test:sistema: ℹ pass 177, ℹ fail 0
- `npm audit --omit=dev` -> found 0 vulnerabilities
- `node scripts/estado.mjs e2-reservar` -> change e2-reservar: spec INTACTO, tests INTACTO, QA RECHAZADO (diff vigente), intentos en rojo 0/3 (el QA RECHAZADO es el informe anterior, que este sustituye)
- greps de seguridad: SQL con interpolación vacío; eval/Function/child_process vacío; IA vacío; secretos vacío; X-Reloj condicionado a NODE_ENV en middleware.ts:20.

## SIN VERIFICAR
- docs/trabajo/requisitos-CR1.md sale ROTO en estado.mjs; es ajeno a este change y no lo he investigado.
- Capturas y diseño: no aplican (change de API).
- El comando `git -C` fue bloqueado por la guardia; se usaron comandos sin -C desde el directorio del proyecto.
