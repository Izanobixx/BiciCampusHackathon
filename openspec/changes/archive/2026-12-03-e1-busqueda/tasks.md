## 1. Dominio
- [x] 1.1 Esquema zod `filtrosVehiculos` (tipo, estacionId, bateriaMin, soloDisponibles) en apps/api/src/domain/vehiculos.ts, exportable para e1-contrato
- [x] 1.2 Función pura `filtrarVehiculos(vehiculos, filtros)` en el mismo fichero: tipo, bateriaMin inclusivo (excluye bateria null) y soloDisponibles (DISPONIBLE)

## 2. Datos
- [x] 2.1 En apps/api/src/db/consultas.ts, que `vehiculosEnEstacionesActivas` siga devolviendo solo DISPONIBLE, RESERVADO y AVERIADO con estación activa (EN_USO fuera)

## 3. API
- [x] 3.1 Ampliar GET /api/vehiculos en apps/api/src/routes/vehiculos.ts: leer los filtros con el esquema zod, mantener el 404 `NO_ENCONTRADO` de `estacionId` y aplicar `filtrarVehiculos`
- [x] 3.2 Responder `{ total, vehiculos }` con el total ya filtrado
- [x] 3.3 Tests unitarios de `filtrarVehiculos` en apps/api/test/unit: límites de bateriaMin (19, 20, 21, 0, 100) y bicis sin batería
