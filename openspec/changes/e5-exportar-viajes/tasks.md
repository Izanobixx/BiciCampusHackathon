## 1. Dominio
- [ ] 1.1 Constante `COLUMNAS_VIAJES` (las 11 columnas de E5-R3, en orden) y función pura `construirCsv(filas)` en apps/api/src/domain/exportacion.ts: BOM, `;`, `\r\n` tras cada línea, escape RFC 4180
- [ ] 1.2 Función pura `ordenarViajes(prestamos)`: `fin` descendente comparando instantes con `new Date()` y, a igualdad, `id` descendente
- [ ] 1.3 Función pura `formatearFechaLocal(iso)` a `AAAA-MM-DDTHH:mm` en Europe/Madrid con `Intl.DateTimeFormat`
- [ ] 1.4 Tests unitarios de 1.1 a 1.3 (escape de `;`, `"` y salto de línea; empate de `fin`; fin con `+01:00` y con `Z`)

## 2. Datos
- [ ] 2.1 En apps/api/src/db/prestamos-repo.ts, `prestamosFinalizadosDe(db, usuarioId)`: préstamos FINALIZADO del usuario

## 3. API
- [ ] 3.1 Router `routes/usuarios.ts` con GET /api/usuarios/:id/viajes.csv: zod (`req.usuario` presente, si no 422 `PARAMETRO_INVALIDO`), después 409 `NO_ES_TITULAR` si `req.usuario !== :id`
- [ ] 3.2 Responder 200 con `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="viajes.csv"` y el cuerpo como `Buffer` UTF-8; filas con `codigo` (tal como está guardado, sin formatearlo desde el id), `vehiculo` y `fin` informados y el resto de campos vacíos; sin préstamos, solo la cabecera
- [ ] 3.3 Montar el router en `crearApp` (apps/api/src/app.ts) tras `vehiculos`
