# Diseño del change cr1-recargo-libre

## Endpoints
- POST /api/prestamos/:id/devolver (de e2-devolver, e3-tarifas y cr1-devolucion-libre): sin cambios de entrada (zod `{ zonaId? , estacionId? }`, exactamente uno) ni de errores. Cambia el cobro del 200 cuando hay `zonaId`: `recargoCent` suma `recargoLibreCent`; `totalCent = importeCent + recargoCent`.
- Con `zonaId` y GRAVE del titular sobre su vehículo EN_CURSO (E4-R7): importe, recargo y total = 0, sin recargo libre. El vehículo queda AVERIADO con `zonaId` y `estacionId` null (D-061).
- Con `zonaId` y GRAVE de otro usuario: cobro normal con recargo libre, vehículo AVERIADO con `zonaId`.
- Sin GRAVE: vehículo FUERA_DE_ESTACION (ya hecho en cr1-devolucion-libre). No hay endpoints ni codes nuevos.

## Orden de validación
- El de cr1-devolucion-libre (422, NO_ES_TITULAR, 404, bici, zona inexistente, ZONA_PROHIBIDA, DEVOLUCION_LIBRE_BLOQUEADA). El cobro solo se calcula con la devolución válida.
- Cobro: minutos; tarifa base; bono; tope sobre el importe; anulación E4-R7 (todo a 0); recargo por exceso y recargo libre aparte (D-053).
- "Ya pagado hoy" suma solo `importe_cent`, nunca `recargo_cent` (D-065).

## Parámetros
- De `negocio.ts`, ya existentes: recargoLibreCent [CR1-C5], topeDiarioCent, recargoCent, excesoMin, plusDescuentoPct, patineteDesbloqueoCent, patineteMinCent, descargaMinPorPunto. No falta ninguno. Los escenarios usan sus valores por defecto: no hay que inyectarlos.

## Decisiones
- D-013, D-053 (suma simple, E4-R7 gana), D-061, D-065, D-075.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts`, X-Reloj en +01:00 y X-Usuario, como cr1-devolucion-libre. Partida: INSERT en `prestamos` EN_CURSO y `vehiculos.estado='EN_USO', estacion_id=NULL`; batería por SQL (P-017 en 20, P-004 en 88 para que queden 17 y 85 tras 10 min).
- Cargos previos del día: INSERT de préstamos FINALIZADO con `fin` 2026-12-01, `importe_cent` y `recargo_cent`. Bono de u2 de la semilla.
- Incidencias: por HTTP con POST /api/vehiculos/P-017/incidencias (X-Reloj 09:45) de u1 o de u2 sobre el préstamo EN_CURSO; requiere e4-reportar integrado.
- Tests existentes afectados (misma etiqueta): los de e3-tarifas.test.ts con [E3-R3] y [E3-R4], que siguen valiendo, y los de cr1-devolucion-libre.test.ts que comprueban `recargoCent` libre (US-35 CA13).

## Fuera de alcance
- Bono, tope e incidencias ya implementados para estación (e3-tarifas, e4-efectos). Recargo de recoger o de recarga. Pantallas (D-063). Cuenta del usuario (E3-R8, E3-R9).
