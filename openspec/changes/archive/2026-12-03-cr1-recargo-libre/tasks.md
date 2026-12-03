## 1. Dominio
- [x] 1.1 En `apps/api/src/domain/tarifas.ts` (o donde esté `calcularCobro`): función pura `cobroLibre(cobro, anulado)` que suma `negocio.recargoLibreCent` a `recargoCent` y `totalCent` salvo si `anulado` (E4-R7); sin tocar `importeCent` ni el tope [CR1-C5]
- [x] 1.2 Función pura `estadoAlDevolverLibre(gravesSinResolver)`: AVERIADO si hay alguna GRAVE sin resolver sobre el vehículo, si no FUERA_DE_ESTACION (D-061)

## 2. API
- [x] 2.1 `POST /api/prestamos/:id/devolver` (`apps/api/src/routes/prestamos.ts`): con `zonaId` usar `cobroLibre` con `anulado = anulaCobro(...)` en lugar de sumar siempre el recargo libre
- [x] 2.2 Mismo endpoint: con `zonaId` el vehículo queda en `estadoAlDevolverLibre`; en AVERIADO conserva `zona_id` y `estacion_id` null, y la respuesta lleva `vehiculo.estado`, `zonaId` y `estacionId` coherentes
- [x] 2.3 Comprobar que `importePagadoEnDia` suma solo `importe_cent` y que bono y tope se aplican igual en estación y en zona (D-065)

## 3. Pruebas unitarias
- [x] 3.1 `apps/api/test/unit/`: `cobroLibre` (suma, anulado, con exceso) y `estadoAlDevolverLibre`
