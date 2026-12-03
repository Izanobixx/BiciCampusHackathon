## 1. Dominio
- [x] 1.1 `horaLocalMadrid(now)` y `dentroDeHorario(now)` en `apps/api/src/domain/prestamos.ts`, con `horaApertura` y `horaCierre` de `negocio.ts` (22:00:00 dentro, 22:00:01 fuera)
- [x] 1.2 `validarAcceso(contexto, now)` pura en `prestamos.ts`: aplica R1, R2, R3, R4 y R5 en ese orden y devuelve el code del primer fallo; `bloqueado` solo si `politicaBloqueo` lo indica y `now < hasta`
- [x] 1.3 `expiraEn(now)` = `now + reservaMin` minutos
- [x] 1.4 Test unitario de `dentroDeHorario` con una fecha de verano (+02:00), que la aceptación no ejercita

## 2. Arnés
- [x] 2.1 `crearApp(db, deps?)` en `src/app.ts` y `nuevaApp(opciones?)` en `src/arnes.ts` aceptan `{ politicaBloqueo }`, por defecto `politicaBloqueo` de `extensiones.ts`

## 3. Persistencia
- [x] 3.1 Repositorio en `apps/api/src/db/prestamos-repo.ts`: leer vehículo, reserva ACTIVA y préstamo EN_CURSO del usuario, y fechas de fin de sus préstamos FINALIZADO con `excedido`
- [x] 3.2 Crear reserva ACTIVA y pasar el vehículo a RESERVADO
- [x] 3.3 Crear préstamo EN_CURSO con `codigo` `BC-` + id con 4 cifras, pasar el vehículo a EN_USO con `estacion_id` NULL y la reserva propia a CONSUMIDA

## 4. API
- [x] 4.1 `src/routes/vehiculos.ts`: POST /api/vehiculos/:id/reservar con zod (id, `req.usuario`), 404 `NO_ENCONTRADO`, validación del dominio y transacción
- [x] 4.2 POST /api/vehiculos/:id/desbloquear con la misma estructura
- [x] 4.3 Registrar las rutas en `crearApp` antes del 404 final
