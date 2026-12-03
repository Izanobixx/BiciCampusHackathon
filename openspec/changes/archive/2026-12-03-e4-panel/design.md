# Diseño del change e4-panel

## Endpoints
- GET /api/panel (sin parámetros): 200 `{ disponibilidad, vehiculosDisponibles, vehiculosOperativos, viajesHoy, ingresosHoy, incidenciasAbiertas: { total, grave, leve }, top3: [{ estacionId, nombre, salidas }] }`. `disponibilidad` es número con 1 decimal (100, 98.7, 0); `ingresosHoy` en céntimos. Nombres fijados por el arquitecto (D-045).
- Disponibilidad: DISPONIBLE ÷ (total − AVERIADO) × 100, half-up a 1 decimal con enteros (no `toFixed`: 79 de 80 debe dar 98.8); denominador 0 da 0. RESERVADO y EN_USO cuentan en el denominador.
- Día natural: `diaNatural` de `domain/incidencias.ts` (Europe/Madrid). `viajesHoy` por `inicio`; `ingresosHoy` = `importe_cent + recargo_cent` de FINALIZADO por `fin`. Las fechas se guardan con offset (`+01:00`): comparar como `Date`, nunca como texto.
- Top 3: `origen_id` de préstamos con `inicio` > reloj − 168 h (exactamente 168 h no cuenta), orden `salidas` desc y id asc, máximo 3.
- POST /api/vehiculos/:id/incidencias (ya existe): tras R1 a R4 y dentro de su transacción, una GRAVE deja DISPONIBLE o RESERVADO en AVERIADO (`estacion_id` se conserva) y la reserva ACTIVA del vehículo pasa a `ANULADA`. EN_USO y AVERIADO no cambian. El 201 devuelve `vehiculo.estado` ya actualizado.
- Reserva anulada: estado `ANULADA` (D-040). Reservar y desbloquear de e2 no se tocan: ya dan `VEHICULO_NO_DISPONIBLE` con AVERIADO y no cuentan reservas no ACTIVA.

## Orden de validación
- GET /api/panel: `X-Usuario` (422, D-097), rol GESTOR (409 `ROL_NO_AUTORIZADO`, columna `usuarios.rol`). No hay otra validación.
- POST incidencias: sin cambios (entrada 422, 404, R1, R2, R3, R4); el efecto de R5 solo ocurre si se llega al 201.

## Parámetros
- Ninguno de `negocio.ts`. La ventana de 168 h es constante propia de E4-PANEL en `domain/panel.ts`, etiquetada [E4-PANEL] (como D-054).

## Decisiones
- D-000, D-013, D-036, D-038, D-040, D-045, D-049, D-054, D-057, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` ({ app, db } sembrada, 80 vehículos, B-060 AVERIADO, incidencia INC-001 ABIERTA, 2 préstamos viejos de u3 de nov). Hora con X-Reloj (`2026-12-01T09:10:00+01:00`) y usuario con X-Usuario. No hace falta ampliarlo.
- Desbloquear, reservar y reportar por HTTP (US-60 CA4-CA6, US-62 CA4, US-69). El resto del estado por SQL sobre `db`: `UPDATE vehiculos SET estado`, `UPDATE incidencias SET estado`, e `INSERT INTO prestamos (codigo, usuario_id, vehiculo_id, origen_id, destino_id, inicio, fin, estado, excedido, importe_cent, recargo_cent)` con `codigo` único (US-61 y US-62).
- E3 no está construido y `devolver` no guarda importes: los importes de US-61 (200, 600 y 500) se fijan en el INSERT o con UPDATE de `importe_cent` y `recargo_cent`. El panel solo lee esas columnas.
- US-61 CA8 y US-62: devolver por HTTP deja DISPONIBLE (el efecto de GRAVE al devolver es de e4-efectos).

## Fuera de alcance
- GRAVE del titular al devolver: AVERIADO al devolver (R5, US-70) y cobro a cero (R7, US-71); R11 (resolver), recarga de batería y GRAVE sobre FUERA_DE_ESTACION (D-061, CR1): e4-efectos y CR1.
- Cálculo de importes (E3) y pantallas (e4-web).
