## 1. Dominio
- [ ] 1.1 En apps/api/src/domain/prestamos.ts, `reservasACaducar(reservas, now)`: devuelve las ACTIVA con `now >= expira` [E2-R6]
- [ ] 1.2 `prestamosAExceder(prestamos, now)`: devuelve los EN_CURSO con `excedido` false y `minutosViaje(inicio, now) > negocio.excesoMin`, reutilizando `excedidoTrasViaje` [E2-R12]
- [ ] 1.3 Ampliar `ContextoAcceso` con `reservaCaducadaSinAvisar: boolean` y hacer que `validarAcceso` lance `RESERVA_CADUCADA` al desbloquear, justo después de R2 y antes de R3; R2 deja pasar el RESERVADO propio con reserva ACTIVA vencida solo al desbloquear [E2-R6]

## 2. Repositorio
- [ ] 2.1 Añadir `avisada INTEGER NOT NULL DEFAULT 0` a `reservas` en el esquema de apps/api/src/db/conexion.ts
- [ ] 2.2 En apps/api/src/db/prestamos-repo.ts: `reservasActivasTodas(db)` (reservas ACTIVA de todos los usuarios con su `vehiculoId` y `expira`), `caducarReserva(db, id, vehiculoId)` (estado CADUCADA y vehículo RESERVADO a DISPONIBLE), `prestamosEnCurso(db)` y `marcarExcedido(db, id)`
- [ ] 2.3 `reservaCaducadaSinAvisar(db, usuarioId, vehiculoId)` (la reserva más reciente del usuario sobre ese vehículo está CADUCADA con `avisada = 0`) y `marcarAvisada(db, id)`

## 3. API
- [ ] 3.1 apps/api/src/routes/mantenimiento.ts: POST /api/mantenimiento/ejecutar con `req.usuario` presente (422 `PARAMETRO_INVALIDO` si no), transacción y respuesta `{ reservasCaducadas, prestamosExcedidos }` que cuenta solo lo cambiado
- [ ] 3.2 Registrar el router en apps/api/src/app.ts bajo /api
- [ ] 3.3 En apps/api/src/routes/vehiculos.ts, pasar `reservaCaducadaSinAvisar` a `validarAcceso` y, ante `RESERVA_CADUCADA` sobre una reserva CADUCADA, confirmar `marcarAvisada` antes de lanzar el 409 (fuera de la transacción que revierte)
