# Diseño del change e3-bonos

## Endpoints
- POST /api/usuarios/:id/bonos, en `routes/usuarios.ts`. Cuerpo zod `{ tipo: enum("BASICO","PLUS"), desde: string }`; `desde` con regex `YYYY-MM-DD` y fecha de calendario real (2026-02-30 falla). Cuerpo ausente o no objeto: 422.
- 201: `{ bono: { tipo, desde, hasta } }` (fechas `YYYY-MM-DD`). Se inserta en `bonos` (`usuario_id`, `tipo`, `inicio`=desde, `fin`=hasta) con `hasta` = `desde` + (`bonoDias` - 1) días, calculado en UTC sobre la fecha, sin horas.
- Errores: 422 `PARAMETRO_INVALIDO`, 422 `FECHA_NO_PERMITIDA`, 409 `BONO_YA_ACTIVO`, 409 `NO_ES_TITULAR` (todos ya en el catálogo de `errors.ts`). Sin endpoints ni codes nuevos.
- Acceso (D-106, D-108): X-Usuario obligatorio. El middleware del núcleo da 422 si es inválido; si falta (`req.usuario` undefined), 422 `PARAMETRO_INVALIDO`. Si `req.usuario` no coincide con `:id`, 409 `NO_ES_TITULAR`, también con `:id` inexistente. Cualquier rol contrata el suyo.

## Orden de validación
- Cabeceras del núcleo (X-Reloj, X-Usuario mal formados: 422), X-Usuario ausente (422), `NO_ES_TITULAR`, `PARAMETRO_INVALIDO` (tipo y desde), `FECHA_NO_PERMITIDA` (`desde` < hoy), `BONO_YA_ACTIVO` (solape). D-105 y D-108.
- Hoy = `diaLocalMadrid(req.now)` (`domain/tarifas.ts`); `desde` >= hoy se compara como cadena. Solape con cada bono del usuario: `desde <= b.fin && b.inicio <= hasta` (los caducados no solapan por fechas; los futuros sí).

## Parámetros
- De `negocio.ts`: `bonoDias` [E3-R6]. No falta ninguno.

## Decisiones
- D-001, D-009, D-013, D-055, D-097, D-105, D-106, D-108.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (base en memoria sembrada); no hay que ampliarlo. X-Reloj en +01:00: `2026-12-01T10:00:00+01:00` salvo lo que diga el escenario. Se asume el 1-dic-2026 de E3 donde las historias no lo ponen (US-50 CA1-4, US-51, US-52).
- X-Usuario: todos los escenarios de este change lo envían con el titular de la historia (u1, u2, u3), porque el handler ya lo exige.
- Datos: u2 (PLUS 15-nov a 14-dic) y u3 (BASICO caducado) vienen de la semilla; u1 no tiene bono. El bono futuro de US-52 CA5 es un INSERT en `bonos` (`usuario_id='u1'`, `tipo='PLUS'`, `inicio='2026-12-20'`, `fin='2027-01-18'`).
- "Sigue sin bono" o "sigue con un único bono": `SELECT` sobre `bonos` del usuario (recuento y fechas).

## Fuera de alcance
- `GET /api/usuarios/:id/cuenta` y E3-R9 (e3-cuenta). Aplicar el bono al viaje (e3-tarifas, hecho).
- Pasarela de pago, precio del bono, cancelar o renovar bonos. Pantallas (D-078).

## Pendiente
- Los escenarios del acceso (NO_ES_TITULAR, X-Usuario ausente o u9, precedencia sobre el cuerpo inválido, roles) son de e3-cuenta (US-53 a US-56). Este change implementa el comportamiento (D-108) pero no los declara.
